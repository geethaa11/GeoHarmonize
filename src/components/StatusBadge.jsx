const BADGE_CONFIG = {
  // Parcel & Source statuses
  harmonized: {
    label: "Harmonized",
    classes: "bg-contour/10 text-contour-dark border-contour/30"
  },
  pending: {
    label: "Pending Verification",
    classes: "bg-seal/10 text-seal-dark border-seal/35"
  },
  processing: {
    label: "Pending Verification",
    classes: "bg-seal/10 text-seal-dark border-seal/35"
  },
  conflict: {
    label: "Conflict Detected",
    classes: "bg-alert/10 text-alert-dark border-alert/30"
  },
  unverified: {
    label: "Unverified",
    classes: "bg-ink/5 text-ink-500 border-ink/20"
  },

  // Conflict review statuses
  open: {
    label: "Open",
    classes: "bg-alert/10 text-alert-dark border-alert/30"
  },
  under_review: {
    label: "Under Review",
    classes: "bg-seal/10 text-seal-dark border-seal/35"
  },
  flagged_for_survey: {
    label: "Flagged for Survey",
    classes: "bg-amberwarn/10 text-amberwarn border-amberwarn/30"
  },
  resolved_demo: {
    label: "Reviewed (Demo)",
    classes: "bg-contour/10 text-contour-dark border-contour/30"
  },

  // Severities
  critical: {
    label: "Critical",
    classes: "bg-alert text-white border-alert"
  },
  high: {
    label: "High",
    classes: "bg-alert/12 text-alert-dark border-alert/30"
  },
  medium: {
    label: "Medium",
    classes: "bg-amberwarn/10 text-amberwarn border-amberwarn/30"
  },
  low: {
    label: "Low",
    classes: "bg-ink/5 text-ink-600 border-ink/20"
  }
};

export default function StatusBadge({ status, labelOverride, size = "sm" }) {
  const key = String(status || "").toLowerCase();
  const cfg = BADGE_CONFIG[key] || {
    label: status || "Unknown",
    classes: "bg-ink/5 text-ink-600 border-ink/20"
  };

  const sizeClasses =
    size === "xs"
      ? "text-[11px] px-2 py-0.5"
      : "text-xs px-2.5 py-0.5";

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded border whitespace-nowrap ${sizeClasses} ${cfg.classes}`}
    >
      <span className="w-1.5 h-1.5 rounded-full bg-current shrink-0" aria-hidden="true" />
      {labelOverride || cfg.label}
    </span>
  );
}
