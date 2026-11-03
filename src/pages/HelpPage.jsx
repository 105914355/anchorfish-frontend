import { ChevronDownIcon, MailIcon } from "../components/Icons.jsx";
import "./InfoPages.css";

// Figma "Help" (15:254). The first question's wording is from Figma, with the
// score bands matching the Results gauge (350 / 650).
const faqs = [
  {
    question: "What does the risk score mean?",
    answer:
      "It’s a number from 0 to 1000. Up to 350 shows few phishing signs, 351–650 is worth a closer look, and over 650 shows strong signs of phishing. The results page lists which parts of the link raised the score.",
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

      <p className="info-contact">
        <MailIcon />
        Still stuck? Email
        <a href="mailto:anchorfish.studios@example.com">
          anchorfish.studios@example.com
        </a>
      </p>
    </main>
  );
}

export default HelpPage;
