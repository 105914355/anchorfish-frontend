import { useEffect, useState } from "react";
import anchorfishLogo from "./assets/Anchorfish.svg";
import sunIcon from "./assets/Sun.svg";
import "./App.css";

function ShieldIcon() {
  return (
    <span className="shield-mark" aria-hidden="true">
      <svg viewBox="0 0 24 24" fill="none">
        <path
          d="M12 3.5 19 6v5.15c0 4.53-2.87 7.72-7 9.35-4.13-1.63-7-4.82-7-9.35V6l7-2.5Z"
          fill="currentColor"
        />
      </svg>
    </span>
  );
}

function PlusIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}

function ArrowIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path d="M4.5 12h14m-5.5-5.5 5.5 5.5-5.5 5.5" />
    </svg>
  );
}

function LockIcon() {
  return (
    <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <rect x="5.5" y="10" width="13" height="10" rx="2" />
      <path d="M8.5 10V7.5a3.5 3.5 0 0 1 7 0V10m-3 4v2" />
    </svg>
  );
}

function HomePage() {
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedUrl = url.trim();

    if (!trimmedUrl) {
      setMessage("Please paste a URL first.");
      return;
    }

    setMessage(`Link entered: ${trimmedUrl}`);
  }

  return (
      <main className="home-content" id="home">
        <section className="link-checker" aria-labelledby="page-title">
          <ShieldIcon />
          <h1 id="page-title">Check a link before you click it</h1>
          <p className="intro-copy">
            Paste a suspicious link and we&apos;ll score how likely it is to be
            phishing.
          </p>

          <form className="link-form" onSubmit={handleSubmit}>
            <span className="input-icon">
              <PlusIcon />
            </span>
            <input
              type="text"
              name="url"
              placeholder="Paste a link to check"
              aria-label="Paste a link to check"
              autoComplete="url"
              spellCheck="false"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setMessage("");
              }}
            />
            <button type="submit" className="check-button">
              <span>Check link</span>
              <ArrowIcon />
            </button>
          </form>

          <p className="url-example">
            Paste the full link, for example: https://example.com
          </p>
          <p className="privacy-note">
            <LockIcon />
            <span>We check the link without opening it.</span>
          </p>
          {message && (
            <p className="form-message" role="status">
              {message}
            </p>
          )}
        </section>
      </main>
  );
}

function AboutPage() {
  return (
    <main className="information-page about-page" id="about">
      <section className="about-copy" aria-labelledby="about-title">
        <h1 id="about-title">About Have I Been Phished</h1>
        <p>
          Paste a link you&apos;re unsure about and we&apos;ll score how likely
          it is to be a phishing site, using a machine-learning model trained on
          known phishing and safe URLs. We look at the link itself and never
          open it.
        </p>
      </section>
    </main>
  );
}

const faqs = [
  {
    question: "What does the risk score mean?",
    answer:
      "It’s a number from 0 to 1000. Under 400 shows few phishing signs. Higher scores indicate more signs of phishing. The results page lists which parts of the link raised the score.",
  },
  {
    question: "Do you open or visit the link?",
    answer:
      "No. We analyse the link itself without opening or visiting the website.",
  },
  {
    question: "Why didn’t my link receive a score?",
    answer:
      "Some links may not contain enough information for a reliable result. Check that you pasted the full link and try again.",
  },
  {
    question: "Can I trust the result?",
    answer:
      "The score is an estimate, not a guarantee. Stay cautious with links, even when they receive a low risk score.",
  },
];

function HelpPage() {
  return (
    <main className="information-page help-page" id="help">
      <section className="help-content" aria-labelledby="help-title">
        <h1 id="help-title">Help and FAQ</h1>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <details className="faq-item" key={faq.question} open={index === 0}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
        <p className="help-security-note">
          <LockIcon />
          <span>We check links without opening them.</span>
        </p>
      </section>
    </main>
  );
}

function App() {
  const [page, setPage] = useState(
    () => window.location.hash.slice(1) || "home",
  );

  useEffect(() => {
    function updatePage() {
      setPage(window.location.hash.slice(1) || "home");
    }

    window.addEventListener("hashchange", updatePage);
    return () => window.removeEventListener("hashchange", updatePage);
  }, []);

  const currentPage = ["home", "about", "help"].includes(page) ? page : "home";

  return (
    <div className="app-shell">
      <header className="top-bar">
        <a className="brand" href="#home" aria-label="Have I Been Phished home">
          <img src={anchorfishLogo} alt="" />
          <span>Have I Been Phished</span>
        </a>

        <div className="top-bar-actions">
          <button className="theme-button" type="button" aria-label="Dark mode">
            <img src={sunIcon} alt="" />
          </button>
          <span className="top-bar-divider" aria-hidden="true" />
          <nav className="main-nav" aria-label="Main navigation">
            {["home", "about", "help"].map((item) => (
              <a
                className={`nav-link${currentPage === item ? " active" : ""}`}
                href={`#${item}`}
                aria-current={currentPage === item ? "page" : undefined}
                key={item}
              >
                {item[0].toUpperCase() + item.slice(1)}
              </a>
            ))}
          </nav>
          <span className="top-bar-divider login-divider" aria-hidden="true" />
          <a className="login-button" href="#login">
            Log in
          </a>
        </div>
      </header>

      {currentPage === "about" ? (
        <AboutPage />
      ) : currentPage === "help" ? (
        <HelpPage />
      ) : (
        <HomePage />
      )}

      <footer className="page-footer">
        <p>Stay cautious. No check can guarantee a link is safe.</p>
        <nav aria-label="Footer navigation">
          <a href="#about">Privacy</a>
          <a href="#about">About</a>
        </nav>
      </footer>
    </div>
  );
}

export default App;
