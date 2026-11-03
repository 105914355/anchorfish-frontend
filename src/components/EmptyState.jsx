import "./EmptyState.css";

// Figma "Taking too long" (14:146) and "Can't load" (14:183): a 96px icon
// circle, a title, body text, then the action buttons (passed as children).
function EmptyState({ icon, title, text, children }) {
  return (
    <main className="empty-state">
      <span className="empty-state__icon">{icon}</span>
      <h1 className="empty-state__title">{title}</h1>
      <p className="empty-state__text">{text}</p>
      <div className="empty-state__actions">{children}</div>
    </main>
  );
}

export default EmptyState;
