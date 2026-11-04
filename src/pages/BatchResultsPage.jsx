import { useState } from "react";
import Button from "../components/Button.jsx";
import ChartCard from "../components/ChartCard.jsx";
import BatchScoreChart from "../components/charts/BatchScoreChart.jsx";
import BatchSignsChart from "../components/charts/BatchSignsChart.jsx";
import "../components/charts/charts.css";
import {
  CheckCircleIcon,
  ChevronRightIcon,
  CloseIcon,
  InfoIcon,
  RefreshIcon,
  WarningIcon,
} from "../components/Icons.jsx";
import RiskChip from "../components/RiskChip.jsx";
import SortableTh from "../components/SortableTh.jsx";
import { formatDateTime, toScore } from "../format.js";
import { featureTitle, hasSign } from "../reasons.js";
import { nextSort, sortRows } from "../sorting.js";
import { Link, useNavigate } from "react-router";
import "./AccountPage.css"; // reuses the .history table styles
import "./BatchResultsPage.css";

const ROWS_BEFORE_SHOW_ALL = 6;

// The filter chips (Figma 87:1068). "all" shows everything.
const filters = [
  { id: "all", Icon: CheckCircleIcon },
  { id: "high", label: "high risk", Icon: WarningIcon },
  { id: "medium", label: "medium risk", Icon: InfoIcon },
  { id: "low", label: "low risk", Icon: CheckCircleIcon },
];

// batch: { fileName, results, unchecked, failure, checkedAt } from App, or null.
// Saved rows (logged in) open their saved check, which has the full breakdown.
function BatchResultsPage({ batch, onResult }) {
  const navigate = useNavigate();
  const goHome = () => navigate("/");
  const [activeFilter, setActiveFilter] = useState("all");
  const [activeSign, setActiveSign] = useState(null);
  const [showAll, setShowAll] = useState(false);
  const [sort, setSort] = useState({ key: "score", dir: "desc" });

  if (!batch) {
    return (
      <main className="batch-results batch-results--empty">
        <h1 className="batch-results__title">No batch results yet</h1>
        <p className="batch-results__meta">
          Upload a list of links from the + button on Home to check them all at once.
        </p>
        <Button variant="tonal" onClick={goHome}>
          Go to home
        </Button>
      </main>
    );
  }

  // Every result with its score and band, riskiest first.
  const rows = batch.results
    .map((result) => {
      return { ...result, score: toScore(result.probability), band: result.risk_band };
    })
    .sort((a, b) => b.score - a.score);

  const counts = {
    all: rows.length,
    high: rows.filter((row) => row.band === "high").length,
    medium: rows.filter((row) => row.band === "medium").length,
    low: rows.filter((row) => row.band === "low").length,
  };

  const matches = (row) =>
    (activeFilter === "all" || row.band === activeFilter) && (!activeSign || hasSign(row, activeSign));
  const filteredRows = rows.filter(matches);

  function chooseBand(band) {
    setActiveFilter(band);
    setShowAll(false);
  }

  function chooseSign(feature) {
    setActiveSign(feature);
    setShowAll(false);
  }

  // Same place the table row links go
  function openRow(row) {
    if (!row.id) onResult(row);
    navigate(row.id ? `/results/${row.id}` : "/results", { state: { backLabel: "Back to batch results" } });
  }

  function sortBy(key) {
    setSort(nextSort(sort, key));
    setShowAll(false);
  }

  // Sorted before cutting to the first few, so "first" follows the chosen sort
  const sortedRows = sortRows(filteredRows, sort);
  const visibleRows = showAll ? sortedRows : sortedRows.slice(0, ROWS_BEFORE_SHOW_ALL);

  return (
    <main className="batch-results">
      <header className="batch-results__header">
        <div className="batch-results__heading">
          <h1 className="batch-results__title">Batch results</h1>
          <p className="batch-results__meta">
            {batch.fileName} · {rows.length} {rows.length === 1 ? "link" : "links"} · Checked{" "}
            {formatDateTime(batch.checkedAt)}
          </p>
        </div>
        <Button variant="tonal" icon={<RefreshIcon />} onClick={goHome}>
          Check another list
        </Button>
      </header>

      {batch.unchecked > 0 && (
        <p className="results__note" role="status">
          <WarningIcon />
          {batch.unchecked} {batch.unchecked === 1 ? "link wasn’t" : "links weren’t"} checked. {batch.failure}
        </p>
      )}

      {rows.length > 0 && (
        <div className="batch-charts">
          <ChartCard title="How risky is this list?" description="Every link at its score out of 1000. The dashed line is where a link gets flagged as phishing.">
            <BatchScoreChart
              rows={rows}
              threshold={rows[0].threshold}
              activeBand={activeFilter}
              onBand={chooseBand}
              matches={matches}
              onOpen={openRow}
            />
          </ChartCard>
          <ChartCard title="Which warning signs keep coming up?" description="How many links show each classic phishing sign, coloured by how risky those links scored.">
            <BatchSignsChart rows={rows} activeSign={activeSign} onSign={chooseSign} />
          </ChartCard>
        </div>
      )}

      <div className="batch-filters" role="group" aria-label="Filter by risk">
        {filters.map(({ id, label, Icon }) => {
          const isSelected = activeFilter === id;
          const text = id === "all" ? `All · ${counts.all}` : `${counts[id]} ${label}`;
          return (
            <button
              key={id}
              type="button"
              className={`batch-filter batch-filter--${id}${isSelected ? " batch-filter--selected" : ""}`}
              aria-pressed={isSelected}
              onClick={() => chooseBand(id)}
            >
              <Icon />
              {text}
            </button>
          );
        })}
        {activeSign && (
          <button type="button" className="batch-filter batch-filter--all batch-filter--selected" onClick={() => chooseSign(null)}>
            <CloseIcon />
            Only: {featureTitle(activeSign, 1)}
            <span className="visually-hidden">, select to clear</span>
          </button>
        )}
      </div>

      <table className="history" aria-label="Batch results">
        <thead>
          <tr>
            <SortableTh column="url" label="Link" sort={sort} onSort={sortBy} />
            <SortableTh column="band" label="Result" sort={sort} onSort={sortBy} className="history__result" />
            <SortableTh column="score" label="Score" sort={sort} onSort={sortBy} className="history__score" />
            <th scope="col" className="history__chevron">
              <span className="visually-hidden">Open</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {visibleRows.map((row) => (
            <tr key={row.url}>
              <td className="history__link">
                <Link
                  className="history__open"
                  to={row.id ? `/results/${row.id}` : "/results"}
                  state={{ backLabel: "Back to batch results" }}
                  onClick={row.id ? undefined : () => onResult(row)}
                >
                  {row.url}
                </Link>
              </td>
              <td className="history__result">
                <RiskChip band={row.band} />
              </td>
              <td className="history__score">{row.score}</td>
              <td className="history__chevron">
                <ChevronRightIcon />
              </td>
            </tr>
          ))}
          {visibleRows.length === 0 && (
            <tr>
              <td colSpan={4} className="batch-results__none">
                No links in this group.
              </td>
            </tr>
          )}
        </tbody>
      </table>

      <div className="batch-results__footer">
        <p>
          Showing {visibleRows.length} of {filteredRows.length} · Select a column to sort ·
          Select a row to see its full results
        </p>
        {!showAll && filteredRows.length > ROWS_BEFORE_SHOW_ALL && (
          <Button variant="text" onClick={() => setShowAll(true)}>
            Show all {filteredRows.length}
          </Button>
        )}
      </div>
    </main>
  );
}

export default BatchResultsPage;
