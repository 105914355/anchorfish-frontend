import "./Button.css";

// variant: "filled" | "tonal" | "text"
// size: "medium" | "small" | "inline"
// icon: an icon element such as <ArrowIcon />, or nothing
// iconPosition: "start" (before the label) | "end" (after the label)
// ...rest passes anything else (onClick, disabled, aria-label, type) to <button>.
function Button({
  variant = "filled",
  size = "small",
  icon,
  iconPosition = "start",
  type = "button",
  children,
  ...rest
}) {
  return (
    <button type={type} {...rest} className={`button button--${variant} button--${size}`}>
      {iconPosition === "start" ? icon : null}
      {children}
      {iconPosition === "end" ? icon : null}
    </button>
  );
}

export default Button;
