import { formatNumber } from "../utils/formatters";

/** A cardboard price sign on a bamboo skewer, the kind stuck into a pile of produce. */
export function PriceTag({ price, unit, large = false }) {
  const amount = formatNumber(price);
  // Roughly how many full-size characters the sign holds, so long prices shrink to fit the photo.
  const length = amount.length + (String(unit).length + 5) * 0.6;

  return (
    <span className={`tag ${large ? "tag-large" : ""}`} style={{ "--length": length }}>
      <span className="tag-card">
        <small>Rp</small> <strong>{amount}</strong> <small>/ {unit}</small>
      </span>
    </span>
  );
}
