import Button from "../components/Button.jsx";
import ChartCard from "../components/ChartCard.jsx";
import RiskGauge from "../components/RiskGauge.jsx";
import {
  CheckCircleIcon,
  ChevronDownIcon,
  InfoIcon,
  RefreshIcon,
  TouchIcon,
  WarningIcon,
} from "../components/Icons.jsx";
import { mockExamples } from "../mockData.js";
import { getReasons, warningMessages } from "../reasons.js";
import { splitUrl } from "../highlights.js";
import "./ResultsPage.css";
import { useState } from "react";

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

function goHome() {
  window.location.hash = "home";
}

// result: the CheckResult from POST /api/check
function ResultsPage({ result }) {
  const [openNumber, setOpenNumber] = useState(null);

  if (!result) {
    return (
      <main className="results results--empty">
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
  const reasons = getReasons(result.features);
  const urlPieces = splitUrl(result.url, reasons);
  const usesHttp = result.url.toLowerCase().startsWith("http://");

  // Called when a highlight or a reason header is selected.
  function selectReason(number) {
    setOpenNumber(openNumber === number ? null : number);
  }

  return (
    <main className="results">
      <header className="results__header">
        <h1 className="results__title">Results</h1>
        <p className="results__time">Checked just now</p>
        <Button
          variant="tonal"
          icon={<RefreshIcon />}
          onClick={() => {
            window.location.hash = "home";
          }}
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
            description="The flagged features in this link and how much each one counts."
            placeholder="Placeholder: Flagged features chart for this link"
          />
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
            <p className="link-card__hint">
              <TouchIcon />
              Select a highlighted part or a reason below to learn more.
            </p>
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
              <p className="reasons__empty">
                We didn’t find any common phishing signs in this link.
              </p>
            )}
            {reasons.map((reason) => {
              const isOpen = openNumber === reason.number;
              const panelId = `reason-panel-${reason.number}`;
              return (
                <div
                  className={`reason${isOpen ? " reason--open" : ""}`}
                  key={reason.feature}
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
                        {reason.description}
                      </span>
                    </span>
                    <span className="reason__chevron">
                      <ChevronDownIcon />
                    </span>
                  </button>
                  {isOpen && (
                    <div className="reason__panel" id={panelId}>
                      <h3 className="examples__title">
                        Other phishing links with {reason.examplesTitle}
                      </h3>
                      <ul className="examples">
                        {(mockExamples[reason.feature] ?? []).map((example) => (
                          <li className="example" key={example.url}>
                            <span className="example__url">
                              {splitUrl(example.url, [
                                { feature: reason.feature, number: 1 },
                              ]).map((piece, index) => (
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
                            <span className="example__note">{example.note}</span>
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
