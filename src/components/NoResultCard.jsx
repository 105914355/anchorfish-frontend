import Button from "./Button.jsx";
import { ReportIcon } from "./Icons.jsx";
import "./NoResultCard.css";

// Figma "No result" (14:92): a card under the URL field. The field stays
// normal because this isn't the user's mistake.
function NoResultCard({ onTryAnother }) {
  return (
    <section className="no-result" role="status">
      <span className="no-result__icon">
        <ReportIcon />
      </span>
      <div className="no-result__text">
        <h2 className="no-result__title">We couldn’t score this link</h2>
        <p className="no-result__body">
          Our model didn’t return a result for this address. This can happen
          with very new or unusual links. It doesn’t mean the link is safe.
        </p>
        <Button variant="text" onClick={onTryAnother}>
          Try a different link
        </Button>
      </div>
    </section>
  );
}

export default NoResultCard;
