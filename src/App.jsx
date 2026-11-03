import { useEffect, useState } from "react";
import Footer from "./components/Footer.jsx";
import Navbar from "./components/Navbar.jsx";
import AboutPage from "./pages/AboutPage.jsx";
import HelpPage from "./pages/HelpPage.jsx";
import HomePage from "./pages/HomePage.jsx";
import ResultsPage from "./pages/ResultsPage.jsx";
import AccountPage from "./pages/AccountPage.jsx";
import BatchResultsPage from "./pages/BatchResultsPage.jsx";
import CantLoadPage from "./pages/CantLoadPage.jsx";
import LoginPage from "./pages/LoginPage.jsx";
import SignupPage from "./pages/SignupPage.jsx";
import "./App.css";

const pages = {
  home: HomePage,
  about: AboutPage,
  help: HelpPage,
  results: ResultsPage,
  account: AccountPage,
  batch: BatchResultsPage,
  "cant-load": CantLoadPage,
  login: LoginPage,
  signup: SignupPage,
};

function getCurrentPage() {
  const page = window.location.hash.slice(1);
  return Object.hasOwn(pages, page) ? page : "home";
}

function getInitialTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") {
    return saved;
  }

  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function App() {
  const [currentPage, setCurrentPage] = useState(getCurrentPage);
  const Page = pages[currentPage];
  const [currentTheme, setCurrentTheme] = useState(getInitialTheme);
  const [user, setUser] = useState(null);
  // The last finished batch, shown on #batch: { fileName, results } or null
  const [batch, setBatch] = useState(null);

  function toggleTheme() {
    setCurrentTheme(currentTheme === "light" ? "dark" : "light");
  }

  useEffect(() => {
    document.documentElement.dataset.theme = currentTheme;
    localStorage.setItem("theme", currentTheme);
  }, [currentTheme]);

  function logIn(newUser) {
    setUser(newUser);
  }

  function logOut() {
    setUser(null);
  }

  useEffect(() => {
    function updatePage() {
      setCurrentPage(getCurrentPage());
    }

    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  return (
    <div className="app-shell">
      <Navbar activePage={currentPage} onToggleTheme={toggleTheme} currentTheme={currentTheme} user={user} />
      <Page
        user={user}
        onLogIn={logIn}
        onLogOut={logOut}
        batch={batch}
        onBatchDone={setBatch}
      />
      <Footer />
    </div>
  );
}

export default App;
