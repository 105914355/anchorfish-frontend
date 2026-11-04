import { useState } from "react";
import useChartBox from "./useChartBox.js";
import { Chip, Readout } from "./chartParts.jsx";
import { count, percent } from "./chartFormat.js";
import charts from "../../data/trainingCharts.json";

const COLUMNS = 20;
const CELLS = 200;
const GAP = 3;
const TYPES = [
  { key: "legitimate", label: "Legitimate", trained: true },
  { key: "phishing", label: "Phishing", trained: true },
  { key: "defacement", label: "Defacement", trained: false },
  { key: "malware", label: "Malware", trained: false },
];

// Squares per type, adding up to exactly 200 (largest remainder)
function squaresPer(types) {
  const total = types.reduce((sum, type) => sum + charts.class_balance[type.key], 0);
  const raw = types.map((type) => (charts.class_balance[type.key] / total) * CELLS);
  const whole = raw.map(Math.floor);
  const left = CELLS - whole.reduce((a, b) => a + b, 0);
  const extra = raw.map((r, i) => [r - whole[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).map(([, i]) => i);
  return whole.map((n, i) => n + (extra.includes(i) ? 1 : 0));
}

export default function ClassBalanceChart() {
  const [ref, width, seen] = useChartBox();
  const [trainedOnly, setTrainedOnly] = useState(false);
  const [active, setActive] = useState(null);

  const shown = TYPES.filter((type) => !trainedOnly || type.trained);
  const total = shown.reduce((sum, type) => sum + charts.class_balance[type.key], 0);
  const squares = squaresPer(shown);
  const cells = shown
    .flatMap((type, t) => Array.from({ length: squares[t] }, (_, k) => ({ key: `${type.key}-${k}`, type: type.key })))
    .map((cell, index) => ({ ...cell, index }));
  const size = Math.max(4, Math.min(24, (width - GAP * (COLUMNS - 1)) / COLUMNS));
  const activeType = TYPES.find((type) => type.key === active);

  return (
    <div className="chart" ref={ref}>
      <div className="chart__chips" role="group" aria-label="Dataset types">
        {TYPES.map((type) => (
          <button
            key={type.key}
            type="button"
            className={`chart__key${active === type.key ? " chart__key--active" : ""}`}
            disabled={trainedOnly && !type.trained}
            onMouseEnter={() => setActive(type.key)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(type.key)}
            onBlur={() => setActive(null)}
          >
            <span className={`chart__swatch chart__swatch--${type.key}`} />
            {type.label}
          </button>
        ))}
      </div>

      {width > 0 && seen && (
        <svg width={width} height={Math.ceil(CELLS / COLUMNS) * (size + GAP)} aria-hidden="true">
          {cells.map((cell) => (
            <rect
              key={cell.key}
              className={`waffle__cell chart__fill--${cell.type}${active && active !== cell.type ? " waffle__cell--dim" : ""}`}
              width={size}
              height={size}
              rx={3}
              style={{
                transform: `translate(${(cell.index % COLUMNS) * (size + GAP)}px, ${Math.floor(cell.index / COLUMNS) * (size + GAP)}px)`,
                animationDelay: `${cell.index * 4}ms`,
              }}
              onMouseEnter={() => setActive(cell.type)}
              onMouseLeave={() => setActive(null)}
            />
          ))}
        </svg>
      )}

      <Chip pressed={trainedOnly} onClick={() => setTrainedOnly(!trainedOnly)}>
        Only what the model learned from
      </Chip>

      <Readout>
        {activeType
          ? `${activeType.label}: ${count.format(charts.class_balance[activeType.key])} links, ${percent(charts.class_balance[activeType.key] / total)} of ${trainedOnly ? "the training links" : "the dataset"}.`
          : `Each square is about ${count.format(Math.round(total / CELLS))} links. Hover a colour to pick it out.`}
      </Readout>
    </div>
  );
}
