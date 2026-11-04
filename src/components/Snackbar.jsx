import { useEffect } from "react";
import "./Snackbar.css";

// Figma "Snackbar" (84:566): a short message at the bottom centre with an
// action. It's a polite live region, so screen readers read it without
// moving focus. It closes itself after a while, or when the action is used.
// actionLabel / onAction: an optional action like "View"; by default "OK"
// just closes it. With an action it stays until the user picks one, so
// nobody has to race the timer to use it.
const SHOW_FOR_MS = 8000;

function Snackbar({ message, onDismiss, actionLabel = "OK", onAction }) {
  useEffect(() => {
    if (onAction) return undefined;
    const timer = setTimeout(onDismiss, SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, [message, onDismiss, onAction]);

  function handleAction() {
    if (onAction) onAction();
    onDismiss();
  }

  return (
    <div className="snackbar" role="status">
      <p className="snackbar__message">{message}</p>
      <button type="button" className="snackbar__action" onClick={handleAction}>
        {actionLabel}
      </button>
      {onAction && (
        <button type="button" className="snackbar__action" onClick={onDismiss}>
          Dismiss
        </button>
      )}
    </div>
  );
}

export default Snackbar;
