import { useState } from "react";
import {
  AddIcon,
  ArrowIcon,
  LockIcon,
  ShieldIcon,
} from "../components/Icons.jsx";
import Button from "../components/Button.jsx";
import IconButton from "../components/IconButton.jsx";
import TextField from "../components/TextField.jsx";

function HomePage() {
  const [url, setUrl] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedUrl = url.trim();

    if (trimmedUrl === "" || trimmedUrl.includes(" ") || !trimmedUrl.includes(".")) {
      setError("Please enter a full link, like example.com or https://example.com");
      return;
    }
    setError("");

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

        <form className="url-form" onSubmit={handleSubmit} noValidate>
          <TextField
            label="Website URL"
            supportingText="Paste a full link. For example, https://example.com"
            error={error}
            type="url"
            name="url"
            placeholder="Paste a link to check"
            autoComplete="url"
            spellCheck="false"
            value={url}
            onChange={(event) => {
              setUrl(event.target.value);
              setMessage("");
              setError("");
            }}
            leading={
              <IconButton
                label="Upload a QR code"
                variant="tonal"
                showTooltip
                aria-haspopup="menu"
                aria-expanded="false"
              >
                <AddIcon />
              </IconButton>
            }
            action={
              <Button type="submit" size="inline" icon={<ArrowIcon />} iconPosition="end">
                Check link
              </Button>
            }
          />
        </form>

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
