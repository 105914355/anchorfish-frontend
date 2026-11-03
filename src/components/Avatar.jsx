import { PersonIcon } from "./Icons.jsx";
import "./Avatar.css";

// Figma "Avatar/Default" (67:301): the same default picture for every account.
// Decorative: put it inside a labelled link or next to the username.
function Avatar({ size = 40 }) {
  return (
    <span className="avatar" style={{ "--avatar-size": `${size}px` }} aria-hidden="true">
      <PersonIcon />
    </span>
  );
}

export default Avatar;
