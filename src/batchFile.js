// Rules and messages for "Upload a list of links" (design-handoff.md section 6).
import { looksLikeLink } from "./links.js";

export const MAX_BATCH_LINKS = 100; // the backend's BATCH_MAX_URLS

export const batchErrors = {
  wrongType: "Only .txt files are supported.",
  empty: "This file is empty.",
  noLinks: "We didn't find any links in this file.",
  // Needs the number of links, so it's a function:
  tooMany: (count) =>
    `This file has ${count} links. The limit is ${MAX_BATCH_LINKS}. Split it into smaller files and try again.`,
};

// Only .txt files. Some systems give .txt files an empty type, so the
// file name is checked too.
export function checkBatchFile(file) {
  const isTxt = file.type === "text/plain" || file.name.toLowerCase().endsWith(".txt");
  return isTxt ? "" : batchErrors.wrongType;
}

// Turns the text of the file into the links to check.
// Returns:
// {
//   lineCount:  how many lines the file has (for "53 lines"),
//   links:      the links to check, in file order, no duplicates,
//   skipped:    [{ lineNumber: 12, text: "check this one!!" }, ...],
//   duplicates: how many repeated links were removed,
// }
export function parseLinkList(text) {
  const lines = text.split(/\r?\n/);
  if (lines[lines.length - 1] === "") lines.pop(); // a final newline isn't a line

  const links = [];
  const skipped = [];
  let duplicates = 0;

  lines.forEach((line, index) => {
    const trimmedLine = line.trim();

    if (trimmedLine === "") {
      return;
    }

    if (!looksLikeLink(trimmedLine)) {
      skipped.push({
        lineNumber: index + 1,
        text: trimmedLine,
      });
      return;
    }

    if (links.includes(trimmedLine)) {
      duplicates += 1;
      return;
    }

    links.push(trimmedLine);
  });

  return { lineCount: lines.length, links, skipped, duplicates };
}

// The hard errors that stop the upload, checked after parsing.
// Returns the message to show, or "" when the list can be checked.
export function checkParsedList({ lineCount, links, skipped }) {
  if (lineCount === 0 || (links.length === 0 && skipped.length === 0)) {
    return batchErrors.empty; // nothing but blank lines
  }
  if (links.length === 0) return batchErrors.noLinks;
  if (links.length > MAX_BATCH_LINKS) return batchErrors.tooMany(links.length);
  return "";
}
