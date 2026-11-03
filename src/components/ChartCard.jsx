import { ChartIcon } from "./Icons.jsx";
import "./ChartCard.css";

// A card with a title, a description and a blank 320px chart area.
// The team's real interactive charts will replace the placeholder later.
function ChartCard({ title, description, placeholder }) {
  return (
    <article className="chart-card">
      <h3 className="chart-card__title">{title}</h3>
      <p className="chart-card__description">{description}</p>
      <div className="chart-area">
        <ChartIcon />
        <p className="chart-area__label">Interactive chart</p>
        <p className="chart-area__placeholder">{placeholder}</p>
      </div>
    </article>
  );
}

export default ChartCard;
