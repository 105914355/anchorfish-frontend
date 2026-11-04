const BAND_RANK = { low: 1, medium: 2, high: 3 };

// value: what to sort on. firstDir: the direction on the first click
const columns = {
  url: { value: (row) => row.url, firstDir: "asc" },
  band: { value: (row) => BAND_RANK[row.risk_band] ?? 0, firstDir: "desc" },
  score: { value: (row) => row.probability, firstDir: "desc" },
  date: { value: (row) => Date.parse(row.created_at), firstDir: "desc" },
};

// Same column flips the direction, a new column starts at its firstDir
export function nextSort(sort, key) {
  if (sort.key === key) return { key, dir: sort.dir === "asc" ? "desc" : "asc" };
  return { key, dir: columns[key].firstDir };
}

// A sorted copy. Sorting is stable, so ties keep the order rows came in.
export function sortRows(rows, sort) {
  const value = columns[sort.key].value;
  const sign = sort.dir === "asc" ? 1 : -1;
  const compare = (a, b) => (typeof a === "string" ? a.localeCompare(b) : a - b);
  return [...rows].sort((a, b) => compare(value(a), value(b)) * sign);
}
