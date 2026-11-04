import { scaleLinear } from "d3";
import useChartBox from "./useChartBox.js";
import { Readout } from "./chartParts.jsx";
import { SIGNS, featureTitle, hasSign } from "../../reasons.js";

// "Which warning signs keep coming up?": how many links in the batch show each
// classic phishing sign, split by risk. Select a bar to list only those links.
// Gotta click to see individual features

const ROW = 32;
const BAR = 16;
const LABEL_WIDTH = 200;
const BANDS = ["high", "medium", "low"];

export default function BatchSignsChart({ rows, activeSign, onSign }) {
  const [ref, width] = useChartBox();

  const signs = SIGNS.map((feature) => {
    const withSign = rows.filter((row) => hasSign(row, feature));
    const byBand = Object.fromEntries(BANDS.map((band) => [band, withSign.filter((row) => row.band === band).length]));
    return { feature, title: featureTitle(feature, 1), total: withSign.length, byBand };
  })
    .filter((sign) => sign.total > 0)
    .sort((a, b) => b.total - a.total);

  const narrow = width < 420;
  const labelWidth = narrow ? 0 : LABEL_WIDTH;
  const x = scaleLinear().domain([0, rows.length]).range([labelWidth, Math.max(width - 32, labelWidth + 1)]);
  const rowHeight = narrow ? ROW + 18 : ROW; // phones put the name above the bar
  const selected = signs.find((sign) => sign.feature === activeSign);

  if (signs.length === 0) {
    return (
      <div className="chart" ref={ref}>
        <p className="chart__note">None of these links show the classic warning signs, like a risky ending or a fake “https” in the name.</p>
      </div>
    );
  }

  return (
    <div className="chart" ref={ref}>
      <ul className="chart__legend">
        {BANDS.map((band) => (
          <li key={band}><span className={`chart__swatch batch-chart__swatch--${band}`} />{band[0].toUpperCase() + band.slice(1)} risk</li>
        ))}
      </ul>
      {width > 0 && (
        <svg width={width} height={signs.length * rowHeight} role="group" aria-label="Warning signs across this batch">
          {signs.map((sign, i) => {
            const top = i * rowHeight;
            const barTop = top + rowHeight - (ROW + BAR) / 2;
            const isSelected = sign.feature === activeSign;
            let from = x(0);
            return (
              <g
                key={sign.feature}
                className={`chart__mark${isSelected ? " chart__mark--selected" : ""}`}
                role="button"
                tabIndex={0}
                aria-pressed={isSelected}
                aria-label={`${sign.title}: ${sign.total} of ${rows.length} links, ${sign.byBand.high} high risk. Select to show only these.`}
                onClick={() => onSign(isSelected ? null : sign.feature)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    onSign(isSelected ? null : sign.feature);
                  }
                }}
              >
                <rect className="chart__hit" x={0} y={top} width={width} height={rowHeight} rx={8} />
                <text className="chart__label" x={narrow ? 0 : 8} y={narrow ? top + 14 : top + ROW / 2} dominantBaseline="central">{sign.title}</text>
                {BANDS.map((band) => {
                  const w = x(sign.byBand[band]) - x(0);
                  const rect = <rect key={band} className={`batch-chart__bar--${band}`} x={from} y={barTop} width={w} height={BAR} />;
                  from += w;
                  return rect;
                })}
                <text className="chart__axis" x={from + 6} y={barTop + BAR / 2} dominantBaseline="central">{sign.total}</text>
              </g>
            );
          })}
        </svg>
      )}
      <Readout>
        {selected
          ? `${summary(selected)} The table now lists only these links.`
          : "Select a sign to list only the links that have it."}
      </Readout>
    </div>
  );
}

function summary({ title, total, byBand }) {
  return `${title}: ${total} ${total === 1 ? "link" : "links"}, ${byBand.high} of them high risk.`;
}
