import { useState } from "react";
import useChartBox from "./charts/useChartBox.js";
import Button from "./Button.jsx";
import { featureTitle, formatFeatureValue } from "../reasons.js";
import "./ContributionChart.css";

// Diverging bar chart of the backend's `contributions`: bars right of the
// centre line raised the risk, bars left of it lowered it. Each label sits on
// the other side of the centre line from its bar, so the two never meet.
// Selecting a "raised" bar opens the matching reason below the chart.

const TOP = 8;            // bars shown before "Show all"
const ROW = 36;           // px per row with a one-line label
const LINE = 16;          // px per label line when a label wraps
const BAR = 16;           // bar thickness (<= 24px)
const GAP = 12;           // space between a label and the centre line
const PAD = 4;            // space kept clear at the chart's left and right edges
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

// Splits a label into lines no wider than maxWidth, breaking at spaces.
// Short labels come back as a single line.
function wrapLabel(text, maxWidth) {
  const lines = [];
  let line = "";
  for (const word of text.split(" ")) {
    const attempt = line ? `${line} ${word}` : word;
    if (line && textWidth(attempt) > maxWidth) {
      lines.push(line);
      line = word;
    } else {
      line = attempt;
    }
  }
  if (line) lines.push(line);
  return lines;
}

// Where the centre line goes, and how much room each side's labels get.
// Labels of raised bars sit on the left, labels of lowered bars on the right.
// The centre stays in the middle when everything fits, moves over just enough
// when one side's names are longer, and only as a last resort are labels
// wrapped onto two lines.
function layout(all, width) {
  const longestLeft = Math.max(0, ...all.filter((row) => row.change > 0).map((row) => textWidth(labelText(row))));
  const longestRight = Math.max(0, ...all.filter((row) => row.change <= 0).map((row) => textWidth(labelText(row))));
  const needLeft = longestLeft + GAP + PAD;
  const needRight = longestRight + GAP + PAD;

  let centre;
  if (needLeft + needRight <= width) {
    centre = Math.min(Math.max(width / 2, needLeft), width - needRight);
  } else {
    // Not enough room: share the width in proportion, keeping some room for bars
    centre = Math.min(Math.max((width * needLeft) / (needLeft + needRight), width * 0.3), width * 0.7);
  }
  return {
    centre,
    leftRoom: centre - GAP - PAD,          // max label width on the left
    rightRoom: width - centre - GAP - PAD, // max label width on the right
  };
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

  // Measured over every row (not just the visible ones), so the centre line
  // doesn't jump when "Show all" is pressed.
  const { centre, leftRoom, rightRoom } = layout(all, width);

  // One scale for both sides, so equal changes get equal-length bars.
  // Raised bars use the room right of the centre, lowered bars the room left.
  const biggestRaised = Math.max(0, ...all.filter((row) => row.change > 0).map((row) => row.change));
  const biggestLowered = Math.max(0, ...all.filter((row) => row.change <= 0).map((row) => -row.change));
  const pxPerUnit = Math.min(
    biggestRaised > 0 ? (width - centre - PAD) / biggestRaised : Infinity,
    biggestLowered > 0 ? (centre - PAD) / biggestLowered : Infinity,
  );
  const scale = Number.isFinite(pxPerUnit) ? pxPerUnit : 0;

  // Each row's label lines and height; rows with wrapped labels are taller
  let nextTop = 0;
  const placed = rows.map((row) => {
    const isRaised = row.change > 0;
    const lines = wrapLabel(labelText(row), isRaised ? leftRoom : rightRoom);
    const rowHeight = Math.max(ROW, lines.length * LINE + 12);
    const top = nextTop;
    nextTop += rowHeight;
    return { row, isRaised, lines, top, rowHeight };
  });
  const height = nextTop;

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
          {placed.map(({ row, isRaised, lines, top, rowHeight }) => {
            const isSelected = row.number !== null && row.number === selectedNumber;
            // Label on the opposite side of the centre line from its bar,
            // vertically centred in the row (wrapped lines centred as a block)
            const labelX = isRaised ? centre - GAP : centre + GAP;
            const firstLineY = top + rowHeight / 2 - ((lines.length - 1) * LINE) / 2;
            const barY = top + (rowHeight - BAR) / 2;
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
                  textAnchor={isRaised ? "end" : "start"}
                  dominantBaseline="central"
                >
                  {lines.map((line, index) => (
                    <tspan key={index} x={labelX} y={firstLineY + index * LINE}>
                      {line}
                    </tspan>
                  ))}
                </text>
                <path
                  className={`contribution-chart__bar contribution-chart__bar--${isRaised ? "raised" : "lowered"}`}
                  d={barPath(centre, centre + row.change * scale, barY, BAR)}
                />
              </g>
            );
          })}
          <text className="contribution-chart__axis" x={PAD} y={height + 16}>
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
