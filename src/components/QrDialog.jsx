import { useState } from "react";
import Button from "./Button.jsx";
import Dialog from "./Dialog.jsx";
import DropZone from "./DropZone.jsx";
import { checkQrFile, readQrLink } from "../qrFile.js";

// Figma "QR upload" (85:1024 to 85:1145).
// Pasting an image (Ctrl+V) while the dialog is open works too.
// onLink(link) is called with the decoded link when reading succeeds.
function QrDialog({ open, onClose, onLink }) {
  const [status, setStatus] = useState("idle"); // "idle" | "reading" | "error"
  const [errorMessage, setErrorMessage] = useState("");

  function showError(message) {
    setErrorMessage(message);
    setStatus("error");
  }

  // Check the file, then read the QR code inside it.
  async function handleFile(file) {
    const message = checkQrFile(file);
    if (message !== "") {
      showError(message);
      return;
    }
    setErrorMessage("");
    setStatus("reading");

    const result = await readQrLink(file);
    if (result.error) {
      showError(result.error);
      return;
    }
    setStatus("idle");
    onLink(result.link);
  }

  function handlePaste(event) {
    const file = [...event.clipboardData.files][0];
    if (file && status !== "reading") handleFile(file);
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
