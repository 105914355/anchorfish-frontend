import Button from "./Button.jsx";
import Dialog from "./Dialog.jsx";
import { LoadingShapeIcon } from "./Icons.jsx";
import "./BatchCheckingDialog.css";

// A wavy line, the same shape as the Processing card's.
function wavePath(toX) {
  let path = "M 0 8";
  for (let x = 0; x <= toX; x += 2) {
    path += ` L ${x} ${8 + 4 * Math.sin((x / 20) * 2 * Math.PI)}`;
  }
  return path;
}

// Figma "Checking your links" (86:1087). Closing it doesn't stop the batch.
function BatchCheckingDialog({ open, checked, total, onClose }) {
  const progress = total === 0 ? 0 : checked / total;
  const waveEnd = Math.max(0, 464 * progress - 8);
  const trackStart = Math.min(462, 464 * progress + 4);

  return (
    <Dialog
      open={open}
      title="Checking your links"
      onClose={onClose}
      actions={
        <Button variant="text" onClick={onClose}>
          Close
        </Button>
      }
    >
      <div className="batch-checking">
        <span className="batch-checking__loader">
          <LoadingShapeIcon />
        </span>
        <div
          className="batch-checking__bar"
          role="progressbar"
          aria-label="Checking your links"
          aria-valuemin={0}
          aria-valuemax={total}
          aria-valuenow={checked}
        >
          <svg viewBox="0 0 464 16" aria-hidden="true">
            {trackStart < 462 && (
              <line className="batch-checking__track" x1={trackStart} y1="8" x2="462" y2="8" />
            )}
            {waveEnd > 0 && <path className="batch-checking__wave" d={wavePath(waveEnd)} />}
          </svg>
        </div>
        <p className="batch-checking__count" aria-live="polite">
          Checking {Math.min(checked + 1, total)} of {total}…
        </p>
        <p className="batch-checking__note">
          You can close this. We’ll let you know when your results are ready.
        </p>
      </div>
    </Dialog>
  );
}

export default BatchCheckingDialog;
