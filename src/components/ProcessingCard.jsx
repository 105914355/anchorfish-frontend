import { useEffect, useRef } from "react";
import Button from "./Button.jsx";
import { LinkIcon, LoadingShapeIcon } from "./Icons.jsx";
import "./ProcessingCard.css";

// How long the fake check takes. The wave fills the bar over the same time.
const FAKE_WAIT_MS = 2000;

// A wavy line for the progress indicator: a sine wave 4px high, every 20px.
function wavePath(fromX, toX) {
  let path = `M ${fromX} 8`;
  for (let x = fromX; x <= toX; x += 2) {
    path += ` L ${x} ${8 + 4 * Math.sin((x / 20) * 2 * Math.PI)}`;
  }
  return path;
}

// Figma "Processing" (15:153): shown on Home while a link is being checked.
function ProcessingCard({ url, onCancel }) {
  const titleRef = useRef(null);
  const shortUrl = url.replace(/^[a-z]+:\/\//i, ""); // the chip hides the scheme

  // Move keyboard focus to the card, because the Check link button just disappeared.
  useEffect(() => {
    titleRef.current?.focus();
  }, []);

  // Fake wait: after 2 seconds, show the (mock) results.
  // During integration this is replaced by the real request to the backend.
  useEffect(() => {
    const timer = setTimeout(() => {
      window.location.hash = "results";
    }, FAKE_WAIT_MS);
    return () => clearTimeout(timer);
  }, []);

  return (
    <section className="processing-card" aria-live="polite">
      <span className="processing-card__loader">
        <LoadingShapeIcon />
      </span>
      <h1 className="processing-card__title" ref={titleRef} tabIndex={-1}>
        Checking this link
      </h1>
      <p className="link-chip">
        <LinkIcon />
        <span className="link-chip__text">{shortUrl}</span>
      </p>
      <div
        className="wavy-progress"
        role="progressbar"
        aria-label="Checking this link"
        style={{ "--fill-duration": `${FAKE_WAIT_MS}ms` }}
      >
        <svg viewBox="0 0 464 16" aria-hidden="true">
          <defs>
            {/* Grows from the left: shows more of the wave over time */}
            <clipPath id="wavy-progress-wave-clip">
              <rect className="wavy-progress__wave-mask" x="0" y="0" width="464" height="16" />
            </clipPath>
            {/* Moves right: hides the flat track where the wave has reached */}
            <clipPath id="wavy-progress-track-clip">
              <rect className="wavy-progress__track-mask" x="8" y="0" width="464" height="16" />
            </clipPath>
          </defs>
          <line
            className="wavy-progress__track"
            x1="2"
            y1="8"
            x2="462"
            y2="8"
            clipPath="url(#wavy-progress-track-clip)"
          />
          <g clipPath="url(#wavy-progress-wave-clip)">
            <path className="wavy-progress__wave" d={wavePath(-20, 464)} />
          </g>
        </svg>
      </div>
      <Button variant="text" onClick={onCancel}>
        Cancel
      </Button>
    </section>
  );
}

export default ProcessingCard;
