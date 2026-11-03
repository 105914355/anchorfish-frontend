// Semicircle gauge: Figma "Risk gauge" in the Results score card.
// Fixed colour bands: 0–350 green, 351–650 yellow, 651–1000 red.

const CENTER_X = 160;
const CENTER_Y = 160;
const RADIUS = 140;
const LOW_END = 350;
const HIGH_START = 650;
const GAP = 12; // small gap between the coloured arcs

// Score 0 is the far left of the arc, 1000 the far right.
function pointAt(score) {
  const angle = Math.PI - (score / 1000) * Math.PI;
  return {
    x: CENTER_X + RADIUS * Math.cos(angle),
    y: CENTER_Y - RADIUS * Math.sin(angle),
  };
}

function arcPath(fromScore, toScore) {
  const start = pointAt(fromScore);
  const end = pointAt(toScore);
  return `M ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 0 1 ${end.x} ${end.y}`;
}

function RiskGauge({ score }) {
  const marker = pointAt(score);

  return (
    <div className="gauge">
      <svg className="gauge__arcs" viewBox="0 0 320 170" aria-hidden="true">
        <path className="gauge__arc gauge__arc--low" d={arcPath(0, LOW_END - GAP)} />
        <path
          className="gauge__arc gauge__arc--medium"
          d={arcPath(LOW_END + GAP, HIGH_START - GAP)}
        />
        <path className="gauge__arc gauge__arc--high" d={arcPath(HIGH_START + GAP, 1000)} />
        <circle className="gauge__marker" cx={marker.x} cy={marker.y} r="14" />
      </svg>
      <p className="gauge__score">
        <span className="gauge__number">{score}</span>
        <span className="gauge__out-of">out of 1000</span>
      </p>
    </div>
  );
}

export default RiskGauge;
