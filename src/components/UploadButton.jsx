import { useId, useRef, useState } from "react";
import IconButton from "./IconButton.jsx";
import { AddIcon } from "./Icons.jsx";
import QrDialog from "./QrDialog.jsx";
import UploadMenu from "./UploadMenu.jsx";

// The + button inside the URL field, and the upload menu it opens.
// It never uploads directly; it always opens the menu first.
function UploadButton({ isLoggedIn = false }) {
  const menuId = useId();
  const plusRef = useRef(null); // the + button, so focus can come back to it
  const [isOpen, setIsOpen] = useState(false);
    const [isQrOpen, setIsQrOpen] = useState(false);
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
          onSelectList={() => closeMenu("select")}
          onClose={closeMenu}
        />
      )}
      <QrDialog open={isQrOpen} onClose={closeQrDialog} />
    </span>
  );
}

export default UploadButton;
