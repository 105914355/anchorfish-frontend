import { useEffect, useRef, useState } from "react";
import { forceCollide, forceSimulation, forceX, forceY, quantile, scaleLinear } from "d3";
import useChartBox from "./useChartBox.js";
import { Chip, Legend, Readout } from "./chartParts.jsx";
import { count, percent, prefersReducedMotion, shortValue } from "./chartFormat.js";
import { featureTitle } from "../../reasons.js";
import charts from "../../data/trainingCharts.json";

// 1,500 real links as dots, pulled around by a physics simulation (d3-force) on a canvas
// Views: the k-means groups, phishing vs legitimate, or the flat PCA map

const { points, summary, explained_variance: variance } = charts.clusters;
const PULL = 0.07;
const HIT = 14;   // hitbox px around the pointer that counts as touching a dot
const MODES = [
  { key: "groups", label: "Groups" },
  { key: "label", label: "Phishing vs safe" },
  { key: "map", label: "Map" },
];
const order = [...summary].sort((a, b) => a.phishing_share - b.phishing_share).map((g) => g.cluster);
const dotsIn = Object.fromEntries(summary.map((g) => [g.cluster, points.filter((p) => p.cluster === g.cluster).length]));

const groupName = (g) => (g.phishing_share >= 0.75 ? "Mostly phishing" : g.phishing_share <= 0.3 ? "Mostly safe" : "Mixed");

function middleDomain(values) {
  const sorted = [...values].sort((a, b) => a - b);
  return [quantile(sorted, 0.01), quantile(sorted, 0.99)];
}
const X_DOMAIN = middleDomain(points.map((p) => p.x));
const Y_DOMAIN = middleDomain(points.map((p) => p.y));

// Where each dot is pulled to, plus where the labels go, for one view
function layout(mode, width, height, dot) {
  const blob = (n) => Math.sqrt(n) * (dot * 2 + 1) * 0.55;
  if (mode === "map") {
    const sx = scaleLinear().domain(X_DOMAIN).range([20, width - 20]).clamp(true);
    const sy = scaleLinear().domain(Y_DOMAIN).range([height - 20, 20]).clamp(true);
    const labels = summary.map((g) => {
      const mine = points.filter((p) => p.cluster === g.cluster);
      return { key: g.cluster, cluster: g.cluster, text: `Group ${g.cluster + 1}`,
        x: mine.reduce((s, p) => s + sx(p.x), 0) / mine.length, y: mine.reduce((s, p) => s + sy(p.y), 0) / mine.length };
    });
    return { target: (node) => [sx(node.mapX), sy(node.mapY)], labels };
  }
  if (mode === "label") {
    const tall = width < 640;
    const centre = {
      legitimate: tall ? [width / 2, height * 0.3] : [width * 0.3, height / 2 + 12],
      phishing: tall ? [width / 2, height * 0.75] : [width * 0.7, height / 2 + 12],
    };
    const n = (label) => points.filter((p) => p.label === label).length;
    const labels = ["legitimate", "phishing"].map((label) => ({
      key: label, cluster: null, text: `${label === "phishing" ? "Phishing" : "Legitimate"} · ${count.format(n(label))} dots`,
      x: centre[label][0], y: centre[label][1] - blob(n(label)) - 14,
    }));
    return { target: (p) => centre[p.label], labels };
  }
  const columns = width >= 640 ? 4 : 2;
  const rows = 4 / columns;
  const centres = Object.fromEntries(order.map((cluster, slot) => [cluster, [
    (width * ((slot % columns) + 0.5)) / columns,
    (height * (Math.floor(slot / columns) + 0.5)) / rows + 14,
  ]]));
  const labels = summary.map((g) => ({
    key: g.cluster, cluster: g.cluster, text: `Group ${g.cluster + 1} · ${percent(g.phishing_share)} phishing`,
    x: centres[g.cluster][0], y: centres[g.cluster][1] - blob(dotsIn[g.cluster]) - 14,
  }));
  return { target: (p) => centres[p.cluster], labels };
}

