import { useState } from "react";
import { Delaunay, max, quantile, scaleBand, scaleLinear } from "d3";
import useWidth from "./useWidth.js";
import { featureTitle } from "../reasons.js";
import charts from "../data/trainingCharts.json";
import "./TrainingCharts.css";

const ROW = 36;
const BAR = 16;
const RADIUS = 4;
const HEIGHT = 260; 
const TOP_FEATURES = 10;
const count = new Intl.NumberFormat("en-AU");
const percent = (share) => `${Math.round(share * 100)}%`;

function barPath(x, y, w, h, vertical = false) {
  const r = Math.min(RADIUS, vertical ? h : w, (vertical ? w : h) / 2);
  return vertical
    ? `M ${x} ${y + h} V ${y + r} Q ${x} ${y} ${x + r} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h} Z`
    : `M ${x} ${y} H ${x + w - r} Q ${x + w} ${y} ${x + w} ${y + r} V ${y + h - r} Q ${x + w} ${y + h} ${x + w - r} ${y + h} H ${x} Z`;
}

// Keyboard and mouse props for one hoverable mark
function markProps(label, onActive) {
  return {
    tabIndex: 0,
    role: "img",
    "aria-label": label,
    onMouseEnter: onActive,
    onFocus: onActive,
  };
}

function Readout({ text, hint }) {
  return <p className="training-chart__readout" aria-live="polite">{text ?? hint}</p>;
}

function Legend() {
  return (
    <ul className="training-chart__legend">
      <li><span className="training-chart__swatch training-chart__swatch--legitimate" />Legitimate</li>
      <li><span className="training-chart__swatch training-chart__swatch--phishing" />Phishing</li>
    </ul>
  );
}

// rows: [{ key, label, value, text }]; one series, so one colour and no legend
function HorizontalBars({ rows, hint, describe }) {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const labelWidth = width < 420 ? 150 : 170;
  const valueWidth = 44;
  const x = scaleLinear().domain([0, max(rows, (row) => row.value)]).range([0, Math.max(width - labelWidth - valueWidth, 1)]);
  const activeRow = rows.find((row) => row.key === active);

  return (
    <div className="training-chart" ref={ref}>
      {width > 0 && (
        <svg width={width} height={rows.length * ROW}>
          {rows.map((row, i) => {
            const top = i * ROW;
            return (
              <g key={row.key} className="training-chart__mark" {...markProps(describe(row), () => setActive(row.key))}>
                <rect className="training-chart__hit" x={0} y={top} width={width} height={ROW} rx={8} />
                <text className="training-chart__label" x={0} y={top + ROW / 2} dominantBaseline="central">{row.label}</text>
                <path className="training-chart__bar" d={barPath(labelWidth, top + (ROW - BAR) / 2, x(row.value), BAR)} />
                <text className="training-chart__value" x={labelWidth + x(row.value) + 6} y={top + ROW / 2} dominantBaseline="central">{row.text}</text>
              </g>
            );
          })}
        </svg>
      )}
      <Readout text={activeRow && describe(activeRow)} hint={hint} />
    </div>
  );
}

export function ClassBalanceChart() {
  const entries = Object.entries(charts.class_balance);
  const total = entries.reduce((sum, [, n]) => sum + n, 0);
  const rows = entries.map(([type, n]) => ({
    key: type,
    label: type[0].toUpperCase() + type.slice(1),
    value: n,
    text: percent(n / total),
  }));
  return (
    <HorizontalBars
      rows={rows}
      hint="Malware and defacement links were left out when training the model."
      describe={(row) => `${row.label}: ${count.format(row.value)} links, ${row.text} of the dataset.`}
    />
  );
}

export function FeatureImportanceChart() {
  const rows = charts.feature_importance.slice(0, TOP_FEATURES).map(({ feature, importance }) => ({
    key: feature,
    label: featureTitle(feature),
    value: importance,
    text: (importance * 100).toFixed(1),
  }));
  return (
    <HorizontalBars
      rows={rows}
      hint="Score lost (out of 100) when the model can't use that feature."
      describe={(row) => `${row.label}: the model's score drops ${row.text} points out of 100 without it.`}
    />
  );
}

