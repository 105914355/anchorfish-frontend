import { useEffect, useState } from "react";
import { api, friendlyMessage } from "../api.js";
import Avatar from "../components/Avatar.jsx";
import Button from "../components/Button.jsx";
import { ChevronRightIcon } from "../components/Icons.jsx";
import RiskChip from "../components/RiskChip.jsx";
import {
  formatDateTime,
  formatMonthYear,
  riskBandFromScore,
  toScore,
} from "../format.js";
import "./AccountPage.css";

// Figma "Account" (70:442): profile header and the checked links table.
function AccountPage({ user, onLogOut }) {
  // { status: "loading" | "ready" | "error", items, error }
  const [history, setHistory] = useState({ status: "loading", items: [], error: "" });
  const [reloadCount, setReloadCount] = useState(0);
  const userId = user?.id;

  useEffect(() => {
    if (userId === undefined) return undefined;
    const controller = new AbortController();
    api
      .history({ signal: controller.signal })
      .then((items) => setHistory({ status: "ready", items, error: "" }))
      .catch((error) => {
        if (error.kind === "aborted") return;
        console.error("Couldn't load history", error);
        setHistory({ status: "error", items: [], error: friendlyMessage(error) });
      });
    return () => controller.abort();
  }, [userId, reloadCount]);

  function retryHistory() {
    setHistory({ status: "loading", items: [], error: "" });
    setReloadCount(reloadCount + 1);
  }

  // Visiting #account while logged out
  if (!user) {
    return (
      <main className="account account--signed-out">
        <h1 className="account__name">Log in to see your account</h1>
        <p className="account__meta">
          Your checked links are saved when you’re logged in.
        </p>
        <a className="button button--filled button--small" href="#login">
          Log in
        </a>
      </main>
    );
  }

  function logOut() {
    onLogOut();
    window.location.hash = "home";
  }

  return (
    <main className="account">
      <header className="account__profile">
        <Avatar size={72} />
        <div className="account__who">
          <h1 className="account__name">{user.username}</h1>
          <p className="account__meta">
            Member since {formatMonthYear(user.created_at)}
            {history.status === "ready" &&
              ` · ${history.items.length} ${history.items.length === 1 ? "link" : "links"} checked`}
          </p>
        </div>
        <Button variant="text" onClick={logOut}>
          Log out
        </Button>
      </header>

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
              <th scope="col">Link</th>
              <th scope="col" className="history__result">Result</th>
              <th scope="col" className="history__score">Score</th>
              <th scope="col" className="history__date">Checked</th>
              <th scope="col" className="history__chevron">
                <span className="visually-hidden">Open</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {history.items.map((item) => {
              const score = toScore(item.probability);
              return (
                <tr key={item.id}>
                  <td className="history__link">
                    {/* The link covers the whole row (see .history__open) */}
                    <a className="history__open" href="#results">
                      {item.url}
                    </a>
                  </td>
                  <td className="history__result">
                    <RiskChip band={riskBandFromScore(score)} />
                  </td>
                  <td className="history__score">{score}</td>
                  <td className="history__date">
                    <time dateTime={item.created_at}>
                      {formatDateTime(item.created_at)}
                    </time>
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