function draw(canvas, nodes, { group, hover }, width, height, dot) {
  const ratio = window.devicePixelRatio || 1;
  if (canvas.width !== Math.round(width * ratio) || canvas.height !== Math.round(height * ratio)) {
    canvas.width = Math.round(width * ratio);
    canvas.height = Math.round(height * ratio);
  }
  const ctx = canvas.getContext("2d");
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.clearRect(0, 0, width, height);
  const style = getComputedStyle(canvas);
  const colours = { phishing: style.getPropertyValue("--md-sys-color-error"), legitimate: style.getPropertyValue("--md-sys-color-primary") };

  for (const faded of [true, false]) {
    for (const label of ["legitimate", "phishing"]) {
      ctx.beginPath();
      ctx.fillStyle = colours[label];
      ctx.globalAlpha = faded ? 0.12 : 0.88;
      for (const n of nodes) {
        if (n.label !== label || (group !== null && n.cluster !== group) !== faded) continue;
        ctx.moveTo(n.x + dot, n.y);
        ctx.arc(n.x, n.y, dot, 0, 2 * Math.PI);
      }
      ctx.fill();
    }
  }
  if (hover) {
    ctx.globalAlpha = 1;
    ctx.strokeStyle = style.getPropertyValue("--md-sys-color-on-surface");
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(hover.x, hover.y, dot + 4, 0, 2 * Math.PI);
    ctx.stroke();
  }
}

function Profile({ group }) {
  if (group === null) return <p className="chart__note">Pick a group, or click any dot, to see what sets its links apart.</p>;
  const g = summary[group];
  return (
    <div className="cluster-profile">
      <h4 className="importance__title">Group {group + 1}: {groupName(g)}</h4>
      <div className="cluster-profile__share" aria-hidden="true">
        <span className="chart__fill--phishing" style={{ width: percent(g.phishing_share) }} />
        <span className="chart__fill--legitimate" />
      </div>
      <p className="chart__note">{count.format(g.size)} of the 20,000 sampled links, {percent(g.phishing_share)} of them phishing.</p>
      <p className="cluster-profile__heading">What sets it apart (average here vs everyone)</p>
      <ul className="cluster-profile__list">
        {g.profile.map((item) => (
          <li key={item.feature}>
            <span className="cluster-profile__arrow" aria-label={item.shift > 0 ? "higher" : "lower"}>{item.shift > 0 ? "↑" : "↓"}</span>
            {featureTitle(item.feature)}
            <span className="cluster-profile__numbers">{shortValue(item.feature, item.cluster)} vs {shortValue(item.feature, item.everyone)}</span>
          </li>
        ))}
      </ul>
      <p className="cluster-profile__heading">Links from this group</p>
      <ul className="cluster-profile__examples">
        {g.examples.map((example) => (
          <li key={example.url}>
            <span className={`cluster-profile__tag cluster-profile__tag--${example.label}`}>{example.label === "phishing" ? "Phishing" : "Safe"}</span>
            <code>{example.url}</code>
          </li>
        ))}
      </ul>
    </div>
  );
}

const captions = {
  groups: "k-means sorted the links into 4 groups using only their features. It was never told which were phishing, yet one group came out almost all phishing.",
  label: "The same dots, split by what they really are. Watch where each group's dots end up.",
  map: `Every link squashed onto a flat map (PCA). Nearby dots have similar features, but a flat map keeps only ${percent(variance[0] + variance[1])} of the detail, so the groups overlap.`,
};