// Share of each group per length bin, since there are almost twice as many legitimate links
export function UrlLengthChart() {
  const [ref, width] = useWidth();
  const [active, setActive] = useState(null);
  const bins = charts.url_length;
  const totals = {
    phishing: bins.reduce((sum, bin) => sum + bin.phishing, 0),
    legitimate: bins.reduce((sum, bin) => sum + bin.legitimate, 0),
  };
  const share = (bin, group) => bin[group] / totals[group];
  const name = (bin) => (bin.to === null ? `${bin.from}+ characters` : `${bin.from}–${bin.to - 1} characters`);

  const axis = 20;
  const x = scaleBand().domain(bins.map((bin) => bin.from)).range([32, width]).padding(0.2);
  const inner = scaleBand().domain(["legitimate", "phishing"]).range([0, x.bandwidth()]).paddingInner(0.15);
  const y = scaleLinear().domain([0, max(bins, (bin) => Math.max(share(bin, "phishing"), share(bin, "legitimate")))]).nice().range([HEIGHT, 0]);
  const describe = (bin) => `${name(bin)}: ${percent(share(bin, "phishing"))} of phishing links, ${percent(share(bin, "legitimate"))} of legitimate links.`;
  const activeBin = bins.find((bin) => bin.from === active);

  return (
    <div className="training-chart" ref={ref}>
      <Legend />
      {width > 0 && (
        <svg width={width} height={HEIGHT + axis}>
          {y.ticks(4).map((tick) => (
            <g key={tick}>
              <line className="training-chart__grid" x1={32} x2={width} y1={y(tick)} y2={y(tick)} />
              <text className="training-chart__axis" x={0} y={y(tick)} dominantBaseline="central">{percent(tick)}</text>
            </g>
          ))}
          {bins.map((bin) => (
            <g key={bin.from} className="training-chart__mark" {...markProps(describe(bin), () => setActive(bin.from))}>
              <rect className="training-chart__hit" x={x(bin.from) - (x.step() - x.bandwidth()) / 2} y={0} width={x.step()} height={HEIGHT} rx={4} />
              {["legitimate", "phishing"].map((group) => (
                <path
                  key={group}
                  className={`training-chart__bar training-chart__bar--${group}`}
                  d={barPath(x(bin.from) + inner(group), y(share(bin, group)), inner.bandwidth(), HEIGHT - y(share(bin, group)), true)}
                />
              ))}
              {bin.from % 50 === 0 && bin.to !== null && (
                <text className="training-chart__axis" x={x(bin.from)} y={HEIGHT + 14}>{bin.from}</text>
              )}
            </g>
          ))}
          <text className="training-chart__axis" x={width} y={HEIGHT + 14} textAnchor="end">200+</text>
        </svg>
      )}
      <Readout text={activeBin && describe(activeBin)} hint="Link length in characters. Hover a bar to compare." />
    </div>
  );
}

// PCA squeezes most links into the middle with a few far out; only the middle
// 98% on each axis is drawn so the main groups aren't squashed into a corner
function middleDomain(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return [quantile(sorted, 0.01), quantile(sorted, 0.99)];
}

const inside = ([low, high], value) => value >= low && value <= high;

export function ClusterChart() {
  const [ref, width] = useWidth();
  const [activePoint, setActivePoint] = useState(null);
  const [group, setGroup] = useState(null);
  const { points, summary } = charts.clusters;

  const xDomain = middleDomain(points.map((p) => p.x));
  const yDomain = middleDomain(points.map((p) => p.y));
  const x = scaleLinear().domain(xDomain).range([6, width - 6]);
  const y = scaleLinear().domain(yDomain).range([HEIGHT - 6, 6]);
  const placed = points
    .filter((p) => inside(xDomain, p.x) && inside(yDomain, p.y))
    .map((p) => ({ ...p, cx: x(p.x), cy: y(p.y) }));
  const finder = Delaunay.from(placed, (p) => p.cx, (p) => p.cy);
  const point = activePoint === null ? null : placed[activePoint];

  function handleMove(event) {
    const box = event.currentTarget.getBoundingClientRect();
    setActivePoint(finder.find(event.clientX - box.left, event.clientY - box.top));
  }

  const describePoint = (p) => `${p.url} — ${p.label}, group ${p.cluster + 1}.`;
  const describeGroup = (g) => `Group ${g.cluster + 1}: ${count.format(g.size)} links, ${percent(g.phishing_share)} phishing.`;

  return (
    <div className="training-chart" ref={ref}>
      <Legend />
      {width > 0 && (
        <svg
          width={width}
          height={HEIGHT}
          className="training-chart__scatter"
          role="img"
          aria-label="Scatter plot of links grouped by their features. The group buttons below describe each group."
          onMouseMove={handleMove}
          onMouseLeave={() => setActivePoint(null)}
        >
          {placed.map((p, i) => (
            <circle
              key={i}
              className={`training-chart__dot training-chart__dot--${p.label}${group !== null && p.cluster !== group ? " training-chart__dot--faded" : ""}`}
              cx={p.cx}
              cy={p.cy}
              r={3}
            />
          ))}
          {point && <circle className="training-chart__ring" cx={point.cx} cy={point.cy} r={6} />}
        </svg>
      )}
      <div className="training-chart__groups" role="group" aria-label="Show one group">
        {summary.map((g) => (
          <button
            key={g.cluster}
            type="button"
            className="training-chart__group"
            aria-pressed={group === g.cluster}
            aria-label={describeGroup(g)}
            onClick={() => setGroup(group === g.cluster ? null : g.cluster)}
          >
            Group {g.cluster + 1} · {percent(g.phishing_share)} phishing
          </button>
        ))}
      </div>
      <Readout
        text={point ? describePoint(point) : group !== null ? describeGroup(summary[group]) : null}
        hint={`Hover a dot to see its link, or pick a group to show it alone. ${points.length - placed.length} far-out links are left off.`}
      />
    </div>
  );
}
