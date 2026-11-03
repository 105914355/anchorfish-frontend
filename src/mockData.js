// Fake backend responses, shaped exactly like model-backend's openapi.json
// (CheckResult). Used until the real API is connected during integration.
// Example URLs and brands are fictional ("harbourbank").

export const mockResult = {
  url: "http://harb0urbank-secure.login-verify.co/account/update",
  model: "final_hgb",
  probability: 0.75,
  threshold: 0.35,
  label: "phishing",
  risk_band: "high",
  outside_training_domain: false,
  // Try ["unknown_suffix"] or ["longer_than_training_urls"] to see the note.
  warnings: [],
  features: {
    is_ip_host: false,
    has_at_symbol: false,
    https_in_hostname: false,
    tld_is_commonly_abused: false,
    is_known_shortener: false,
    domain_has_punycode: false,
    has_malicious_file_extension: false,
    num_sensitive_words: 3,
    root_domain_has_number: true,
    subdomain_count: 0,
    root_domain_hyphen_count: 1,
    url_length: 55,
    entropy: 4.21,
  },
};

// Placeholder example phishing links for each reason, keyed by feature.
// During integration these come from the backend's database instead.
// All fictional; shown as plain text only, never as links.
export const mockExamples = {
  is_ip_host: [
    { url: "http://203.0.113.24/harbourbank/login", note: "IP address, no name" },
    { url: "http://198.51.100.7/account/verify", note: "IP address, no name" },
    { url: "https://192.0.2.15/secure/update", note: "IP address, no name" },
  ],
  has_at_symbol: [
    { url: "https://harbourbank.com@login-check.top/", note: "real site after the @" },
    { url: "http://secure@harbour-verify.net/account", note: "real site after the @" },
    { url: "https://account@203.0.113.9/update", note: "real site after the @" },
  ],
  https_in_hostname: [
    { url: "http://https-harbourbank.com/login", note: "https as part of the name" },
    { url: "http://harbourbank-https.net/verify", note: "https as part of the name" },
    { url: "http://secure.https-login.top/account", note: "https as part of the name" },
  ],
  domain_has_punycode: [
    { url: "https://xn--hrbourbank-9me.com/login", note: "Cyrillic а in place of a" },
    { url: "https://xn--harbourbnk-ijf.net/account", note: "Greek α in place of a" },
    { url: "https://xn--hrbor-bank-f3b.co/verify", note: "accented letters" },
  ],
  root_domain_has_number: [
    { url: "https://harb0urbank.com/login", note: "zero in place of o" },
    { url: "https://harbourbank1.net/verify", note: "extra number added" },
    { url: "https://harbour8ank.co/account", note: "8 in place of b" },
  ],
  num_sensitive_words: [
    { url: "https://harbour-secure-login.com/", note: "secure, login" },
    { url: "https://verify-harbourbank.net/account", note: "verify, account" },
    { url: "https://harbourbank.co/update/confirm", note: "update, confirm" },
  ],
  tld_is_commonly_abused: [
    { url: "https://harbourbank-login.top/", note: ".top ending" },
    { url: "https://harbour-support.xyz/verify", note: ".xyz ending" },
    { url: "https://harbourbank.click/account", note: ".click ending" },
  ],
  is_known_shortener: [
    { url: "https://bit.ly/3hBk9Qz", note: "destination hidden" },
    { url: "https://tinyurl.com/harbour-verify", note: "destination hidden" },
    { url: "https://t.co/x7Lm2Pq", note: "destination hidden" },
  ],
  has_malicious_file_extension: [
    { url: "https://harbourbank-docs.com/statement.exe", note: ".exe program" },
    { url: "http://harbour-update.net/app/install.apk", note: ".apk app" },
    { url: "https://harbourbank.top/invoice.scr", note: ".scr program" },
  ],
};

// A fake logged-in user, shaped like the backend's /api/me response (UserInfo).
export const mockUser = {
  id: 1,
  username: "sienna_v",
  role: "user",
  created_at: "2026-08-14T10:00:00Z",
};
