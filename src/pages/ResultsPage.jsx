import Button from "../components/Button.jsx";
import ChartCard from "../components/ChartCard.jsx";
import ContributionChart from "../components/ContributionChart.jsx";
import RiskGauge from "../components/RiskGauge.jsx";
import {
  ArrowBackIcon,
  CheckCircleIcon,
  ChevronDownIcon,
  InfoIcon,
  RefreshIcon,
  TouchIcon,
  WarningIcon,
} from "../components/Icons.jsx";
import { examplesFor, featureInfo, featureTitle, getReasons, warningMessages } from "../reasons.js";
import { splitUrl } from "../highlights.js";
import trainingCharts from "../data/trainingCharts.json";
import "./ResultsPage.css";
import { useEffect, useState } from "react";
import { api, friendlyMessage } from "../api.js";
import { formatDateTime } from "../format.js";
import { useLocation, useNavigate, useParams } from "react-router";

// How each backend risk_band looks: chip text, icon and advice.
const riskStyles = {
  low: {
    label: "Low risk",
    Icon: CheckCircleIcon,
    advice:
      "We found few phishing signs, but no check can guarantee a link is safe.",
  },
  medium: {
    label: "Medium risk",
    Icon: InfoIcon,
    advice:
      "Be careful. Only open this link if you were expecting it. Higher scores mean more phishing signs.",
  },
  high: {
    label: "High risk",
    Icon: WarningIcon,
    advice:
      "Don’t open this link or enter any details. Higher scores mean more phishing signs.",
  },
};

// Shown when nothing raised the score: the features the model relies on most
const TOP_SIGNS = trainingCharts.feature_importance.slice(0, 5).map((row) => row.feature);

// A saved check (HistoryItem) in the same shape as a CheckResult
function fromHistory(item) {
  return { ...item, model: item.model_name, warnings: item.warnings ?? [] };
}

