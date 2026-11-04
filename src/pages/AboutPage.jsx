import { ExploreIcon, GroupsIcon, SpeedIcon } from "../components/Icons.jsx";
import { Link } from "react-router";
import "./InfoPages.css";

// Figma "About" (15:205).
const cards = [
  {
    title: "What it checks",
    text: "The structure of the URL: domain, spelling tricks, length, symbols and encryption.",
    Icon: ExploreIcon,
  },
  {
    title: "How the score works",
    text: "A score from 0 to 1000. Higher means more phishing signs. We show which parts of the link raised it.",
    Icon: SpeedIcon,
  },
  {
    title: "Who made it",
    text: "Built by Anchorfish Studios as a student project. It’s a guide, not a guarantee.",
    Icon: GroupsIcon,
  },
];

function AboutPage() {
  return (
    <main className="info-page" id="about">
      <h1 className="info-page__title">About Have I Been Phished</h1>
      <p className="info-page__intro">
        Paste a link you’re unsure about and we’ll score how likely it is to be
        a phishing site, using a machine-learning model trained on known
        phishing and safe URLs. We look at the link itself and never open it.
      </p>

      <div className="info-cards">
        {cards.map(({ title, text, Icon }) => (
          <section className="info-card" key={title}>
            <Icon />
            <h2 className="info-card__title">{title}</h2>
            <p className="info-card__text">{text}</p>
          </section>
        ))}
      </div>

      {/* A text button that goes to the FAQ answer about scores */}
      <Link className="button button--text button--small" to="/help">
        Read how scoring works
      </Link>
    </main>
  );
}

export default AboutPage;
