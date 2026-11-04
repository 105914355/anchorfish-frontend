import { useEffect, useId, useRef } from "react";
import IconButton from "./IconButton.jsx";
import { CloseIcon } from "./Icons.jsx";
import "./Dialog.css";

// A modal dialog built on the browser's own <dialog> element.
// showModal() gives us the scrim, keeps focus inside the dialog and makes the
// page behind it unclickable. Esc, Cancel, the X and a click on the scrim
// all call onClose.
function Dialog({ open, title, description, onClose, children, actions, ...rest }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const pressedScrimRef = useRef(false);

  function isOnScrim(event) {
    if (event.target !== event.currentTarget) return false;
    const box = event.currentTarget.getBoundingClientRect();
    return event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom;
  }

  // Open or close the real <dialog> when `open` changes.
  useEffect(() => {
    const dialog = dialogRef.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      className="dialog"
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={description ? descriptionId : undefined}
      onCancel={(event) => {
        // A file picker inside the dialog also fires "cancel" when it is
        // dismissed, and that event bubbles up to here. Only Esc on the
        // dialog itself should close it.
        if (event.target !== event.currentTarget) return;
        // Esc: let React decide, so state and focus stay in sync.
        event.preventDefault();
        onClose();
      }}
      onPointerDown={(event) => {
        pressedScrimRef.current = isOnScrim(event);
      }}
      onClick={(event) => {
        if (pressedScrimRef.current && isOnScrim(event)) onClose();
        pressedScrimRef.current = false;
      }}
      {...rest}
    >
      {open && (
        <>
          <h2 className="dialog__title" id={titleId}>
            {title}
          </h2>
          {description && (
            <p className="dialog__description" id={descriptionId}>
              {description}
            </p>
          )}
          {children}
          {actions && <div className="dialog__actions">{actions}</div>}
          {/* Last in the DOM so opening the dialog focuses its content, not the X */}
          <span className="dialog__close">
            <IconButton label="Close" onClick={onClose}>
              <CloseIcon />
            </IconButton>
          </span>
        </>
      )}
    </dialog>
  );
}

export default Dialog;
