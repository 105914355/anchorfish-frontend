import { useState } from "react";
import { max, scaleBand, scaleLinear } from "d3";
import useChartBox from "./useChartBox.js";
import { Legend } from "./chartParts.jsx";
import { percent, shortValue } from "./chartFormat.js";
import { featureInfo, featureTitle } from "../../reasons.js";
import charts from "../../data/trainingCharts.json";

// Left: the 10 features the model leans on most. Right: the evidence for the
// selected one, how phishing and legitimate links spread across its values

const ROW = 30;
const BAR = 14;
const EVIDENCE_HEIGHT = 200;
const features = charts.feature_importance.filter((row) => charts.distributions[row.feature]);

function binName(feature, label) {
  if (typeof label === "string") return label;
  return shortValue(feature, label);
}

// The bin where phishing outnumbers legitimate the most, as a sentence
function biggestGap(feature) {
  const bins = charts.distributions[feature];
  const bin = bins.reduce((best, b) => (b.phishing - b.legitimate > best.phishing - best.legitimate ? b : best));
  const where = typeof bin.label === "string" ? `at ${bin.label}` : `around ${binName(feature, bin.label)}`;
  return `${percent(bin.phishing)} of phishing links sit ${where}, against ${percent(bin.legitimate)} of safe links.`;
}

function Evidence({ feature, width }) {
  const bins = charts.distributions[feature];
  const x = scaleBand().domain(bins.map((_, i) => i)).range([0, width]).padding(0.2);
  const inner = scaleBand().domain(["legitimate", "phishing"]).range([0, x.bandwidth()]).paddingInner(0.15);
  const y = scaleLinear().domain([0, max(bins, (b) => Math.max(b.phishing, b.legitimate))]).range([EVIDENCE_HEIGHT, 0]);
  const every = bins.length > 8 ? 2 : 1;
  return (
    <svg width={width} height={EVIDENCE_HEIGHT + 20} aria-hidden="true">
      {bins.map((bin, i) => (
        <g key={i}>
          {["legitimate", "phishing"].map((group) => (
            <rect
              key={group}
              className={`evidence__bar chart__fill--${group}`}
              x={x(i) + inner(group)}
              y={y(bin[group])}
              width={inner.bandwidth()}
              height={EVIDENCE_HEIGHT - y(bin[group])}
              rx={2}
            />
          ))}
          {i % every === 0 && (
            <text className="chart__axis" x={x(i) + x.bandwidth() / 2} y={EVIDENCE_HEIGHT + 14} textAnchor="middle">
              {binName(feature, bin.label)}
            </text>
          )}
        </g>
      ))}
    </svg>
  );
}

export default function FeatureImportanceChart() {
  const [ref, width, seen] = useChartBox();
  const [selected, setSelected] = useState(features[0].feature);
  const wide = width >= 720;
  const listWidth = wide ? width * 0.45 : width;
  const evidenceWidth = wide ? width - listWidth - 32 : width;
  const labelWidth = Math.min(170, listWidth * 0.5);
  const scale = scaleLinear().domain([0, features[0].importance]).range([0, Math.max(listWidth - labelWidth - 40, 1)]);

  return (
    <div className="chart" ref={ref}>
      <div className={`importance${wide ? " importance--wide" : ""}${seen ? " is-visible" : ""}`}>
        <div className="importance__list" role="listbox" aria-label="Most important features">
          {width > 0 && (
            <svg width={listWidth} height={features.length * ROW}>
              {features.map((row, i) => (
                <g
                  key={row.feature}
                  className={`chart__mark${row.feature === selected ? " chart__mark--selected" : ""}`}
                  role="option"
                  aria-selected={row.feature === selected}
                  aria-label={`${featureTitle(row.feature)}: the score drops ${(row.importance * 100).toFixed(1)} points without it`}
                  tabIndex={0}
                  onClick={() => setSelected(row.feature)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      setSelected(row.feature);
                    }
                  }}
                >
                  <rect className="chart__hit" x={0} y={i * ROW} width={listWidth} height={ROW} rx={8} />
                  <text className="chart__label" x={8} y={i * ROW + ROW / 2} dominantBaseline="central">{featureTitle(row.feature)}</text>
                  <rect
                    className="importance__bar chart__fill--single"
                    x={labelWidth}
                    y={i * ROW + (ROW - BAR) / 2}
                    width={scale(row.importance)}
                    height={BAR}
                    rx={4}
                    style={{ transitionDelay: `${i * 60}ms` }}
                  />
                  <text className="chart__axis" x={labelWidth + scale(row.importance) + 6} y={i * ROW + ROW / 2} dominantBaseline="central">
                    {(row.importance * 100).toFixed(1)}
                  </text>
                </g>
              ))}
            </svg>
          )}
          <p className="chart__note">Points of score lost (out of 100) when the model can't use that feature.</p>
        </div>

        <div className="importance__evidence" aria-live="polite">
          <h4 className="importance__title">{featureTitle(selected)}</h4>
          <p className="chart__note">{featureInfo[selected]?.why}</p>
          <Legend />
          {width > 0 && <Evidence feature={selected} width={evidenceWidth} />}
          <p className="chart__readout">{biggestGap(selected)}</p>
        </div>
      </div>
    </div>
  );
}
