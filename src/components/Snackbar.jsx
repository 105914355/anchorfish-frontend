import { useEffect } from "react";
import "./Snackbar.css";

// Figma "Snackbar" (84:566): a short message at the bottom centre with an
// OK action. It's a polite live region, so screen readers read it without
// moving focus. It closes itself after a while, or when OK is pressed.
const SHOW_FOR_MS = 8000;

function Snackbar({ message, onDismiss }) {
  useEffect(() => {
    const timer = setTimeout(onDismiss, SHOW_FOR_MS);
    return () => clearTimeout(timer);
  }, [message, onDismiss]);

  return (
    <div className="snackbar" role="status">
      <p className="snackbar__message">{message}</p>
      <button type="button" className="snackbar__action" onClick={onDismiss}>
        OK
      </button>
    </div>
  );
}

export default Snackbar;
