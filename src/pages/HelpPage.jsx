import { LockIcon } from "../components/Icons.jsx";

const faqs = [
  {
    question: "What does the risk score mean?",
    answer:
      "It’s a number from 0 to 1000. Under 400 shows few phishing signs. Higher scores indicate more signs of phishing. The results page lists which parts of the link raised the score.",
  },
  {
    question: "Do you open or visit the link?",
    answer:
      "No. We analyse the link itself without opening or visiting the website.",
  },
  {
    question: "Why didn’t my link receive a score?",
    answer:
      "Some links may not contain enough information for a reliable result. Check that you pasted the full link and try again.",
  },
  {
    question: "Can I trust the result?",
    answer:
      "The score is an estimate, not a guarantee. Stay cautious with links, even when they receive a low risk score.",
  },
];

function HelpPage() {
  return (
    <main className="information-page help-page" id="help">
      <section className="help-content" aria-labelledby="help-title">
        <h1 id="help-title">Help and FAQ</h1>
        <div className="faq-list">
          {faqs.map((faq, index) => (
            <details className="faq-item" key={faq.question} open={index === 0}>
              <summary>{faq.question}</summary>
              <p>{faq.answer}</p>
            </details>
          ))}
        </div>
        <p className="help-security-note">
          <LockIcon />
          <span>We check links without opening them.</span>
        </p>
      </section>
    </main>
  );
}

export default HelpPage;
