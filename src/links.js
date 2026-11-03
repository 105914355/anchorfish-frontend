// Does this text look like a web link? Used for QR codes and link lists.
// No spaces and a dot, like the Home field. Other kinds of content (wifi,
// email, phone) have a scheme like "WIFI:" or "mailto:", so only http(s)
// schemes are allowed. Links without a scheme ("harbourbank.com") are fine.
export function looksLikeLink(text) {
  if (text === "" || /\s/.test(text) || !text.includes(".")) return false;
  const scheme = text.match(/^([a-z][a-z0-9+.-]*):(?!\d)/i);
  return !scheme || ["http", "https"].includes(scheme[1].toLowerCase());
}
