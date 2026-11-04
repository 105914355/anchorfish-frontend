import { ChartIcon } from "./Icons.jsx";
import "./ChartCard.css";

// A card with a title, a description and a chart.
// Without children it shows a blank 320px placeholder area.
function ChartCard({ title, description, placeholder, children }) {
  return (
    <article className="chart-card">
      <h3 className="chart-card__title">{title}</h3>
      <p className="chart-card__description">{description}</p>
      {children ?? (
        <div className="chart-area">
          <ChartIcon />
          <p className="chart-area__label">Interactive chart</p>
          <p className="chart-area__placeholder">{placeholder}</p>
        </div>
      )}
    </article>
  );
}

export default ChartCard;
