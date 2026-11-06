import { useState } from "react";
import useChartBox from "./charts/useChartBox.js";
import { scaleBand, scaleLinear } from "d3";
import Button from "./Button.jsx";
import { featureTitle, formatFeatureValue } from "../reasons.js";
import "./ContributionChart.css";

// Diverging bar chart of the backend's `contributions`: bars right of the
// centre line raised the risk, bars left of it lowered it. Selecting a
// "raised" bar opens the matching reason below the chart.

const TOP = 8;            // bars shown before "Show all"
const ROW = 36;           // px per bar row (label beside the bar)
const ROW_STACKED = 52;   // px per bar row when the label sits above the bar
const BAR = 16;           // bar thickness (<= 24px)
const LABEL_X = 8;        // labels start 8px in from the row's edge
const LABEL_GAP = 16;     // space between the label column and the bars
const RADIUS = 4;         // rounded data end, square at the centre line

// Width of a label as the SVG will draw it (13px Roboto Flex, see the CSS).
// SVG text never wraps or makes room for itself, so the layout has to know
// how long the names are. The canvas is made once and reused.
function textWidth(text) {
  textWidth.context ??= document.createElement("canvas").getContext("2d");
  textWidth.context.font = "13px 'Roboto Flex', Roboto, Arial, sans-serif";
  return textWidth.context.measureText(text).width;
}

function labelText(row) {
  return `${row.number !== null ? `${row.number}. ` : ""}${row.title}`;
}

// A bar from the centre line (x0) to x1, rounded only at the far end
function barPath(x0, x1, y, height) {
  const r = Math.min(RADIUS, Math.abs(x1 - x0), height / 2);
  const dir = x1 >= x0 ? 1 : -1;
  const edge = x1 - dir * r;
  return [
    `M ${x0} ${y}`,
    `H ${edge}`,
    `Q ${x1} ${y} ${x1} ${y + r}`,
    `V ${y + height - r}`,
    `Q ${x1} ${y + height} ${edge} ${y + height}`,
    `H ${x0}`,
    "Z",
  ].join(" ");
}

function describe(row) {
  const effect = row.change > 0 ? "Raised the risk" : "Lowered the risk";
  return `${row.title}: ${row.value} in this link. ${effect}.`;
}

// contributions: { feature: change } from the CheckResult, biggest first
// features: the CheckResult features, for the value shown on hover
// numberOf: { feature: reason number } for features that are reasons
function ContributionChart({ contributions, features, numberOf, selectedNumber, onSelect }) {
  const [showAll, setShowAll] = useState(false);
  const [active, setActive] = useState(null);
  const [ref, width] = useChartBox();

  const all = Object.entries(contributions).map(([feature, change]) => ({
    feature,
    change,
    title: featureTitle(feature, features[feature]),
    value: formatFeatureValue(feature, features[feature]),
    number: numberOf[feature] ?? null,
  }));
  const rows = showAll ? all : all.slice(0, TOP);

  // Labels go in a column beside the bars when the longest name fits in
  // under 45% of the width; otherwise each label sits above its bar.
  // Measured over every row (not just the visible ones), so the layout
  // doesn't jump when "Show all" is pressed.
  const longest = Math.max(0, ...all.map((row) => textWidth(labelText(row))));
  const narrow = LABEL_X + longest + LABEL_GAP > width * 0.45;
  const labelWidth = narrow ? 0 : Math.ceil(LABEL_X + longest + LABEL_GAP);
  const rowHeight = narrow ? ROW_STACKED : ROW;
  const height = rows.length * rowHeight;
  const biggest = Math.max(...all.map((row) => Math.abs(row.change)), 0.001);
  const x = scaleLinear().domain([-biggest, biggest]).range([labelWidth + 4, Math.max(width - 4, labelWidth + 8)]);
  const y = scaleBand().domain(rows.map((row) => row.feature)).range([0, height]);
  const centre = x(0);

  function choose(row) {
    setActive(row.feature);
    if (row.number !== null) onSelect(row.number);
  }

  const activeRow = all.find((row) => row.feature === active);

  return (
    <div className="contribution-chart" ref={ref}>
      <ul className="contribution-chart__legend">
        <li><span className="contribution-chart__swatch contribution-chart__swatch--raised" />Raised the risk</li>
        <li><span className="contribution-chart__swatch contribution-chart__swatch--lowered" />Lowered the risk</li>
      </ul>

      {width > 0 && (
        <svg width={width} height={height + 24} role="group" aria-label="Features that changed this link's score">
          <line className="contribution-chart__centre" x1={centre} x2={centre} y1={0} y2={height} />
          {rows.map((row) => {
            const top = y(row.feature);
            const isRaised = row.change > 0;
            const isSelected = row.number !== null && row.number === selectedNumber;
            // Stacked: label on its own line at the top, bar underneath.
            // Beside: label vertically centred in its column.
            const labelY = narrow ? top + 14 : top + ROW / 2;
            const barY = narrow ? top + 26 : top + (ROW - BAR) / 2;
            return (
              <g
                key={row.feature}
                className={`contribution-chart__row${isSelected ? " contribution-chart__row--selected" : ""}`}
                tabIndex={0}
                role="button"
                aria-pressed={row.number === null ? undefined : isSelected}
                aria-label={`${describe(row)}${row.number === null ? "" : ` Reason ${row.number}, select to read more.`}`}
                onClick={() => choose(row)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    choose(row);
                  }
                }}
                onMouseEnter={() => setActive(row.feature)}
                onFocus={() => setActive(row.feature)}
              >
                <rect className="contribution-chart__hit" x={0} y={top} width={width} height={rowHeight} rx={8} />
                <text
                  className="contribution-chart__label"
                  x={LABEL_X}
                  y={labelY}
                  dominantBaseline="central"
                >
                  {labelText(row)}
                </text>
                <path
                  className={`contribution-chart__bar contribution-chart__bar--${isRaised ? "raised" : "lowered"}`}
                  d={barPath(centre, x(row.change), barY, BAR)}
                />
              </g>
            );
          })}
          <text className="contribution-chart__axis" x={labelWidth + 4} y={height + 16}>
            ← Lowered risk
          </text>
          <text className="contribution-chart__axis" x={width - 4} y={height + 16} textAnchor="end">
            Raised risk →
          </text>
        </svg>
      )}

      <p className="contribution-chart__readout" aria-live="polite">
        {activeRow ? describe(activeRow) : "Hover or select a bar to see what it means."}
      </p>

      {all.length > TOP && (
        <Button variant="text" onClick={() => setShowAll(!showAll)}>
          {showAll ? `Show top ${TOP}` : `Show all ${all.length}`}
        </Button>
      )}
    </div>
  );
}

export default ContributionChart;
