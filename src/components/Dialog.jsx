import { useEffect, useId, useRef } from "react";
import "./Dialog.css";

// A modal dialog built on the browser's own <dialog> element.
// showModal() gives us the scrim, keeps focus inside the dialog and makes the
// page behind it unclickable. Esc and Cancel both call onClose.
function Dialog({ open, title, description, onClose, children, actions, ...rest }) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();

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
        </>
      )}
    </dialog>
  );
}

export default Dialog;
