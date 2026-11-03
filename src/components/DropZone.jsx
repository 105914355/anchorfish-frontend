import { useId, useRef, useState } from "react";
import Button from "./Button.jsx";
import { ErrorIcon, LoadingShapeIcon, QrCodeIcon } from "./Icons.jsx";
import "./DropZone.css";

// Figma "Drop zone" (85:628): Idle, Dragging, Reading and Error.
// status: "idle" | "reading" | "error". Dragging is tracked here.
// Always has a real Choose file button; drag and drop is an extra.
// onFile(file) is called with the chosen or dropped file.
// icon: the picture shown in Idle and Dragging (a QR code by default).
function DropZone({
  icon = <QrCodeIcon />,
  status = "idle",
  errorMessage = "",
  title = "Drag a QR code image here",
  readingText = "Reading your QR code…",
  rules = "PNG or JPG, up to 5 MB",
  accept = "image/png,image/jpeg",
  onFile,
}) {
  const inputRef = useRef(null);
  const [isDragging, setIsDragging] = useState(false);
  const errorId = useId();

  function handleDragOver(event) {
    event.preventDefault(); // needed so the browser allows a drop here
    if (status !== "reading") setIsDragging(true);
  }

  function handleDragLeave(event) {
    // Ignore moving between child elements inside the zone.
    if (!event.currentTarget.contains(event.relatedTarget)) setIsDragging(false);
  }

  function handleDrop(event) {
    event.preventDefault(); // stop the browser opening the image itself
    setIsDragging(false);
    const file = event.dataTransfer.files[0];
    if (file && status !== "reading") onFile(file);
  }

  function handleChoose(event) {
    const file = event.target.files[0];
    // Ignore a late pick from a file explorer left open while a dropped file
    // is already being read.
    if (file && status !== "reading") onFile(file);
    event.target.value = ""; // so choosing the same file again still works
  }

  const shownState = isDragging ? "dragging" : status;
  const chooseLabel = status === "error" ? "Choose another file" : "Choose file";

  return (
    <div
      className={`drop-zone drop-zone--${shownState}`}
      aria-describedby={status === "error" ? errorId : undefined}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        className="drop-zone__input"
        type="file"
        accept={accept}
        tabIndex={-1}
        aria-hidden="true"
        onChange={handleChoose}
      />

      {shownState === "reading" && (
        <>
          <span className="drop-zone__icon drop-zone__icon--loading">
            <LoadingShapeIcon />
          </span>
          <p className="drop-zone__title" role="status">
            {readingText}
          </p>
        </>
      )}

      {shownState === "dragging" && (
        <>
          <span className="drop-zone__icon">
            {icon}
          </span>
          <p className="drop-zone__title">Drop to upload</p>
          <p className="drop-zone__rules">{rules}</p>
        </>
      )}

      {(shownState === "idle" || shownState === "error") && (
        <>
          <span className="drop-zone__icon">
            {shownState === "error" ? <ErrorIcon /> : icon}
          </span>
          {shownState === "error" ? (
            <p className="drop-zone__title" id={errorId} role="alert">
              {errorMessage}
            </p>
          ) : (
            <>
              <p className="drop-zone__title">{title}</p>
              <p className="drop-zone__rules">or</p>
            </>
          )}
          <Button variant="tonal" onClick={() => inputRef.current.click()}>
            {chooseLabel}
          </Button>
          <p className="drop-zone__rules">{rules}</p>
        </>
      )}
    </div>
  );
}

export default DropZone;
