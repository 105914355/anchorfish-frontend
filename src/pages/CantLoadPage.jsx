import Button from "../components/Button.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useNavigate } from "react-router";
import { CloudOffIcon, RefreshIcon } from "../components/Icons.jsx";

// Figma "Can't load" (14:183). Copy from design-handoff.md section 7.
function CantLoadPage() {
  const navigate = useNavigate();
  return (
    <EmptyState
      icon={<CloudOffIcon />}
      title="We can’t load this page right now"
      text="Something went wrong on our side. It isn’t your connection. Reload in a minute, or head back to the home page."
    >
      <Button icon={<RefreshIcon />} onClick={() => window.location.reload()}>
        Reload
      </Button>
      <Button
        variant="text"
        onClick={() => navigate("/")}
      >
        Go to home
      </Button>
    </EmptyState>
  );
}

export default CantLoadPage;
