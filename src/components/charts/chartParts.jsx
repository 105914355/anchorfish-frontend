// Small pieces shared by the Home page charts.
// Colours: phishing = error, legitimate = primary, the same validated pair as the Results chart.

export function Legend({ items = ["legitimate", "phishing"] }) {
  return (
    <ul className="chart__legend">
      {items.map((item) => (
        <li key={item}>
          <span className={`chart__swatch chart__swatch--${item}`} />
          {item[0].toUpperCase() + item.slice(1)}
        </li>
      ))}
    </ul>
  );
}

export function Readout({ children }) {
  return <p className="chart__readout" aria-live="polite">{children}</p>;
}

// A pill-shaped toggle or choice button
export function Chip({ pressed, onClick, children, ...rest }) {
  return (
    <button type="button" className="chart__chip" aria-pressed={pressed} onClick={onClick} {...rest}>
      {children}
    </button>
  );
}
