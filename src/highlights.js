// Finds the part of the URL behind each reason, so Results can highlight it.
// The backend doesn't send positions, so each feature names either a part of
// the URL (subdomain, site name, ending, path...) or a pattern to find.
// Whole-link features (length, randomness, share of numbers) get no highlight.

// Same words as model-backend/features/sens_words.py
const SENSITIVE_WORDS =
  /security|secure|account|banking|bank|autologin|sign-in|signin|login|password|billing|authentication|authenticate|credentials|verification|verify|wallet|update|payment/i;

const featurePart = {
  path_level: "path", path_length: "path", path_entropy: "path", slash_count: "path",
  query_length: "query", num_query_components: "query", query_entropy: "query",
  subdomain_count: "subdomain", subdomain_length: "subdomain", subdomain_max_label_length: "subdomain",
  subdomain_entropy: "subdomain", subdomain_digit_ratio: "subdomain", subdomain_hyphen_count: "subdomain",
  subdomain_has_punycode: "subdomain", subdomain_has_embedded_tld: "subdomain",
  tld_count: "tld", tld_length: "tld", tld_is_commonly_abused: "tld", tld_is_common: "tld",
  root_domain_length: "root", root_domain_has_hyphen: "root", root_domain_hyphen_count: "root",
  root_domain_has_number: "root", root_domain_number_count: "root", root_domain_entropy: "root",
  root_domain_has_punycode: "root", root_domain_digit_ratio: "root", brand_edit_distance: "root",
  host_entropy: "host", host_length: "host", is_ip_host: "host", domain_has_punycode: "host",
  is_known_shortener: "host", has_non_standard_port: "port",
};

const featurePattern = {
  double_slash_path: /(?<!:|^)\/\//,
  question_mark_count: /\?/,
  ampersand_count: /&/,
  underscore_count: /_/,
  hash_count: /#/,
  percent_count: /%[0-9a-f]{2}/i,
  tilde_count: /~/,
  at_count: /@/,
  has_at_symbol: /@/,
  https_in_hostname: /(?<=[.-])https|https(?=[.-])/i,
  num_sensitive_words: SENSITIVE_WORDS,
  has_malicious_file_extension: /\.[a-z0-9]{2,4}(?=[?#]|$)/i,
};

const URL_PARTS =
  /^(?<scheme>[a-z][a-z0-9+.-]*:\/\/)?(?<user>[^@/?#]*@)?(?<host>[^/:?#]*)(?<port>:\d+)?(?<path>\/[^?#]*)?(?<query>\?[^#]*)?/i;

// { host: [start, end], subdomain: [...], ... } for one URL.
// root_domain and tld come from the backend's features (e.g. "harbourbank", "co.uk").
function partRanges(url, { root_domain: root, tld }) {
  const groups = URL_PARTS.exec(url)?.groups ?? {};
  const ranges = {};
  let position = 0;
  for (const name of ["scheme", "user", "host", "port", "path", "query"]) {
    const text = groups[name] ?? "";
    if (text) ranges[name] = [position, position + text.length];
    position += text.length;
  }
  const host = groups.host ?? "";
  const siteName = root && tld ? `${root}.${tld}` : "";
  if (ranges.host && siteName && host.toLowerCase().endsWith(siteName.toLowerCase())) {
    const [hostStart, hostEnd] = ranges.host;
    const siteStart = hostEnd - siteName.length;
    ranges.root = [siteStart, siteStart + root.length];
    ranges.tld = [hostEnd - tld.length, hostEnd];
    const subStart = host.toLowerCase().startsWith("www.") ? hostStart + 4 : hostStart;
    if (siteStart - 1 > subStart) ranges.subdomain = [subStart, siteStart - 1];
  }
  return ranges;
}

function findRange(url, feature, ranges) {
  if (featurePart[feature]) return ranges[featurePart[feature]] ?? null;
  const match = featurePattern[feature]?.exec(url);
  return match ? [match.index, match.index + match[0].length] : null;
}

// Returns where each reason's part is: [{ number, start, end }], in URL order.
// Reasons are ranked, so when two overlap the higher-ranked one keeps its spot.
function findHighlights(url, reasons, features) {
  const ranges = partRanges(url, features);
  const taken = [];
  for (const reason of reasons) {
    const range = findRange(url, reason.feature, ranges);
    if (!range) continue;
    const [start, end] = range;
    if (taken.every((other) => end <= other.start || start >= other.end)) {
      taken.push({ number: reason.number, start, end });
    }
  }
  return taken.sort((a, b) => a.start - b.start);
}

// Splits the URL into pieces for display:
// [{ text: "http://", number: null }, { text: "harb0urbank", number: 1 }, ...]
export function splitUrl(url, reasons, features) {
  const pieces = [];
  let position = 0;
  for (const { number, start, end } of findHighlights(url, reasons, features)) {
    if (start > position) {
      pieces.push({ text: url.slice(position, start), number: null });
    }
    pieces.push({ text: url.slice(start, end), number });
    position = end;
  }
  if (position < url.length) {
    pieces.push({ text: url.slice(position), number: null });
  }
  return pieces;
}
