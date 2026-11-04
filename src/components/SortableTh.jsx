// A column heading you can click to sort by. sort/onSort come from sorting.js.
function SortableTh({ column, label, sort, onSort, className }) {
  const active = sort.key === column;
  const ascending = sort.dir === "asc";
  return (
    <th
      scope="col"
      className={className}
      aria-sort={active ? (ascending ? "ascending" : "descending") : "none"}
    >
      <button type="button" className="history__sort" onClick={() => onSort(column)}>
        {label}
        {active && <span aria-hidden="true">{ascending ? " ↑" : " ↓"}</span>}
      </button>
    </th>
  );
}

export default SortableTh;
