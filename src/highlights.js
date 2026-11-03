// Finds the part of the URL behind each reason, so Results can highlight it
// like Figma. The backend doesn't send positions, so each rule's feature has
// a pattern here that finds its part in the URL text.

const patterns = {
  is_ip_host: /\b\d{1,3}(?:\.\d{1,3}){3}\b/,
  has_at_symbol: /@/,
  https_in_hostname: /(?<=[.-])https|https(?=[.-])/i,
  domain_has_punycode: /xn--[a-z0-9-]+/i,
  root_domain_has_number: /[a-z]+\d[a-z\d]*/i,
  num_sensitive_words:
    /login|signin|secure|verify|account|update|confirm|password|banking/i,
  tld_is_commonly_abused: /\.[a-z]{2,}(?=[/:?#]|$)/i,
  // The site name: the part in brackets is what gets highlighted.
  is_known_shortener: /^(?:[a-z]+:\/\/)?([^/?#@]+)/i,
  has_malicious_file_extension:
    /\.(?:exe|apk|scr|msi|bat|jar|dmg|zip)(?=[?#]|$)/i,
};

// Returns where each reason's part is: [{ number, start, end }], in URL order.
// Reasons with no match, or that overlap an earlier highlight, are skipped.
function findHighlights(url, reasons) {
  const found = [];
  for (const reason of reasons) {
    const pattern = patterns[reason.feature];
    const match = pattern ? pattern.exec(url) : null;
    if (match) {
      // If the pattern has a part in brackets, highlight only that part.
      const text = match[1] ?? match[0];
      const start = match.index + match[0].indexOf(text);
      found.push({ number: reason.number, start, end: start + text.length });
    }
  }
  found.sort((a, b) => a.start - b.start);

  const highlights = [];
  for (const item of found) {
    const last = highlights[highlights.length - 1];
    if (!last || item.start >= last.end) highlights.push(item);
  }
  return highlights;
}

// Splits the URL into pieces for display:
// [{ text: "http://", number: null }, { text: "harb0urbank", number: 1 }, ...]
export function splitUrl(url, reasons) {
  const pieces = [];
  let position = 0;
  for (const { number, start, end } of findHighlights(url, reasons)) {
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
