import { useEffect, useRef, useState } from "react";
import { api, friendlyMessage } from "../api.js";
import BatchCheckingDialog from "../components/BatchCheckingDialog.jsx";
import {
  ArrowIcon,
  ChevronDownIcon,
  LockIcon,
  ShieldIcon,
} from "../components/Icons.jsx";
import Button from "../components/Button.jsx";
import ChartCard from "../components/ChartCard.jsx";
import ClassBalanceChart from "../components/charts/ClassBalanceChart.jsx";
import ClusterChart from "../components/charts/ClusterChart.jsx";
import FeatureImportanceChart from "../components/charts/FeatureImportanceChart.jsx";
import UrlLengthChart from "../components/charts/UrlLengthChart.jsx";
import "../components/charts/charts.css";
import NoResultCard from "../components/NoResultCard.jsx";
import ProcessingCard from "../components/ProcessingCard.jsx";
import Snackbar from "../components/Snackbar.jsx";
import TimeoutPage from "./TimeoutPage.jsx";
import TextField from "../components/TextField.jsx";
import UploadButton from "../components/UploadButton.jsx";
import "./HomePage.css";

// The four chart cards in the data section, in page order.
const charts = [
  {
    id: "class-balance",
    title: "What's in our dataset",
    description: "786,062 real links. The model only learned from the phishing and legitimate ones.",
    Chart: ClassBalanceChart,
  },
  {
    id: "url-length",
    title: "Could you catch phishing by length alone?",
    description: "Drag the line to flag long links. Bars show the share of each group at each length.",
    Chart: UrlLengthChart,
  },
  {
    id: "feature-importance",
    title: "What the model looks at most",
    description: "Pick a feature to see how phishing and legitimate links differ on it.",
    Chart: FeatureImportanceChart,
    wide: true,
  },
  {
    id: "clusters",
    title: "Links sort themselves into groups",
    description: "1,500 links from our data, one dot each. Switch views, pick a group, or grab a dot.",
    Chart: ClusterChart,
    wide: true,
  },
];

// progress; batch per chunk
const BATCH_CHUNK_SIZE = 10;

function goTo(page) {
  window.location.hash = page;
}

// user: the logged-in user, or null (passed down from App).
// onResult(result): gives App the CheckResult for the Results page
// onBatchDone(batch): gives App the finished batch for the Batch results page.
function HomePage({ user = null, onResult, onBatchDone }) {
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  // "idle", "checking" (processing card), "no-result" or "timeout"
  const [status, setStatus] = useState("idle");
  const [snackbarMessage, setSnackbarMessage] = useState("");
  const [snackbarAction, setSnackbarAction] = useState(null); // { label, onAction } or null
  // The batch being checked: { fileName, links, checked } or null
  const [batchJob, setBatchJob] = useState(null);
  const [isCheckingOpen, setIsCheckingOpen] = useState(false);

  const isCheckingOpenRef = useRef(false);
  const checkControllerRef = useRef(null);

  useEffect(() => () => checkControllerRef.current?.abort(), []);

  function setCheckingOpen(open) {
    isCheckingOpenRef.current = open;
    setIsCheckingOpen(open);
  }

  function showSnackbar(message, action = null) {
    setSnackbarAction(action);
    setSnackbarMessage(message);
  }

  // Called with the link read from a QR code (design-handoff.md section 6).
  function handleQrLink(link) {
    setUrl(link);
    setError("");
    setStatus("idle");
    showSnackbar("Link found in your QR code. Check it's the one you expected.");
  }

  // Checks the links in chunks\
  async function startBatch(links, fileName) {
    setBatchJob({ fileName, links, checked: 0 });
    setCheckingOpen(true);

    let results = [];
    try {
      for (let start = 0; start < links.length; start += BATCH_CHUNK_SIZE) {
        const chunk = links.slice(start, start + BATCH_CHUNK_SIZE);
        const chunkResults = await api.checkBatch(chunk);
        results = [...results, ...chunkResults];
        const checked = results.length;
        setBatchJob((job) => (job ? { ...job, checked } : job));
      }
    } catch (error) {
      console.error("Batch check failed", error);
      setBatchJob(null);
      setCheckingOpen(false);
      showSnackbar(`We couldn't check your links. ${friendlyMessage(error)}`);
      return;
    }

    onBatchDone({ fileName, results });
    setBatchJob(null);
    if (isCheckingOpenRef.current) {
      setCheckingOpen(false);
      goTo("batch");
    } else {
      showSnackbar("Your batch results are ready.", { label: "View", onAction: () => goTo("batch") });
    }
  }

  async function runCheck(link) {
    checkControllerRef.current?.abort();
    const controller = new AbortController();
    checkControllerRef.current = controller;
    setStatus("checking");

    try {
      const result = await api.check(link, { signal: controller.signal });
      onResult(result);
      goTo("results");
    } catch (error) {
      if (error.kind === "aborted") return; // cancelled on purpose
      console.error("Check failed", error);
      if (error.kind === "timeout") {
        setStatus("timeout");
      } else if (error.kind === "network" || error.status >= 500) {
        goTo("cant-load");
      } else if (error.status === 422) {
        setStatus("no-result"); // the backend couldn't score this link
      } else {
        setStatus("idle");
        setError(friendlyMessage(error));
      }
    } finally {
      if (checkControllerRef.current === controller) checkControllerRef.current = null;
    }
  }

  function cancelCheck() {
    checkControllerRef.current?.abort();
    setStatus("idle");
  }

  function handleSubmit(event) {
    event.preventDefault();
    const trimmedUrl = url.trim();

    if (trimmedUrl === "" || trimmedUrl.includes(" ") || !trimmedUrl.includes(".")) {
      setError("Please enter a full link, like example.com or https://example.com");
      return;
    }
    setError("");
    runCheck(trimmedUrl);
  }

  if (status === "timeout") {
    return (
      <TimeoutPage
        onTryAgain={() => runCheck(url.trim())}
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
          <ProcessingCard url={url.trim()} onCancel={cancelCheck} />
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
            {charts.map(({ id, title, description, Chart, wide }) => (
              <ChartCard key={id} title={title} description={description} wide={wide}>
                <Chart />
              </ChartCard>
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
          onClose={() => setCheckingOpen(false)}
        />
      )}
    </main>
  );
}

export default HomePage;
