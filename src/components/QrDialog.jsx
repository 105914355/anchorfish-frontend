import { useState } from "react";
import Button from "./Button.jsx";
import Dialog from "./Dialog.jsx";
import DropZone from "./DropZone.jsx";
import { checkQrFile } from "../qrFile.js";

// Figma "QR upload" (85:1024 to 85:1145).
// Pasting an image (Ctrl+V) while the dialog is open works too.
function QrDialog({ open, onClose }) {
  const [status, setStatus] = useState("idle"); // "idle" | "reading" | "error"
  const [errorMessage, setErrorMessage] = useState("");

  // Check the file first. If it's fine, read it (the next step adds reading).
  function handleFile(file) {
    const message = checkQrFile(file);
    if (message !== "") {
      setErrorMessage(message);
      setStatus("error");
      return;
    }
    setErrorMessage("");
    setStatus("reading");
  }

  function handlePaste(event) {
    const file = [...event.clipboardData.files][0];
    if (file) handleFile(file);
  }

  function handleClose() {
    setStatus("idle");
    setErrorMessage("");
    onClose();
  }

  return (
    <Dialog
      open={open}
      title="Upload a QR code"
      description="We’ll read the link inside it and show it to you before anything is checked."
      onClose={handleClose}
      onPaste={handlePaste}
      actions={
        <Button variant="text" onClick={handleClose}>
          Cancel
        </Button>
      }
    >
      <DropZone status={status} errorMessage={errorMessage} onFile={handleFile} />
    </Dialog>
  );
}

export default QrDialog;
