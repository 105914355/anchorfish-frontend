import { useEffect, useRef } from "react";
import { ListIcon, QrCodeIcon } from "./Icons.jsx";
import { useLocation, useNavigate } from "react-router";
import "./UploadMenu.css";

// Figma "Menu/Upload" (85:568 logged out, 85:584 logged in).
// Keyboard: arrow keys move, Enter selects, Esc closes, Tab closes.
// Calls onClose(reason) with "escape", "tab" or "outside" so the parent can
// decide whether focus goes back to the + button.
function UploadMenu({ id, isLoggedIn, onSelectQr, onSelectList, onClose }) {
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const menuRef = useRef(null);

  // Enabled items only: disabled ones are skipped by the arrow keys.
  function getItems() {
    return [
      ...menuRef.current.querySelectorAll('[role="menuitem"]:not([aria-disabled="true"])'),
    ];
  }

  // Focus the first item when the menu opens.
  useEffect(() => {
    getItems()[0]?.focus();
  }, []);

  // Close when the user clicks or taps outside the menu and its + button.
  useEffect(() => {
    function handlePointerDown(event) {
      const wrap = menuRef.current?.parentElement;
      if (wrap && !wrap.contains(event.target)) onClose("outside");
    }
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [onClose]);

  function handleKeyDown(event) {
    const items = getItems();
    const index = items.indexOf(document.activeElement);

    if (event.key === "ArrowDown") {
      event.preventDefault();
      items[(index + 1) % items.length]?.focus();
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      items[(index - 1 + items.length) % items.length]?.focus();
    } else if (event.key === "Home") {
      event.preventDefault();
      items[0]?.focus();
    } else if (event.key === "End") {
      event.preventDefault();
      items[items.length - 1]?.focus();
    } else if (event.key === "Escape") {
      event.preventDefault();
      onClose("escape");
    } else if (event.key === "Tab") {
      onClose("tab");
    }
  }

  return (
    <ul
      className="menu"
      id={id}
      role="menu"
      aria-label="Upload"
      ref={menuRef}
      onKeyDown={handleKeyDown}
    >
      <li role="none">
        <button type="button" role="menuitem" className="menu__item" onClick={onSelectQr}>
          <QrCodeIcon />
          <span className="menu__text">
            <span className="menu__label">Upload a QR code</span>
            <span className="menu__supporting">
              Check the link hidden in a QR image.
            </span>
          </span>
        </button>
      </li>
      <li role="none">
        <button
          type="button"
          role="menuitem"
          className="menu__item"
          onClick={isLoggedIn ? onSelectList : () => navigate("/login", { state: { from: pathname } })}
        >
          <ListIcon />
          <span className="menu__text">
            <span className="menu__label">Upload a list of links</span>
            <span className="menu__supporting">
              {isLoggedIn
                ? "A .txt file with one link per line."
                : "Log in to check a whole list at once."}
            </span>
          </span>
        </button>
      </li>
    </ul>
  );
}

export default UploadMenu;
