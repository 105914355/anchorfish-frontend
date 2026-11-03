// Turns the backend's raw `features` into plain-English reasons for Results.
// Each rule names one feature from model-backend. A feature counts as
// "flagged" when its value is true or a number above 0.

export const reasonRules = [
  {
    feature: "is_ip_host",
    title: "Number instead of a name",
    description:
      "The link goes to a raw IP address. Real companies almost always use a name.",
    examplesTitle: "number addresses",
  },
  {
    feature: "has_at_symbol",
    title: "Hidden destination",
    description:
      "The link contains an @, which can hide where it really goes.",
    examplesTitle: "hidden destinations",
  },
  {
    feature: "https_in_hostname",
    title: "Fake “https” in the name",
    description:
      "“https” appears inside the site name to make it look secure.",
    examplesTitle: "fake “https” in the name",
  },
  {
    feature: "domain_has_punycode",
    title: "Disguised letters",
    description:
      "The name uses letters from other alphabets that look like normal ones.",
    examplesTitle: "disguised letters",
  },
  {
    feature: "root_domain_has_number",
    title: "Numbers in the name",
    description:
      "The site name contains numbers, a common way to imitate a real brand.",
    examplesTitle: "numbers in the name",
  },
  {
    feature: "num_sensitive_words",
    title: "Bait words",
    description:
      "The link uses words like “login”, “secure” or “verify” to seem official.",
    examplesTitle: "bait words",
  },
  {
    feature: "tld_is_commonly_abused",
    title: "Risky ending",
    description:
      "The link ends in a domain ending that is often used for phishing.",
    examplesTitle: "risky endings",
  },
  {
    feature: "is_known_shortener",
    title: "Shortened link",
    description:
      "A link shortener hides the real address until you open it.",
    examplesTitle: "shortened links",
  },
  {
    feature: "has_malicious_file_extension",
    title: "Downloads a file",
    description:
      "The link points straight to a file type often used to spread malware.",
    examplesTitle: "file downloads",
  },
];

// Messages for the backend's `warnings`, shown as a note on Results.
export const warningMessages = {
  unknown_suffix:
    "This link uses an ending we don't recognise, so this score is less reliable.",
  longer_than_training_urls:
    "This link is longer than the links our model learned from, so this score is less reliable.",
};

// Returns the rules flagged by `features`, each with a number (1, 2, 3...).
// Example result: [{ number: 1, feature: "num_sensitive_words", title: ..., ... }]
export function getReasons(features) {
  return reasonRules
    .filter((rule) => {
      const value = features[rule.feature];
      return value === true || (typeof value === "number" && value > 0);
    })
    .map((rule, index) => ({
      ...rule,
      number: index + 1,
    }));
}
