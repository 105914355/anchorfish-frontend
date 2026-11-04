import { useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { api, getToken, setUnauthorizedHandler } from "./api.js";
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

// "#results/42" -> page "results", check id 42
function getCurrentPage() {
  const page = window.location.hash.slice(1).split("/")[0];
  return Object.hasOwn(pages, page) ? page : "home";
}

function getCheckId() {
  const id = window.location.hash.split("/")[1];
  return /^\d+$/.test(id ?? "") ? Number(id) : null;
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
  const [checkId, setCheckId] = useState(getCheckId);
  const Page = pages[currentPage];
  const [currentTheme, setCurrentTheme] = useState(getInitialTheme);
  const [user, setUser] = useState(null);
  // The last finished batch, shown on #batch: { fileName, results } or null
  const [batch, setBatch] = useState(null);
  // The last single check (CheckResult from POST /api/check), shown on #results
  const [result, setResult] = useState(null);

  function toggleTheme() {
    const nextTheme = currentTheme === "light" ? "dark" : "light";
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (!document.startViewTransition || reduceMotion) {
      setCurrentTheme(nextTheme);
      return;
    }
    // crossfade this
    document.startViewTransition(() => flushSync(() => setCurrentTheme(nextTheme)));
  }
  useLayoutEffect(() => {
    document.documentElement.dataset.theme = currentTheme;
    localStorage.setItem("theme", currentTheme);
  }, [currentTheme]);

  function logIn(newUser) {
    setUser(newUser);
  }

  function logOut() {
    api.logOut();
    setUser(null);
  }

  // Stay signed in across reloads, and sign out if the token stops
  useEffect(() => {
    setUnauthorizedHandler(() => setUser(null));
    if (!getToken()) return undefined;

    let cancelled = false;
    api
      .me()
      .then((me) => {
        if (!cancelled) setUser(me);
      })
      .catch((error) => {
        console.warn("Couldn't restore the saved session", error); // A 401 already cleared the token
      });
    return () => {
      cancelled = true;
      setUnauthorizedHandler(null);
    };
  }, []);

  useEffect(() => {
    function updatePage() {
      setCurrentPage(getCurrentPage());
      setCheckId(getCheckId());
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
        result={result}
        onResult={setResult}
        checkId={checkId}
      />
      <Footer />
    </div>
  );
}

export default App;
