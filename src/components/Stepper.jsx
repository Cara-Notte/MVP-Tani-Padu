import { useEffect, useState } from "react";
import { Icon } from "./Icon";

/** Quantity control. With `onRemove`, going below 1 removes the item. */
export function Stepper({ value, max, unit, name, onChange, onRemove }) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => setDraft(String(value)), [value]);

  const limit = Math.max(1, Number(max) || 1);
  const removes = value <= 1 && onRemove;

  const commit = () => {
    const next = Math.min(limit, Math.max(1, Math.round(Number(draft)) || 1));
    setDraft(String(next));
    if (next !== value) onChange(next);
  };

  return (
    <div className="stepper" role="group" aria-label={`Jumlah ${name}`}>
      <button
        type="button"
        onClick={() => (removes ? onRemove() : onChange(value - 1))}
        disabled={value <= 1 && !onRemove}
        aria-label={removes ? `Hapus ${name} dari keranjang` : `Kurangi ${name}`}
      >
        <Icon name={removes ? "trash" : "minus"} size={18} />
      </button>
      <label>
        <input
          inputMode="numeric"
          value={draft}
          style={{ width: `${Math.max(1, draft.length)}ch` }}
          onChange={(event) => setDraft(event.target.value.replace(/\D/g, ""))}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key !== "Enter") return;
            event.preventDefault();
            commit();
          }}
          aria-label={`Jumlah ${name} dalam ${unit}`}
        />
        <span aria-hidden="true">{unit}</span>
      </label>
      <button
        type="button"
        onClick={() => onChange(value + 1)}
        disabled={value >= limit}
        aria-label={`Tambah ${name}`}
      >
        <Icon name="plus" size={18} />
      </button>
    </div>
  );
}
