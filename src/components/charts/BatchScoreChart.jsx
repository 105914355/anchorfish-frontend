import { useState } from "react";
import { scaleLinear } from "d3";
import useChartBox from "./useChartBox.js";
import { Readout } from "./chartParts.jsx";

// "How risky is this list?": every link as a dot at its score on the 0–1000 line, stacked
// where scores pile up, over the three risk zones

const MAX = 1000;
const DOT_SPACE = 12;    // px per stack, so dots stay tappable on a phone
const LEFT = 8;
const RIGHT = 8;
const ZONE_LABEL = 22;   // room above the dots for the zone names
const AXIS = 20;
const MAX_STACK_HEIGHT = 160;
const BANDS = [
  { id: "low", name: "Low" },
  { id: "medium", name: "Medium" },
  { id: "high", name: "High" },
];

// Same rule as model-backend risk_band(): medium is within half the threshold of it
function zonesFor(threshold) {
  const cut = threshold * MAX;
  return { low: [0, cut / 2], medium: [cut / 2, cut], high: [cut, MAX] };
}

// rows: batch rows { url, score, band }; matches(row): whether the table shows it
export default function BatchScoreChart({ rows, threshold, activeBand, onBand, matches, onOpen }) {
  const [ref, width] = useChartBox();
  const [active, setActive] = useState(null);

  const x = scaleLinear().domain([0, MAX]).range([LEFT, Math.max(width - RIGHT, LEFT + 1)]);
  const bins = Math.max(10, Math.min(50, Math.floor((x(MAX) - x(0)) / DOT_SPACE)));
  const binWidth = (x(MAX) - x(0)) / bins;
  const stacks = {};
  const dots = rows.map((row) => {
    const bin = Math.min(Math.floor((row.score / MAX) * bins), bins - 1);
    const level = (stacks[bin] = (stacks[bin] ?? 0) + 1) - 1;
    return { row, level };
  });
  const tallest = Math.max(1, ...Object.values(stacks));
  const step = Math.min(binWidth, MAX_STACK_HEIGHT / tallest);
  const r = Math.max(1.5, step / 2 - 1);
  const plotHeight = Math.max(tallest * step, 48);
  const base = ZONE_LABEL + plotHeight;
  const zones = zonesFor(threshold);

  const counts = Object.fromEntries(BANDS.map((b) => [b.id, rows.filter((row) => row.band === b.id).length]));

  return (
    <div className="chart" ref={ref}>
      <ul className="chart__legend">
        {BANDS.map((b) => (
          <li key={b.id}><span className={`chart__swatch batch-chart__swatch--${b.id}`} />{b.name} risk</li>
        ))}
      </ul>
      {width > 0 && (
        <svg width={width} height={base + AXIS} role="group" aria-label="Scores of every link in this batch">
          {BANDS.map((b) => {
            const [from, to] = zones[b.id];
            const selected = activeBand === b.id;
            return (
              <g
                key={b.id}
                className={`chart__mark batch-chart__zone${selected ? " chart__mark--selected" : ""}`}
                role="button"
                tabIndex={0}
                aria-pressed={selected}
                aria-label={`${b.name} risk, scores ${Math.round(from)} to ${Math.round(to)}: ${counts[b.id]} links. Select to show only these.`}
                onClick={() => onBand(selected ? "all" : b.id)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onBand(selected ? "all" : b.id);
                  }
                }}
              >
                <rect className="chart__hit" x={x(from)} y={0} width={x(to) - x(from)} height={base} rx={8} />
                <text className="chart__axis" x={(x(from) + x(to)) / 2} y={14} textAnchor="middle">
                  {x(to) - x(from) > 64 ? `${b.name} · ${counts[b.id]}` : counts[b.id]}
                </text>
              </g>
            );
          })}
          <line className="batch-chart__threshold" x1={x(threshold * MAX)} x2={x(threshold * MAX)} y1={ZONE_LABEL} y2={base} />
          {dots.map(({ row, level }) => (
            <circle
              key={row.url}
              className={`batch-chart__dot batch-chart__dot--${row.band}${matches(row) ? "" : " batch-chart__dot--dim"}${active === row ? " batch-chart__dot--active" : ""}`}
              cx={x(row.score)}
              cy={base - step / 2 - level * step}
              r={r}
              onMouseEnter={() => setActive(row)}
              onClick={() => onOpen(row)}
            />
          ))}
          <line className="chart__grid" x1={x(0)} x2={x(MAX)} y1={base} y2={base} />
          {[0, 250, 500, 750, 1000].map((tick) => (
            <text key={tick} className="chart__axis" x={x(tick)} y={base + 14} textAnchor={tick === 0 ? "start" : tick === MAX ? "end" : "middle"}>{tick}</text>
          ))}
        </svg>
      )}
      <Readout>
        {active
          ? <>Score {active.score}: <span className="batch-chart__url">{active.url}</span> (click the dot to open it)</>
          : "Each dot is one link. Hover a dot to see which, or select a zone to list only those links."}
      </Readout>
    </div>
  );
}
