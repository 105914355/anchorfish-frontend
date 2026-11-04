import { ChevronDownIcon } from "../components/Icons.jsx";
import { Link } from "react-router";
import "./InfoPages.css";

// Figma "Help" (15:254). The score answer avoids fixed numbers because the
// bands move with the active model's threshold.
const faqs = [
  {
    question: "What does the risk score mean?",
    answer:
      "It’s a number from 0 to 1000. Higher means more phishing signs. The low, medium and high bands come from our model’s cut-off: above the cut-off is high risk, above half of it is medium, and the rest is low. The cut-off can change when we update the model, so the results page gauge always shows the current bands and which parts of the link raised the score.",
  },
  {
    question: "Do you open or visit the link?",
    answer:
      "No. We analyse the link itself without opening or visiting the website.",
  },
  {
    question: "Why did I get “We couldn’t score this link”?",
    answer:
      "Our model didn’t return a result for that address. This can happen with very new or unusual links. It doesn’t mean the link is safe, so check that you pasted the full link and try again.",
  },
  {
    question: "Can a low score be wrong?",
    answer:
      "Yes. The score is an estimate, not a guarantee. Stay cautious with links, even when they receive a low risk score.",
  },
];

function HelpPage() {
  return (
    <main className="info-page" id="help">
      <h1 className="info-page__title">Help and FAQ</h1>

      {/* <details name="faq"> makes the browser keep only one item open at a
          time, with keyboard support built in. The first is open to start. */}
      <div className="faq">
        {faqs.map((faq, index) => (
          <details
            className="faq__item"
            name="faq"
            key={faq.question}
            open={index === 0}
          >
            <summary className="faq__question">
              <span className="faq__question-text">{faq.question}</span>
              <span className="faq__chevron">
                <ChevronDownIcon />
              </span>
            </summary>
            <p className="faq__answer">{faq.answer}</p>
          </details>
        ))}
      </div>

      <section className="info-card help-next-steps">
        <h2 className="info-card__title">Already clicked a dodgy link?</h2>
        <ol className="info-card__text help-next-steps__list">
          <li>Change the password for any account you entered on that site.</li>
          <li>Turn on two-step login for that account if you can.</li>
          <li>
            Report it to{" "}
            <a href="https://www.scamwatch.gov.au" target="_blank" rel="noreferrer">
              Scamwatch
            </a>{" "}
            or, if you lost money or details,{" "}
            <a href="https://www.cyber.gov.au/submit-a-report" target="_blank" rel="noreferrer">
              ReportCyber
            </a>
            .
          </li>
        </ol>
      </section>

      <Link className="button button--text button--small" to="/">
        Check a link
      </Link>
    </main>
  );
}

export default HelpPage;
