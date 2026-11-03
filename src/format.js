// Small helpers for showing scores and dates the same way on every page.

// probability 0–1 from the backend -> score out of 1000
export function toScore(probability) {
  return Math.round(probability * 1000);
}

// Which risk band a score falls in, using the same bands as the Results
// gauge: 0–350 low, 351–650 medium, 651–1000 high.
// Returns "low", "medium" or "high".
export function riskBandFromScore(score) {
  if (score <= 350) {
    return "low";
  }

  if (score <= 650) {
    return "medium";
  }

  return "high";
}

// "2026-08-14T10:00:00Z" -> "August 2026"
export function formatMonthYear(isoDate) {
  return new Date(isoDate).toLocaleDateString("en-AU", {
    month: "long",
    year: "numeric",
  });
}

// "2026-10-26T11:42:00Z" -> "26 Oct 2026, 11:42" (in the viewer's time zone)
export function formatDateTime(isoDate) {
  return new Date(isoDate).toLocaleString("en-AU", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
