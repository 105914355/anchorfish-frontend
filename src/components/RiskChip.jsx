import { CheckCircleIcon, InfoIcon, WarningIcon } from "./Icons.jsx";
import "./RiskChip.css";

// A small verdict chip for tables (Account history, Batch results):
// icon + text, so the risk is never shown by colour alone.
const chips = {
  low: { label: "Low risk", Icon: CheckCircleIcon },
  medium: { label: "Medium risk", Icon: InfoIcon },
  high: { label: "High risk", Icon: WarningIcon },
};

function RiskChip({ band }) {
  const { label, Icon } = chips[band];
  return (
    <span className={`risk-chip risk-chip--${band}`}>
      <Icon />
      {label}
    </span>
  );
}

export default RiskChip;
