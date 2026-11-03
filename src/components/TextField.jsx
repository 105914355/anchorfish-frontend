import { useId } from "react";
import { ErrorIcon } from "./Icons.jsx";
import "./TextField.css";

// label: floating label text ("Website URL")
// supportingText: hint under the field
// error: an error message, or "" when there is no error. It replaces the hint.
// leading: something at the left (an IconButton, or an icon like <LockIcon />)
// trailing: something at the right (e.g. the password eye button)
// action: a button at the far right (e.g. the inline Check link Button)
// ...rest passes value, onChange, placeholder, type, name, etc. to <input>.
function TextField({
  label,
  supportingText,
  error = "",
  leading,
  trailing,
  action,
  ...rest
}) {
  const inputId = useId();
  const supportingId = useId();
  const hasError = error !== "";

  return (
    <div className={`text-field${hasError ? " text-field--error" : ""}`}>
      <div className="text-field__box">
        {leading && <span className="text-field__leading">{leading}</span>}
        <label className="text-field__label" htmlFor={inputId}>
          {label}
        </label>
        <input
          className="text-field__input"
          id={inputId}
          aria-invalid={hasError ? "true" : undefined}
          aria-describedby={supportingId}
          {...rest}
        />
        {hasError && (
          <span className="text-field__error-icon">
            <ErrorIcon />
          </span>
        )}
        {!hasError && trailing && (
          <span className="text-field__trailing">{trailing}</span>
        )}
        {action}
      </div>
      <p className="text-field__supporting" id={supportingId} aria-live="polite">
        {hasError ? error : supportingText}
      </p>
    </div>
  );
}

export default TextField;
