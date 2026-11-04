export const count = new Intl.NumberFormat("en-AU");
export const percent = (share) => `${Math.round(share * 100)}%`;
export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export function shortValue(feature, value) {
  if (feature.endsWith("_ratio")) return percent(value);
  return Math.abs(value) >= 10 || Number.isInteger(value) ? String(Math.round(value)) : value.toFixed(1);
}
