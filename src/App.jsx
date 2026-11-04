import { Suspense, lazy, useCallback, useEffect, useLayoutEffect, useState } from "react";
import { flushSync } from "react-dom";
import { Route, Routes, useLocation } from "react-router";
import { api, getToken, setUnauthorizedHandler } from "./api.js";
import Footer from "./components/Footer.jsx";
import Navbar from "./components/Navbar.jsx";
import Snackbar from "./components/Snackbar.jsx";
import HomePage from "./pages/HomePage.jsx";
import CantLoadPage from "./pages/CantLoadPage.jsx";
import NotFoundPage from "./pages/NotFoundPage.jsx";
import ErrorBoundary from "./components/ErrorBoundary.jsx";
import "./App.css";

const pageLoaders = {
  about: () => import("./pages/AboutPage.jsx"),
  help: () => import("./pages/HelpPage.jsx"),
  results: () => import("./pages/ResultsPage.jsx"),
  account: () => import("./pages/AccountPage.jsx"),
  batch: () => import("./pages/BatchResultsPage.jsx"),
  auth: () => import("./pages/AuthPage.jsx"),
};
const AboutPage = lazy(pageLoaders.about);
const HelpPage = lazy(pageLoaders.help);
const ResultsPage = lazy(pageLoaders.results);
const AccountPage = lazy(pageLoaders.account);
const BatchResultsPage = lazy(pageLoaders.batch);
const AuthPage = lazy(pageLoaders.auth);

function preloadPages() {
  for (const load of Object.values(pageLoaders)) {
    load().catch((error) => console.warn("Couldn't preload a page, it will load when opened", error));
  }
}

// Shown in the browser tab, "Help · Have I Been Phished"
const titles = {
  about: "About",
  help: "Help",
  results: "Results",
  account: "Your account",
  batch: "Batch results",
  "cant-load": "Can’t load",
  login: "Log in",
  signup: "Sign up",
};

function getInitialTheme() {
  const saved = localStorage.getItem("theme");
  if (saved === "light" || saved === "dark") {
    return saved;
  }

  return window.matchMedia("(prefers-color-scheme: light)").matches ? "light" : "dark";
}

function App() {
  const { pathname } = useLocation();
  const currentPage = pathname.split("/")[1] || "home"; // "/results/42" -> "results"
  const [currentTheme, setCurrentTheme] = useState(getInitialTheme);
  const [user, setUser] = useState(null);
  // The last finished batch, shown on /batch: { fileName, results, unchecked, failure, checkedAt } or null
  const [batch, setBatch] = useState(null);
  // The last single check (CheckResult from POST /api/check), shown on /results
  const [result, setResult] = useState(null);
  // { message, action: { label, onAction } | null } or null. Lives here so it survives page changes.
  const [snackbar, setSnackbar] = useState(null);

  const showSnackbar = useCallback((message, action = null) => setSnackbar({ message, action }), []);
  const hideSnackbar = useCallback(() => setSnackbar(null), []);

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
    const whenIdle = window.requestIdleCallback ?? ((callback) => setTimeout(callback, 1000)); // Safari has no requestIdleCallback
    whenIdle(preloadPages);
  }, []);

  // A new page starts at the top. Instant, so the CSS smooth scroll doesn't animate it.
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [pathname]);

  useEffect(() => {
    document.title = titles[currentPage] ? `${titles[currentPage]} · Have I Been Phished` : "Have I Been Phished";
  }, [currentPage]);

  // What the pages share; each takes the props it needs
  const pageProps = {
    user,
    onLogIn: logIn,
    onLogOut: logOut,
    batch,
    onBatchDone: setBatch,
    result,
    onResult: setResult,
    onSnackbar: showSnackbar,
  };

  return (
    <div className="app-shell">
      <Navbar onToggleTheme={toggleTheme} currentTheme={currentTheme} user={user} />
      <ErrorBoundary key={pathname}>
        <Suspense fallback={null}>
        <Routes>
          <Route path="/" element={<HomePage {...pageProps} />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/help" element={<HelpPage />} />
          <Route path="/results/:id?" element={<ResultsPage {...pageProps} />} />
          <Route path="/account" element={<AccountPage {...pageProps} />} />
          <Route path="/batch" element={<BatchResultsPage {...pageProps} />} />
          <Route path="/cant-load" element={<CantLoadPage />} />
          <Route path="/login" element={<AuthPage {...pageProps} page="login" />} />
          <Route path="/signup" element={<AuthPage {...pageProps} page="signup" />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
        </Suspense>
      </ErrorBoundary>
      <Footer />
      {snackbar && (
        <Snackbar
          key={snackbar.message}
          message={snackbar.message}
          actionLabel={snackbar.action?.label}
          onAction={snackbar.action?.onAction}
          onDismiss={hideSnackbar}
        />
      )}
    </div>
  );
}

export default App;
