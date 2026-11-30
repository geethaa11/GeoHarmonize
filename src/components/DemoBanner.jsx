import { Info } from "lucide-react";

export default function DemoBanner({ message, action }) {
  return (
    <div
      role="note"
      className="flex flex-wrap items-center justify-between gap-2 px-3.5 py-2 rounded-md border border-seal/30 bg-seal/[0.06] text-xs text-ink-700"
    >
      <div className="flex items-center gap-2 min-w-0">
        <Info size={14} className="text-seal-dark shrink-0" aria-hidden="true" />
        <span className="leading-snug">
          <strong className="font-semibold text-ink-800">Demonstration Dataset:</strong>{" "}
          {message ||
            "All parcel boundaries, metrics, and conflict reviews use illustrative local mock data — not connected to a live government database."}
        </span>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
