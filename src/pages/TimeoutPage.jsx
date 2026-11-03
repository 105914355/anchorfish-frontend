import Button from "../components/Button.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { HourglassIcon, RefreshIcon } from "../components/Icons.jsx";

// Figma "Taking too long" (14:146). Copy from design-handoff.md section 7.
// Shown by HomePage (status "timeout") so it still knows which link was checked.
function TimeoutPage({ onTryAgain, onCheckDifferent }) {
  return (
    <EmptyState
      icon={<HourglassIcon />}
      title="This is taking longer than usual"
      text="The check didn’t finish in time. Your link wasn’t opened. Try again, or check a different link."
    >
      <Button icon={<RefreshIcon />} onClick={onTryAgain}>
        Try again
      </Button>
      <Button variant="text" onClick={onCheckDifferent}>
        Check a different link
      </Button>
    </EmptyState>
  );
}

export default TimeoutPage;
