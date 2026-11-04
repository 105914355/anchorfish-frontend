import { Blobatar } from "@blobatar/react";
import "blobatar/motion.css";
import "./Avatar.css";

// A blobatar drawn from the username: the same name always gets the same face.
// Decorative: put it inside a labelled link or next to the username.
function Avatar({ name, size = 40 }) {
  return (
    <span className="avatar" style={{ "--avatar-size": `${size}px` }} aria-hidden="true">
      <Blobatar name={name} size={size} background="circle" animate="hover" />
    </span>
  );
}

export default Avatar;
