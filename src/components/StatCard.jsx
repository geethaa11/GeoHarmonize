export default function StatCard({ label, value, unit, accent = "ink", note, icon: Icon }) {
  const accentBorder = {
    ink: "border-t-ink-700",
    contour: "border-t-contour",
    seal: "border-t-seal",
    alert: "border-t-alert"
  }[accent];

  const accentText = {
    ink: "text-ink-800",
    contour: "text-contour-dark",
    seal: "text-seal-dark",
    alert: "text-alert-dark"
  }[accent];

  return (
    <div
      className={`bg-paper-card border border-ink/10 border-t-2 ${accentBorder} rounded-md px-4 py-3.5 shadow-sm flex flex-col justify-between gap-1.5`}
    >
      <div className="flex items-center justify-between gap-2">
        <p className="text-[11px] uppercase tracking-wider text-ink-500 font-semibold">{label}</p>
        {Icon && <Icon size={15} className="text-ink-500/70 shrink-0" aria-hidden="true" />}
      </div>
      <p className={`font-display text-2xl font-semibold tabular-nums leading-tight ${accentText}`}>
        {value}
        {unit && <span className="text-sm font-body font-normal text-ink-500 ml-1">{unit}</span>}
      </p>
      {note && <p className="text-xs text-ink-500 leading-snug">{note}</p>}
    </div>
  );
}
