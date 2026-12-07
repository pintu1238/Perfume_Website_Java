import { money } from "../lib/money";

export default function Price({ cents, compare, className = "" }) {
  const showCompare = compare != null && Number(compare) > Number(cents);
  return (
    <p className={`price-row ${className}`.trim()}>
      <span className="price">{money(cents)}</span>
      {showCompare ? <s className="compare">{money(compare)}</s> : null}
    </p>
  );
}