// result: the CheckResult from POST /api/check, or a saved check
// "/results/42" loads saved check 42 from history; "/results" shows `result`
function ResultsPage({ user, result, onResult }) {
  const navigate = useNavigate();
  const { pathname, state } = useLocation();
  const { id } = useParams();
  const checkId = /^\d+$/.test(id ?? "") ? Number(id) : null;
  const goHome = () => navigate("/");
  // Opened from a list (your account, batch results): a way back to it
  const backButton = state?.backLabel && (
    <div className="results__back">
      <Button variant="text" icon={<ArrowBackIcon />} onClick={() => navigate(-1)}>
        {state.backLabel}
      </Button>
    </div>
  );
  const [openNumber, setOpenNumber] = useState(null);
  // { id, message } for the saved check that failed to load
  const [failed, setFailed] = useState({ id: null, message: "" });
  const loadError = failed.id === checkId ? failed.message : "";
  const needsLoad = checkId !== null && result?.id !== checkId;

  useEffect(() => {
    if (!needsLoad) return;
    api
      .historyItem(checkId)
      .then((item) => onResult(fromHistory(item)))
      .catch((error) => {
        console.error(`Couldn't load check ${checkId}`, error);
        setFailed({ id: checkId, message: error.status === 401 ? "Log in to see this check." : friendlyMessage(error) });
      });
  }, [needsLoad, checkId, onResult]);

  if (needsLoad) {
    return (
      <main className="results results--empty">
        {backButton}
        <h1 className="results__title">{loadError ? "Can’t show this check" : "Loading check…"}</h1>
        {loadError && <p className="results__time">{loadError}</p>}
        <div className="results__empty-actions">
          {loadError && !user && <Button onClick={() => navigate("/login", { state: { from: pathname } })}>Log in</Button>}
          <Button variant="tonal" onClick={goHome}>
            Go to home
          </Button>
        </div>
      </main>
    );
  }

  if (!result) {
    return (
      <main className="results results--empty">
        {backButton}
        <h1 className="results__title">No results yet</h1>
        <p className="results__time">Check a link on Home to see its results here.</p>
        <Button variant="tonal" onClick={goHome}>
          Go to home
        </Button>
      </main>
    );
  }

  const score = Math.round(result.probability * 1000);
  const risk = riskStyles[result.risk_band];
  const reasons = getReasons(result);
  const urlPieces = splitUrl(result.url, reasons, result.features);
  const hasHighlights = urlPieces.some((piece) => piece.number !== null);
  const usesHttp = result.url.toLowerCase().startsWith("http://");
  const numberOf = Object.fromEntries(reasons.map((reason) => [reason.feature, reason.number]));

  // Called when a highlight, a chart bar or a reason header is selected.
  function selectReason(number) {
    setOpenNumber(openNumber === number ? null : number);
  }

  // From the chart the reason may be off screen, so bring it into view
  function selectFromChart(number) {
    setOpenNumber(number);
    document.getElementById(`reason-${number}`)?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }

  return (
    <main className="results">
      {backButton}
      <header className="results__header">
        <h1 className="results__title">Results</h1>
        <p className="results__time">
          {result.created_at ? `Checked ${formatDateTime(result.created_at)}` : "Checked just now"}
        </p>
        <Button
          variant="tonal"
          icon={<RefreshIcon />}
          onClick={goHome}
        >
          Check another link
        </Button>
      </header>

      <div className="results__body">
        <div className="results__score-column">
          <section className="score-card" aria-label="Risk score">
            <RiskGauge score={score} threshold={result.threshold} />
            <p className={`verdict-chip verdict-chip--${result.risk_band}`}>
              <risk.Icon />
              {risk.label}
            </p>
            <p className="score-card__advice">{risk.advice}</p>
            <div className="score-card__scale" aria-hidden="true">
              <span>0 · Low</span>
              <span>Medium</span>
              <span>High · 1000</span>
            </div>
          </section>

          <ChartCard
            title="What raised this link’s score"
            description="How much each part of this link pushed its score up or down. Longer bars mattered more."
          >
            {result.contributions ? (
              <ContributionChart
                contributions={result.contributions}
                features={result.features}
                numberOf={numberOf}
                selectedNumber={openNumber}
                onSelect={selectFromChart}
              />
            ) : (
              <p className="contribution-chart__note">
                A breakdown isn’t available for this check. It was scored by a
                model that reads the link as plain text, or by an older model.
              </p>
            )}
          </ChartCard>
        </div>

        <div className="results__details">
          <section className="link-card" aria-labelledby="link-card-title">
            <h2 className="link-card__title" id="link-card-title">
              Link checked
            </h2>
            <p className="link-card__url">
              {urlPieces.map((piece, index) =>
                piece.number === null ? (
                  <span key={index}>{piece.text}</span>
                ) : (
                  <button
                    key={index}
                    type="button"
                    className={`url-highlight${
                      openNumber === piece.number ? " url-highlight--selected" : ""
                    }`}
                    aria-label={`${piece.text}, reason ${piece.number}`}
                    aria-pressed={openNumber === piece.number}
                    onClick={() => selectReason(piece.number)}
                  >
                    {piece.text}
                    <span className="url-highlight__badge" aria-hidden="true">
                      {piece.number}
                    </span>
                  </button>
                ),
              )}
            </p>
            {reasons.length > 0 && (
              <p className="link-card__hint">
                <TouchIcon />
                {hasHighlights
                  ? "Select a highlighted part, a bar or a reason below to learn more."
                  : "Select a bar or a reason below to learn more."}
              </p>
            )}
          </section>

          {usesHttp && (
            <p className="results__tip">
              <WarningIcon />
              <span>
                <strong>No secure connection.</strong> This link uses http, not
                https, so anything you type can be read in transit. This
                doesn’t change the score.
              </span>
            </p>
          )}

          {result.warnings.map((warning) => (
            <p className="results__note" key={warning}>
              <InfoIcon />
              {warningMessages[warning]}
            </p>
          ))}

          <section className="reasons" aria-label="Reasons for this score">
            {reasons.length === 0 && (
              <div className="reasons__empty">
                <p>
                  Nothing in this link raised its score. These are the signs our
                  model relies on most when it spots phishing:
                </p>
                <ul className="reasons__signs">
                  {TOP_SIGNS.map((feature) => (
                    <li key={feature}>
                      <strong>{featureTitle(feature)}.</strong> {featureInfo[feature]?.why}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {reasons.map((reason) => {
              const isOpen = openNumber === reason.number;
              const panelId = `reason-panel-${reason.number}`;
              return (
                <div
                  className={`reason${isOpen ? " reason--open" : ""}`}
                  key={reason.feature}
                  id={`reason-${reason.number}`}
                >
                  <button
                    type="button"
                    className="reason__header"
                    aria-expanded={isOpen}
                    aria-controls={panelId}
                    onClick={() => selectReason(reason.number)}
                  >
                    <span className="reason__number">{reason.number}</span>
                    <span className="reason__text">
                      <span className="reason__title">{reason.title}</span>
                      <span className="reason__description">
                        {reason.why}
                      </span>
                    </span>
                    <span className="reason__chevron">
                      <ChevronDownIcon />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="reason__panel" id={panelId}>
                      <p className="reason__value">
                        This link: <strong>{reason.value}</strong>. A typical
                        safe link: <strong>{reason.typical}</strong>.
                      </p>
                      <h3 className="examples__title">
                        Real phishing links like this one
                      </h3>
                      <ul className="examples">
                        {examplesFor(reason.feature, result.features[reason.feature]).map((example) => (
                          <li className="example" key={example.url}>
                            <span className="example__url">
                              {splitUrl(
                                example.url,
                                [{ feature: reason.feature, number: 1 }],
                                example,
                              ).map((piece, index) => (
                                <span
                                  key={index}
                                  className={
                                    piece.number === null ? undefined : "example__part"
                                  }
                                >
                                  {piece.text}
                                </span>
                              ))}
                            </span>
                          </li>
                        ))}
                      </ul>
                      <p className="examples__safety">
                        <InfoIcon />
                        Example phishing links from our dataset, shown as text
                        only. Don’t type them into a browser.
                      </p>
                    </div>
                  )}
                </div>
              );
            })}
          </section>
        </div>
      </div>
    </main>
  );
}

export default ResultsPage;
