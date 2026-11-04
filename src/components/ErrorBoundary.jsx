import { Component } from "react";
import CantLoadPage from "../pages/CantLoadPage.jsx";

// If a page throws while rendering, show "Can't load" instead of a blank screen.
class ErrorBoundary extends Component {
  state = { failed: false };

  static getDerivedStateFromError() {
    return { failed: true };
  }

  componentDidCatch(error, info) {
    console.error("Page crashed", error, info.componentStack);
  }

  render() {
    return this.state.failed ? <CantLoadPage /> : this.props.children;
  }
}

export default ErrorBoundary;
