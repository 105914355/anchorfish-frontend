import { useEffect, useState } from "react";
import { api, friendlyMessage } from "../api.js";
import Avatar from "../components/Avatar.jsx";
import Button from "../components/Button.jsx";
import IconButton from "../components/IconButton.jsx";
import { ChevronRightIcon, DeleteIcon } from "../components/Icons.jsx";
import ModelPicker from "../components/ModelPicker.jsx";
import RiskChip from "../components/RiskChip.jsx";
import SortableTh from "../components/SortableTh.jsx";
import {
  formatDateTime,
  formatMonthYear,
  toScore,
} from "../format.js";
import { nextSort, sortRows } from "../sorting.js";
import { Link, useNavigate } from "react-router";
import "./AccountPage.css";

// Figma "Account" (70:442): profile header and the checked links table.
// The history request asks for this many; at the cap there may be more.
const HISTORY_LIMIT = 100;

function AccountPage({ user, onLogOut, onSnackbar }) {
  const navigate = useNavigate();
  // { status: "loading" | "ready" | "error", items, error }
  const [history, setHistory] = useState({ status: "loading", items: [], error: "" });
  const [reloadCount, setReloadCount] = useState(0);
  const [sort, setSort] = useState({ key: "date", dir: "desc" });
  const sortBy = (key) => setSort(nextSort(sort, key));
  const userId = user?.id;

  useEffect(() => {
    if (userId === undefined) return undefined;
    const controller = new AbortController();
    api
      .history({ limit: HISTORY_LIMIT, signal: controller.signal })
      .then((items) => setHistory({ status: "ready", items, error: "" }))
      .catch((error) => {
        if (error.kind === "aborted") return;
        console.error("Couldn't load history", error);
        setHistory({ status: "error", items: [], error: friendlyMessage(error) });
      });
    return () => controller.abort();
  }, [userId, reloadCount]);

  async function deleteCheck(item) {
    try {
      await api.deleteHistoryItem(item.id);
      setHistory((current) => ({ ...current, items: current.items.filter((other) => other.id !== item.id) }));
      onSnackbar("Check deleted.");
    } catch (error) {
      console.error(`Couldn't delete check ${item.id}`, error);
      onSnackbar(`We couldn’t delete that check. ${friendlyMessage(error)}`);
    }
  }

  function retryHistory() {
    setHistory({ status: "loading", items: [], error: "" });
    setReloadCount(reloadCount + 1);
  }

  // Visiting /account while logged out
  if (!user) {
    return (
      <main className="account account--signed-out">
        <h1 className="account__name">Log in to see your account</h1>
        <p className="account__meta">
          Your checked links are saved when you’re logged in.
        </p>
        <Link className="button button--filled button--small" to="/login" state={{ from: "/account" }}>
          Log in
        </Link>
      </main>
    );
  }

  function logOut() {
    onLogOut();
    navigate("/");
  }

  return (
    <main className="account">
      <header className="account__profile">
        <Avatar name={user.username} size={72} />
        <div className="account__who">
          <h1 className="account__name">{user.username}</h1>
          <p className="account__meta">
            Member since {formatMonthYear(user.created_at)}
            {history.status === "ready" &&
              ` · ${history.items.length >= HISTORY_LIMIT ? `${HISTORY_LIMIT}+` : history.items.length} ${history.items.length === 1 ? "link" : "links"} checked`}
          </p>
        </div>
        <Button variant="text" onClick={logOut}>
          Log out
        </Button>
      </header>

      {user.role === "admin" && (
        <section className="account__admin">
          <h2 className="account__section-title" id="model-title">
            Model
          </h2>
          <p className="account__section-text">
            The model that checks every link, for all users.
          </p>
          <ModelPicker onSnackbar={onSnackbar} />
        </section>
      )}

      <h2 className="account__section-title" id="history-title">
        Checked links
      </h2>
      <p className="account__section-text">
        Your most recent checks. Select one to see its results again.
      </p>

      {history.status === "loading" ? (
        <p className="history-empty" role="status">
          Loading your checked links...
        </p>
      ) : history.status === "error" ? (
        <div className="history-empty" role="alert">
          <p>We couldn’t load your checked links. {history.error}</p>
          <Button variant="tonal" onClick={retryHistory}>
            Try again
          </Button>
        </div>
      ) : history.items.length === 0 ? (
        <p className="history-empty">
          You haven’t checked any links yet. Links you check while logged in
          will appear here.
        </p>
      ) : (
        <table className="history" aria-labelledby="history-title">
          <thead>
            <tr>
              <SortableTh column="url" label="Link" sort={sort} onSort={sortBy} />
              <SortableTh column="band" label="Result" sort={sort} onSort={sortBy} className="history__result" />
              <SortableTh column="score" label="Score" sort={sort} onSort={sortBy} className="history__score" />
              <SortableTh column="date" label="Checked" sort={sort} onSort={sortBy} className="history__date" />
              <th scope="col" className="history__chevron">
                <span className="visually-hidden">Delete</span>
              </th>
              <th scope="col" className="history__chevron">
                <span className="visually-hidden">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sortRows(history.items, sort).map((item) => {
              const score = toScore(item.probability);
              return (
                <tr key={item.id}>
                  <td className="history__link">
                    {/* The link covers the whole row (see .history__open) */}
                    <Link
                      className="history__open"
                      to={`/results/${item.id}`}
                      state={{ backLabel: "Back to your account" }}
                    >
                      {item.url}
                    </Link>
                  </td>
                  <td className="history__result">
                    <RiskChip band={item.risk_band} />
                  </td>
                  <td className="history__score">{score}</td>
                  <td className="history__date">
                    <time dateTime={item.created_at}>
                      {formatDateTime(item.created_at)}
                    </time>
                  </td>
                  <td className="history__chevron history__delete">
                    <IconButton label={`Delete the check of ${item.url}`} onClick={() => deleteCheck(item)}>
                      <DeleteIcon />
                    </IconButton>
                  </td>
                  <td className="history__chevron">
                    <ChevronRightIcon />
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      )}
    </main>
  );
}

export default AccountPage;
