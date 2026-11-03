import { useState } from "react";
import {
  ArrowIcon,
  LockIcon,
  PlusIcon,
  ShieldIcon,
} from "../components/Icons.jsx";
import Button from "../components/Button.jsx";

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
          <Button type="submit" size="inline" icon={<ArrowIcon />} iconPosition="end">
            Check link
          </Button>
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

export default HomePage;
