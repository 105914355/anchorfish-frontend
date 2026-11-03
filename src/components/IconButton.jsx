import { useId } from "react";
import "./IconButton.css";

// label: the button's accessible name, also shown as the tooltip text.
// variant: "standard" (no background) | "tonal" (secondary-container circle)
// showTooltip: show `label` in a tooltip on hover and focus.
// children: the icon, e.g. <AddIcon />
// ...rest passes onClick, aria-expanded, etc. to <button>.
function IconButton({
  label,
  variant = "standard",
  showTooltip = false,
  children,
  ...rest
}) {
  const tooltipId = useId();

  return (
    <span className="icon-button-wrap">
      <button
        type="button"
        className={`icon-button icon-button--${variant}`}
        aria-label={showTooltip ? undefined : label}
        aria-labelledby={showTooltip ? tooltipId : undefined}
        {...rest}
      >
        {children}
      </button>
      {showTooltip && (
        <span className="tooltip" role="tooltip" id={tooltipId}>
          {label}
        </span>
      )}
    </span>
  );
}

export default IconButton;
