
import { useState } from "react";
import "./App.css";

function App() {
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");

  function handleSubmit(event) {
    event.preventDefault();

    if (!url.trim()) {
      setMessage("Please paste a URL first!");
      return;
    }

    setMessage("URL entered: " + url.trim());

    // Connect your phishing detection model here.
  }

  return (
    <div className="page">
      <header className="navbar">
        <a href="#home" className="logo" aria-label="Home">
          <img
            src="/anchorfishlogo.png"
            alt="Anchorfish Studios logo"
          />
        </a>

        <nav className="nav-links">
          <a href="#home" className="active">Home</a>
          <a href="#about">About</a>
          <a href="#help">Help</a>
        </nav>
      </header>

      <main className="main-content" id="home">
        <section className="welcome-panel">
          <h1>Welcome to Have I Been Phished!</h1>
          <p>Please paste a URL into the text box below!</p>
        </section>

        <form className="url-form" onSubmit={handleSubmit}>
          <input
            type="text"
            placeholder="Paste URL here!"
            aria-label="Paste URL here"
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              setMessage("");
            }}
          />

          <button type="submit">GO</button>
        </form>

        {message && (
          <p className="feedback" role="status">
            {message}
          </p>
        )}

        <p className="scroll-message">
          Scroll down or use the Navigation bar for more information!
        </p>
      </main>
    </div>
  );
}

export default App;
