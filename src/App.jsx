import { useEffect, useState } from "react";
import Footer from "./components/Footer.jsx";
import Navbar from "./components/Navbar.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import HelpPage from "./pages/HelpPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import "./App.css";

const pages = {
  home: HomePage,
  about: AboutPage,
  help: HelpPage,
};

function getCurrentPage() {
  const page = window.location.hash.slice(1);
  return Object.hasOwn(pages, page) ? page : "home";
}

function App() {
  const [currentPage, setCurrentPage] = useState(getCurrentPage);
  const Page = pages[currentPage];

  const [currentTheme, setCurrentTheme] = useState("dark");

  function toggleTheme() {
    setCurrentTheme(currentTheme === "light" ? "dark" : "light");
  }

  useEffect(() => {
    document.documentElement.dataset.theme = currentTheme;
    localStorage.setItem("theme", currentTheme);
  }, [currentTheme]);

  useEffect(() => {
    function updatePage() {
      setCurrentPage(getCurrentPage());
    }

    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  return (
    <div className="app-shell">
      <Navbar activePage={currentPage} onToggleTheme={toggleTheme} />
      <Page />
      <Footer />
    </div>
  );
}

export default App;
