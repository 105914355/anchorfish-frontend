import { useState } from "react";
import { max, scaleBand, scaleLinear } from "d3";
import useChartBox from "./useChartBox.js";
import { Legend, Readout } from "./chartParts.jsx";
import { percent } from "./chartFormat.js";
import charts from "../../data/trainingCharts.json";

// "Be the filter": drag the line to flag every link at least that long, and see
// how much phishing you'd catch and how many safe links you'd block by mistake.



// The point it makes: no single cut-off works, which is why the model uses 54 features

const HEIGHT = 220;
const AXIS = 20;
const TOP = 24;   // room above the bars for the "Your link" marker
const LEFT = 32;
const bins = charts.url_length;
const STEP = bins[1].from - bins[0].from;
const FIRST = bins[0].from;
const LAST = bins.at(-1).from;
const totals = {
  phishing: bins.reduce((sum, bin) => sum + bin.phishing, 0),
  legitimate: bins.reduce((sum, bin) => sum + bin.legitimate, 0),
};
const share = (bin, group) => bin[group] / totals[group];

// Share of phishing caught and safe links flagged when everything >= cutoff is flagged
function outcome(cutoff) {
  const flagged = bins.filter((bin) => bin.from >= cutoff);
  return {
    caught: flagged.reduce((sum, bin) => sum + share(bin, "phishing"), 0),
    blocked: flagged.reduce((sum, bin) => sum + share(bin, "legitimate"), 0),
  };
}

// The cut-off with the biggest gap between phishing caught and safe links blocked
const BEST = bins.map((bin) => bin.from).reduce((best, cutoff) => {
  const a = outcome(cutoff);
  const b = outcome(best);
  return a.caught - a.blocked > b.caught - b.blocked ? cutoff : best;
}, FIRST);

function verdict({ caught, blocked }) {
  if (caught > 0.9) return "You'd catch nearly all phishing, but you'd block most safe links too.";
  if (blocked < 0.05) return "Hardly any safe links blocked, but most phishing you don't catch!";
  return "Every cut-off trades one mistake for the other. Length alone can't do it.";
}

export default function UrlLengthChart() {
  const [ref, width, seen] = useChartBox();
  const [cutoff, setCutoff] = useState(100);
  const [touched, setTouched] = useState(false);
  const [link, setLink] = useState("");

  const x = scaleBand().domain(bins.map((bin) => bin.from)).range([LEFT, width]).padding(0.15);
  const inner = scaleBand().domain(["legitimate", "phishing"]).range([0, x.bandwidth()]).paddingInner(0.15);
  const y = scaleLinear().domain([0, max(bins, (bin) => Math.max(share(bin, "phishing"), share(bin, "legitimate")))]).nice().range([HEIGHT, TOP]);
  const lineX = x(Math.min(cutoff, LAST)) - (x.step() - x.bandwidth()) / 2;
  const result = outcome(cutoff);

  const linkLength = link.trim().replace(/^[a-z]+:\/\//i, "").length;
  const linkBin = Math.min(Math.max(Math.floor(linkLength / STEP) * STEP, FIRST), LAST);

  function choose(value) {
    setTouched(true);
    setCutoff(Math.min(Math.max(value, FIRST), LAST));
  }

  function dragTo(event) {
    const box = event.currentTarget.getBoundingClientRect();
    const position = event.clientX - box.left - LEFT;
    choose(FIRST + Math.round(position / x.step()) * STEP);
  }

  return (
    <div className="chart" ref={ref}>
      <Legend />
      {width > 0 && (
        <svg
          width={width}
          height={HEIGHT + AXIS}
          className={`filter-chart${seen ? " is-visible" : ""}`}
          aria-hidden="true"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            dragTo(event);
          }}
          onPointerMove={(event) => event.buttons === 1 && dragTo(event)}
        >
          {y.ticks(4).map((tick) => (
            <g key={tick}>
              <line className="chart__grid" x1={LEFT} x2={width} y1={y(tick)} y2={y(tick)} />
              <text className="chart__axis" x={0} y={y(tick)} dominantBaseline="central">{percent(tick)}</text>
            </g>
          ))}
          <rect className="filter-chart__zone" x={lineX} y={0} width={Math.max(width - lineX, 0)} height={HEIGHT} />
          {bins.map((bin, i) =>
            ["legitimate", "phishing"].map((group) => (
              <rect
                key={`${bin.from}-${group}`}
                className={`filter-chart__bar chart__fill--${group}${bin.from >= cutoff ? "" : " filter-chart__bar--passed"}`}
                x={x(bin.from) + inner(group)}
                y={y(share(bin, group))}
                width={inner.bandwidth()}
                height={HEIGHT - y(share(bin, group))}
                rx={2}
                style={{ transitionDelay: `${i * 25}ms` }}
              />
            )),
          )}
          {bins.filter((bin) => bin.from % 50 === 0 && bin.to !== null).map((bin) => (
            <text key={bin.from} className="chart__axis" x={x(bin.from)} y={HEIGHT + 14}>{bin.from}</text>
          ))}
          <text className="chart__axis" x={width} y={HEIGHT + 14} textAnchor="end">{LAST}+</text>
          {linkLength > 0 && (
            <g className="filter-chart__yours" transform={`translate(${x(linkBin) + x.bandwidth() / 2}, 0)`}>
              <path d="M -6 14 L 6 14 L 0 22 Z" />
              <text y={10} textAnchor="middle">Your link</text>
            </g>
          )}
          <g className={`filter-chart__handle${touched ? "" : " filter-chart__handle--hint"}`} transform={`translate(${lineX}, 0)`}>
            <line y1={0} y2={HEIGHT} />
            <circle cy={HEIGHT / 2} r={9} />
          </g>
        </svg>
      )}

      <label className="filter-chart__slider">
        <span>Flag links with at least <strong>{cutoff}</strong> characters</span>
        <input type="range" min={FIRST} max={LAST} step={STEP} value={cutoff} onChange={(event) => choose(Number(event.target.value))} />
      </label>

      <div className="chart__stats">
        <p><strong className="chart__stat chart__stat--phishing">{percent(result.caught)}</strong> of phishing caught</p>
        <p><strong className="chart__stat chart__stat--legitimate">{percent(result.blocked)}</strong> of safe links blocked by mistake</p>
      </div>

      <Readout>
        {touched ? verdict(result) : "Drag the line across the chart. Can you catch the phishing without blocking safe links?"}
        {touched && cutoff !== BEST && (
          <button type="button" className="chart__link-button" onClick={() => choose(BEST)}>Show the best cut-off</button>
        )}
      </Readout>

      <label className="chart__input">
        <span>Try a link of your own</span>
        <input type="text" value={link} placeholder="Paste a link to see where it lands" spellCheck="false" onChange={(event) => setLink(event.target.value)} />
        {linkLength > 0 && (
          <span>
            {linkLength} characters: {linkLength >= cutoff ? "your rule flags it." : "your rule lets it through."}
          </span>
        )}
      </label>
    </div>
  );
}
