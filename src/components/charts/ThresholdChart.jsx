import { useState } from "react";
import { line, scaleLinear } from "d3";
import useChartBox from "./useChartBox.js";
import { Readout } from "./chartParts.jsx";
import { count, percent } from "./chartFormat.js";
import charts from "../../data/trainingCharts.json";

// "Pick the threshold": drag the line to change the score a link needs before it's flagged,
// and see what that does on the A2 test set (links the model never trained on).
// Counts come from the export, so precision, recall and F1 match the A2 report.

const HEIGHT = 220;
const AXIS = 20;
const TOP = 24;    // room above the plot for the "Anchorfish" marker
const LEFT = 36;
const RIGHT = 64;  // room for the line labels
const CHOSEN = 0.35; // HGB_THRESHOLD in A2 classification_final.ipynb, section 4

const rows = charts.thresholds.map(({ threshold, tp, fp, fn, tn }) => {
  const precision = tp / (tp + fp || 1);
  const recall = tp / (tp + fn);
  return {
    threshold, tp, fp, fn,
    precision, recall,
    f1: precision + recall ? (2 * precision * recall) / (precision + recall) : 0,
    accuracy: (tp + tn) / (tp + fp + fn + tn),
    blocked: fp / (fp + tn),
    phishing: tp + fn,
    safe: fp + tn,
  };
});
const FIRST = rows[0].threshold;
const LAST = rows.at(-1).threshold;
const STEP = Math.round((rows[1].threshold - FIRST) * 100) / 100;
const at = (t) => rows.reduce((best, row) => (Math.abs(row.threshold - t) < Math.abs(best.threshold - t) ? row : best));
const BEST_F1 = rows.reduce((best, row) => (row.f1 > best.f1 ? row : best)).threshold;

// Recall and precision get the validated phishing/legitimate pair
const LINES = [
  { key: "recall", name: "Recall", className: "threshold-chart__line--recall" },
  { key: "precision", name: "Precision", className: "threshold-chart__line--precision" },
  { key: "f1", name: "F1", className: "threshold-chart__line--f1" },
];

function verdict(row) {
  if (row.threshold < 0.2) return "Very low: you catch almost every phishing link, but you'd be crying wolf all day.";
  if (row.threshold > 0.7) return "Very high: hardly any false alarms, but lots of phishing walks straight past.";
  if (Math.abs(row.threshold - CHOSEN) < STEP / 2)
    return "This is what Anchorfish uses: a little left of the best F1, because missing phishing costs more than one extra click.";
  return "Move the line left to catch more phishing, right to block fewer safe links. You can't have both.";
}

export default function ThresholdChart() {
  const [ref, width, seen] = useChartBox();
  const [threshold, setThreshold] = useState(0.5);
  const [touched, setTouched] = useState(false);

  const x = scaleLinear().domain([FIRST, LAST]).range([LEFT, Math.max(width - RIGHT, LEFT + 1)]);
  const y = scaleLinear().domain([0, 1]).range([HEIGHT, TOP]);
  const row = at(threshold);

  function choose(value) {
    setTouched(true);
    setThreshold(at(value).threshold); // snap to an exported row, so it compares equal to CHOSEN
  }

  function dragTo(event) {
    const box = event.currentTarget.getBoundingClientRect();
    choose(x.invert(event.clientX - box.left));
  }

  return (
    <div className="chart" ref={ref}>
      <ul className="chart__legend">
        {LINES.map((l) => (
          <li key={l.key}>
            <svg width="20" height="12"><line className={`threshold-chart__line ${l.className}`} x1="0" x2="20" y1="6" y2="6" /></svg>
            {l.name}
          </li>
        ))}
      </ul>
      {width > 0 && (
        <svg
          width={width}
          height={HEIGHT + AXIS}
          className={`filter-chart threshold-chart${seen ? " is-visible" : ""}`}
          aria-hidden="true"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            dragTo(event);
          }}
          onPointerMove={(event) => event.buttons === 1 && dragTo(event)}
        >
          {[0, 0.25, 0.5, 0.75, 1].map((tick) => (
            <g key={tick}>
              <line className="chart__grid" x1={LEFT} x2={x(LAST)} y1={y(tick)} y2={y(tick)} />
              <text className="chart__axis" x={0} y={y(tick)} dominantBaseline="central">{percent(tick)}</text>
            </g>
          ))}
          {[0.1, 0.3, 0.5, 0.7, 0.9].map((tick) => (
            <text key={tick} className="chart__axis" x={x(tick)} y={HEIGHT + 14} textAnchor="middle">{tick}</text>
          ))}
          <rect className="filter-chart__zone" x={x(threshold)} y={TOP} width={Math.max(x(LAST) - x(threshold), 0)} height={HEIGHT - TOP} />
          <g className="threshold-chart__chosen" transform={`translate(${x(CHOSEN)}, 0)`}>
            <line y1={TOP} y2={HEIGHT} />
            <text y={TOP - 8} textAnchor="middle">Anchorfish {CHOSEN}</text>
          </g>
          {LINES.map((l) => (
            <g key={l.key}>
              <path className={`threshold-chart__line ${l.className}`} d={line((r) => x(r.threshold), (r) => y(r[l.key]))(rows)} />
              <text className="chart__label" x={x(LAST) + 8} y={y(rows.at(-1)[l.key])} dominantBaseline="central">{l.name}</text>
            </g>
          ))}
          <g className={`filter-chart__handle${touched ? "" : " filter-chart__handle--hint"}`} transform={`translate(${x(threshold)}, 0)`}>
            <line y1={TOP} y2={HEIGHT} />
            {LINES.map((l) => <circle key={l.key} className={`threshold-chart__dot ${l.className}`} cy={y(row[l.key])} r={4} />)}
            <circle cy={HEIGHT} r={9} />
          </g>
        </svg>
      )}

      <label className="filter-chart__slider">
        <span>Flag links the model scores at least <strong>{threshold.toFixed(2)}</strong></span>
        <input type="range" min={FIRST} max={LAST} step={STEP} value={threshold} onChange={(event) => choose(Number(event.target.value))} />
      </label>

      <div className="chart__stats">
        <p><strong className="chart__stat chart__stat--phishing">{percent(row.recall)}</strong> of phishing caught ({count.format(row.fn)} missed)</p>
        <p><strong className="chart__stat chart__stat--legitimate">{percent(row.blocked)}</strong> of safe links blocked ({count.format(row.fp)})</p>
      </div>
      <dl className="threshold-chart__metrics">
        <div><dt>Precision</dt><dd>{row.precision.toFixed(3)}</dd></div>
        <div><dt>Recall</dt><dd>{row.recall.toFixed(3)}</dd></div>
        <div><dt>F1</dt><dd>{row.f1.toFixed(3)}</dd></div>
        <div><dt>Accuracy</dt><dd>{row.accuracy.toFixed(3)}</dd></div>
      </dl>

      <Readout>
        {touched ? verdict(row) : "Drag the line. Where would you set the bar for calling a link phishing?"}
        {row.threshold !== CHOSEN && (
          <button type="button" className="chart__link-button" onClick={() => choose(CHOSEN)}>Show what Anchorfish uses</button>
        )}
        {row.threshold !== BEST_F1 && (
          <button type="button" className="chart__link-button" onClick={() => choose(BEST_F1)}>Show the best F1</button>
        )}
      </Readout>

      <p className="chart__note">
        {count.format(row.phishing)} phishing and {count.format(row.safe)} safe links the model never trained on (the A2 test set).
        Accuracy looks good partly because most links are safe, so watch precision and recall instead.
      </p>
    </div>
  );
}