export default function ClusterChart() {
  const [ref, width, seen] = useChartBox();
  const canvasRef = useRef(null);
  const simRef = useRef(null);
  const view = useRef({ group: null, hover: null });
  const drag = useRef(null);
  const [mode, setMode] = useState("groups");
  const [group, setGroup] = useState(null);
  const [hover, setHover] = useState(null);

  const height = width >= 640 ? 460 : 560;
  const dot = width >= 640 ? 3 : 2;
  const plan = width > 0 ? layout(mode, width, height, dot) : null;

  // Build the simulation once the chart is on screen
  useEffect(() => {
    if (!seen || width === 0) return undefined;
    const canvas = canvasRef.current;
    const nodes = points.map((p) => ({
      ...p, mapX: p.x, mapY: p.y, tx: width / 2, ty: height / 2,  // d3 uses x and y for the dot's position, so the PCA spot moves to mapX/mapY
      x: width / 2 + (Math.random() - 0.5) * 20, y: height / 2 + (Math.random() - 0.5) * 20,
    }));
    const sim = forceSimulation(nodes)
      .force("x", forceX((d) => d.tx).strength(PULL))
      .force("y", forceY((d) => d.ty).strength(PULL))
      .force("collide", forceCollide(dot + 0.6))
      .alphaDecay(0.015)
      .on("tick", () => draw(canvas, nodes, view.current, width, height, dot));
    if (prefersReducedMotion()) sim.stop();
    simRef.current = sim;
    return () => sim.stop();
  }, [seen, width, height, dot]);

  // Switching views moves every dot's target and lets the physics carry them there
  useEffect(() => {
    const sim = simRef.current;
    if (!sim || !seen) return;
    const { target } = layout(mode, width, height, dot);
    for (const n of sim.nodes()) [n.tx, n.ty] = target(n);
    sim.force("x").x((d) => d.tx);
    sim.force("y").y((d) => d.ty);
    if (prefersReducedMotion()) {
      sim.alpha(1).tick(300);
      draw(canvasRef.current, sim.nodes(), view.current, width, height, dot);
    } else {
      sim.alpha(0.9).restart();
    }
  }, [mode, seen, width, height, dot]);

  useEffect(() => {
    view.current = { group, hover };
    if (simRef.current) draw(canvasRef.current, simRef.current.nodes(), view.current, width, height, dot);
  }, [group, hover, width, height, dot]);

  function pointer(event) {
    const box = event.currentTarget.getBoundingClientRect();
    return [event.clientX - box.left, event.clientY - box.top];
  }

  function handleDown(event) {
    const sim = simRef.current;
    const [x, y] = pointer(event);
    const node = sim?.find(x, y, HIT);
    if (!node) {
      setGroup(null);
      return;
    }
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { node, x, y, moved: false };
    node.fx = x;
    node.fy = y;
    sim.alphaTarget(0.3).restart();
  }

  function handleMove(event) {
    const [x, y] = pointer(event);
    const held = drag.current;
    if (held) {
      held.node.fx = x;
      held.node.fy = y;
      held.moved ||= Math.hypot(x - held.x, y - held.y) > 4;
      return;
    }
    const node = simRef.current?.find(x, y, HIT) ?? null;
    if (node !== hover) setHover(node);
  }

  function handleUp() {
    const held = drag.current;
    if (!held) return;
    held.node.fx = null;
    held.node.fy = null;
    simRef.current.alphaTarget(0);
    if (!held.moved) setGroup(held.node.cluster);  // a dot always opens its group; empty space closes it
    drag.current = null;
  }

  const tipX = hover ? Math.min(Math.max(hover.x, 120), width - 120) : 0;

  return (
    <div className="chart" ref={ref}>
      <div className="chart__toolbar">
        <div className="chart__chips" role="group" aria-label="View">
          {MODES.map((m) => (
            <Chip key={m.key} pressed={mode === m.key} onClick={() => setMode(m.key)}>{m.label}</Chip>
          ))}
        </div>
        <Legend />
      </div>

      <div className="swarm" style={{ height }}>
        <canvas
          ref={canvasRef}
          className="swarm__canvas"
          style={{ width, height }}
          aria-hidden="true"
          onPointerDown={handleDown}
          onPointerMove={handleMove}
          onPointerUp={handleUp}
          onPointerCancel={handleUp}
          onPointerLeave={() => !drag.current && setHover(null)}
        />
        {plan?.labels.map((label) =>
          label.cluster === null ? (
            <span key={label.key} className="swarm__label" style={{ left: label.x, top: label.y }}>{label.text}</span>
          ) : (
            <button
              key={label.key}
              type="button"
              className={`swarm__label swarm__label--button${group === label.cluster ? " swarm__label--active" : ""}`}
              style={{ left: label.x, top: label.y }}
              aria-pressed={group === label.cluster}
              onClick={() => setGroup(group === label.cluster ? null : label.cluster)}
            >
              {label.text}
            </button>
          ),
        )}
        {hover && (
          <div className="swarm__tip" style={{ left: tipX, top: hover.y - 14 }}>
            <code>{hover.url}</code>
            <span>{hover.label === "phishing" ? "Phishing" : "Legitimate"} · Group {hover.cluster + 1}</span>
          </div>
        )}
      </div>

      <Readout>{captions[mode]} Grab a dot and drag it around.</Readout>
      <Profile group={group} />
    </div>
  );
}
