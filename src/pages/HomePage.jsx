import { useState } from "react";
import {
  AddIcon,
  ArrowIcon,
  ChartIcon,
  ChevronDownIcon,
  LockIcon,
  ShieldIcon,
} from "../components/Icons.jsx";
import Button from "../components/Button.jsx";
import IconButton from "../components/IconButton.jsx";
import TextField from "../components/TextField.jsx";
import "./HomePage.css";

// The four chart cards in the data section.
const charts = [
  {
    id: "class-balance",
    title: "Phishing vs legitimate links",
    description: "How many links of each kind the model learned from.",
    placeholder: "Placeholder: Class balance bar chart from the notebook",
  },
  {
    id: "feature-importance",
    title: "Which URL features matter most",
    description: "The features that push a link's score up or down the most.",
    placeholder: "Placeholder: Feature importance chart from the notebook",
  },
  {
    id: "url-length",
    title: "URL length: phishing vs legitimate",
    description:
      "Phishing links tend to be longer. See how the two groups compare.",
    placeholder: "Placeholder: Length distribution histogram from the notebook",
  },
  {
    id: "clusters",
    title: "How links group together",
    description:
      "Links clustered by their features, coloured by phishing or legitimate.",
    placeholder: "Placeholder: Cluster scatter plot (k-means) from the notebook",
  },
];

function ChartCard({ title, description, placeholder }) {
  return (
    <article className="chart-card">
      <h3 className="chart-card__title">{title}</h3>
      <p className="chart-card__description">{description}</p>
      <div className="chart-area">
        <ChartIcon />
        <p className="chart-area__label">Interactive chart</p>
        <p className="chart-area__placeholder">{placeholder}</p>
      </div>
    </article>
  );
}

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
    <main className="home" id="home">
      <section className="hero" aria-labelledby="page-title">
        <ShieldIcon />
        <h1 className="hero__title" id="page-title">
          Check a link before you click it
        </h1>
        <p className="hero__intro">
          Paste a suspicious link and we’ll score how likely it is to be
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

        <a className="scroll-cue" href="#model-learned">
          See what the model learned
          <ChevronDownIcon />
        </a>
      </section>

      <section
        className="model-section"
        id="model-learned"
        aria-labelledby="model-title"
      >
        <div className="model-section__inner">
          <p className="eyebrow">What our model learned</p>
          <h2 className="model-section__title" id="model-title">
            How phishing links give themselves away
          </h2>
          <p className="model-section__intro">
            These charts come from the dataset and model behind Have I Been
            Phished. Hover or tap a chart to explore it.
          </p>
          <div className="chart-grid">
            {charts.map((chart) => (
              <ChartCard
                key={chart.id}
                title={chart.title}
                description={chart.description}
                placeholder={chart.placeholder}
              />
            ))}
          </div>
        </div>
      </section>
    </main>
  );
}

export default HomePage;
