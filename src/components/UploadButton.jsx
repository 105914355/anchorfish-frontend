import { useId, useRef, useState } from "react";
import BatchDialog from "./BatchDialog.jsx";
import IconButton from "./IconButton.jsx";
import { AddIcon } from "./Icons.jsx";
import QrDialog from "./QrDialog.jsx";
import UploadMenu from "./UploadMenu.jsx";

// The + button inside the URL field, and the upload menu it opens.
// It never uploads directly; it always opens the menu first.
// onQrLink(link) is called with the link read from a QR code.
// onBatchStart(links, fileName) is called when a list is ready to check.
function UploadButton({ isLoggedIn = false, onQrLink, onBatchStart }) {
  const menuId = useId();
  const plusRef = useRef(null); // the + button, so focus can come back to it
  const [isOpen, setIsOpen] = useState(false);
  const [isQrOpen, setIsQrOpen] = useState(false);
  const [isBatchOpen, setIsBatchOpen] = useState(false);
  const label = isLoggedIn ? "Upload a QR code or a list of links" : "Upload a QR code";
  
  function toggleMenu() {
    setIsOpen(!isOpen);
  }

  function closeMenu(reason) {
    setIsOpen(false);

    if (reason === "escape") {
      plusRef.current.focus();
    }
  }

  function openQrDialog() {
    setIsOpen(false);
    setIsQrOpen(true);
  }

  function closeQrDialog() {
    setIsQrOpen(false);
    plusRef.current.focus();
  }

  // Same pattern as the QR dialog
  function openBatchDialog() {
    setIsOpen(false);
    setIsBatchOpen(true);
  }

  function closeBatchDialog() {
    setIsBatchOpen(false);
    plusRef.current.focus();
  }

  return (
    <span className="upload-button">
      <IconButton
        ref={plusRef}
        label={label}
        variant="tonal"
        showTooltip={!isOpen}
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls={isOpen ? menuId : undefined}
        onClick={toggleMenu}
      >
        <AddIcon />
      </IconButton>
      {isOpen && (
        <UploadMenu
          id={menuId}
          isLoggedIn={isLoggedIn}
          onSelectQr={openQrDialog}
          onSelectList={openBatchDialog}
          onClose={closeMenu}
        />
      )}
      <QrDialog
        open={isQrOpen}
        onClose={closeQrDialog}
        onLink={(link) => {
          closeQrDialog();
          onQrLink(link);
        }}
      />
      {isLoggedIn && (
        <BatchDialog
          open={isBatchOpen}
          onClose={closeBatchDialog}
          onStart={(links, fileName) => {
            closeBatchDialog();
            onBatchStart(links, fileName);
          }}
        />
      )}
    </span>
  );
}

export default UploadButton;
