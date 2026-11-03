import { useEffect, useState } from "react";
import BatchCheckingDialog from "../components/BatchCheckingDialog.jsx";
import { mockBatchProbability } from "../mockData.js";
import {
  ArrowIcon,
  ChevronDownIcon,
  LockIcon,
  ShieldIcon,
} from "../components/Icons.jsx";
import Button from "../components/Button.jsx";
import ChartCard from "../components/ChartCard.jsx";
import NoResultCard from "../components/NoResultCard.jsx";
import ProcessingCard from "../components/ProcessingCard.jsx";
import Snackbar from "../components/Snackbar.jsx";
import TimeoutPage from "./TimeoutPage.jsx";
import TextField from "../components/TextField.jsx";
import UploadButton from "../components/UploadButton.jsx";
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

// user: the logged-in user, or null (passed down from App).
// onBatchDone(batch): gives App the finished batch for the Batch results page.
function HomePage({ user = null, onBatchDone }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  // "idle", "checking" (processing card), "no-result" or "timeout"
  const [status, setStatus] = useState("idle");
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarAction, setSnackbarAction] = useState(null); // { label, onAction } or null
  // The batch being checked: { fileName, links, checked } or null
  const [batchJob, setBatchJob] = useState(null);
  const [isCheckingOpen, setIsCheckingOpen] = useState(false);

  // Called with the link read from a QR code (design-handoff.md section 6).
  function handleQrLink(link) {
    setUrl(link);
    setError("");
    setStatus("idle");
    setSnackbarAction(null);
    setSnackbarMessage("Link found in your QR code. Check it's the one you expected.");
  }

  function startBatch(links, fileName) {
    setBatchJob({ fileName, links, checked: 0 });
    setIsCheckingOpen(true);
  }

  // Pretend checking: one link every 90 ms. During integration this becomes
  // the real POST /api/check/batch request.
  useEffect(() => {
    if (!batchJob) return;
    const timer = setTimeout(() => {
      const checked = batchJob.checked + 1;
      if (checked < batchJob.links.length) {
        setBatchJob({ ...batchJob, checked });
        return;
      }
      // Done: hand the results to App, then show them (or tell the user).
      onBatchDone({
        fileName: batchJob.fileName,
        results: batchJob.links.map((link) => ({
          url: link,
          probability: mockBatchProbability(link),
        })),
      });
      setBatchJob(null);
      if (isCheckingOpen) {
        setIsCheckingOpen(false);
        window.location.hash = "batch";
      } else {
        setSnackbarAction({
          label: "View",
          onAction: () => {
            window.location.hash = "batch";
          },
        });
        setSnackbarMessage("Your batch results are ready.");
      }
    }, 90);
    return () => clearTimeout(timer);
  }, [batchJob, isCheckingOpen, onBatchDone]);

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedUrl = url.trim();

    if (trimmedUrl === "" || trimmedUrl.includes(" ") || !trimmedUrl.includes(".")) {
      setError("Please enter a full link, like example.com or https://example.com");
      return;
    }
    setError("");
    
    if (trimmedUrl.includes("noresult")) {
      setStatus("no-result");
    } else if (trimmedUrl.includes("timeout")) {
      setStatus("timeout");
    } else if (trimmedUrl.includes("cantload")) {
      window.location.hash = "cant-load";
    } else {
      setStatus("checking");
    }
  }

  if (status === "timeout") {
    return (
      <TimeoutPage
        onTryAgain={() => setStatus("checking")}
        onCheckDifferent={() => {
          setUrl("");
          setStatus("idle");
        }}
      />
    );
  }

  if (status === "checking") {
    return (
      <main className="home">
        <section className="hero">
          <ProcessingCard url={url.trim()} onCancel={() => setStatus("idle")} />
        </section>
      </main>
    );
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
              setError("");
              setStatus("idle");
            }}
            leading={
              <UploadButton
                isLoggedIn={user !== null}
                onQrLink={handleQrLink}
                onBatchStart={startBatch}
              />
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
        {status === "no-result" && (
          <NoResultCard
            onTryAnother={() => {
              setUrl("");
              setStatus("idle");
            }}
          />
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

      {snackbarMessage && (
        <Snackbar
          message={snackbarMessage}
          actionLabel={snackbarAction?.label}
          onAction={snackbarAction?.onAction}
          onDismiss={() => {
            setSnackbarMessage("");
            setSnackbarAction(null);
          }}
        />
      )}

      {batchJob && (
        <BatchCheckingDialog
          open={isCheckingOpen}
          checked={batchJob.checked}
          total={batchJob.links.length}
          onClose={() => setIsCheckingOpen(false)}
        />
      )}
    </main>
  );
}

export default HomePage;
