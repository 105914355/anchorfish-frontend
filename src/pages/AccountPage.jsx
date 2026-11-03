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
import { mockHistory } from "../mockData.js";
import "./AccountPage.css";

// Figma "Account" (70:442): profile header and the checked links table.
function AccountPage({ user, onLogOut }) {
  const history = mockHistory; // replaced by GET /api/history during integration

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
            Member since {formatMonthYear(user.created_at)} · {history.length}{" "}
            {history.length === 1 ? "link" : "links"} checked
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

      {history.length === 0 ? (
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
            {history.map((item) => {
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
