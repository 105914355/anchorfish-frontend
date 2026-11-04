import Button from "../components/Button.jsx";
import EmptyState from "../components/EmptyState.jsx";
import { useNavigate } from "react-router";
import { ExploreIcon } from "../components/Icons.jsx";

// Any address the router doesn't know
function NotFoundPage() {
  const navigate = useNavigate();
  return (
    <EmptyState
      icon={<ExploreIcon />}
      title="We can’t find that page"
      text="The address might be mistyped, or the page has moved. Head back to the home page to check a link."
    >
      <Button onClick={() => navigate("/")}>Go to home</Button>
    </EmptyState>
  );
}

export default NotFoundPage;
