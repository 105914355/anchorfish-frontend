import { Suspense, lazy, useEffect, useRef, useState } from "react";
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
import "../components/charts/charts.css";
import NoResultCard from "../components/NoResultCard.jsx";
import ProcessingCard from "../components/ProcessingCard.jsx";
import TimeoutPage from "./TimeoutPage.jsx";
import TextField from "../components/TextField.jsx";
import UploadButton from "../components/UploadButton.jsx";
import { useNavigate } from "react-router";
import "./HomePage.css";

// The charts sit below the fold, so they (with d3 and the chart data) load after the check box is on screen
const ClassBalanceChart = lazy(() => import("../components/charts/ClassBalanceChart.jsx"));
const ClusterChart = lazy(() => import("../components/charts/ClusterChart.jsx"));
const FeatureImportanceChart = lazy(() => import("../components/charts/FeatureImportanceChart.jsx"));
const ThresholdChart = lazy(() => import("../components/charts/ThresholdChart.jsx"));

// The four chart cards in the data section, in page order.
const charts = [
  {
    id: "class-balance",
    title: "What's in our dataset",
    description: "786,062 real links. The model only learned from the phishing and legitimate ones.",
    Chart: ClassBalanceChart,
  },
  {
    id: "threshold",
    title: "Where should the line be?",
    description: "The model gives every link a score. Drag the line to choose how high a score gets flagged as phishing.",
    Chart: ThresholdChart,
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

// user: the logged-in user, or null (passed down from App).
// onResult(result): gives App the CheckResult for the Results page
// onBatchDone(batch): gives App the finished batch for the Batch results page.
// onSnackbar(message, action): shows App's snackbar, which outlives this page.
function HomePage({ user = null, onResult, onBatchDone, onSnackbar }) {
  const navigate = useNavigate(); // keeps working after Home unmounts, so a finished batch can still go to /batch
  const [url, setUrl] = useState("");
  const [error, setError] = useState("");
  // "idle", "checking" (processing card), "no-result" or "timeout"
  const [status, setStatus] = useState("idle");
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

  // Called with the link read from a QR code (design-handoff.md section 6).
  function handleQrLink(link) {
    setUrl(link);
    setError("");
    setStatus("idle");
    onSnackbar("Link found in your QR code. Check it's the one you expected.");
  }

  // Checks the links in chunks. If a chunk fails, the links already checked
  // are still shown, with a note about the rest.
  // This keeps running if the user leaves Home; App's snackbar tells them when it's done.
  async function startBatch(links, fileName) {
    setBatchJob({ fileName, links, checked: 0 });
    setCheckingOpen(true);

    let results = [];
    let failure = "";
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
      failure = friendlyMessage(error);
    }

    const wasWatching = isCheckingOpenRef.current;
    setBatchJob(null);
    setCheckingOpen(false);
    if (results.length === 0) {
      onSnackbar(`We couldn't check your links. ${failure}`);
      return;
    }

    const unchecked = links.length - results.length;
    onBatchDone({ fileName, results, unchecked, failure, checkedAt: new Date().toISOString() });
    if (wasWatching) {
      navigate("/batch");
    } else {
      const message = unchecked > 0 ? `Some of your links couldn't be checked.` : "Your batch results are ready.";
      onSnackbar(message, { label: "View", onAction: () => navigate("/batch") });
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
      navigate(result.id ? `/results/${result.id}` : "/results"); // saved checks get a link that survives a reload
    } catch (error) {
      if (error.kind === "aborted") return; // cancelled on purpose
      console.error("Check failed", error);
      if (error.kind === "timeout") {
        setStatus("timeout");
      } else if (error.kind === "network" || error.status >= 500) {
        navigate("/cant-load");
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
                <Suspense fallback={null}>
                  <Chart />
                </Suspense>
              </ChartCard>
            ))}
          </div>
        </div>
      </section>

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
