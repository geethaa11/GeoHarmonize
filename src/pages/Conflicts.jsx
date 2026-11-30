import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  AlertTriangle,
  Search,
  MapPin,
  Flag,
  CheckCircle2,
  RotateCcw,
  Eye,
  X
} from "lucide-react";
import Topbar from "../components/Topbar";
import StatusBadge from "../components/StatusBadge";
import DemoBanner from "../components/DemoBanner";
import { useDemoState } from "../context/DemoStateContext";
import { CONFLICT_CATEGORY_META } from "../data/mockData";

export default function Conflicts({ onOpenMobileMenu }) {
  const { conflicts, updateConflictStatus, resetDemoState } = useDemoState();

  const [query, setQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [severityFilter, setSeverityFilter] = useState("all");
  const [reviewFilter, setReviewFilter] = useState("all");
  const [activeConflictId, setActiveConflictId] = useState(null);
  const [draftNote, setDraftNote] = useState("");

  const activeConflict = useMemo(
    () => conflicts.find((c) => c.conflict_id === activeConflictId) || null,
    [conflicts, activeConflictId]
  );

  useEffect(() => {
    if (!activeConflict) return;
    setDraftNote(activeConflict.review_note || "");
    function onKey(e) {
      if (e.key === "Escape") setActiveConflictId(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [activeConflict]);

  const categoryCounts = useMemo(() => {
    return Object.entries(CONFLICT_CATEGORY_META).map(([key, meta]) => ({
      key,
      label: meta.label,
      total: conflicts.filter((c) => c.conflict_type === key).length,
      open: conflicts.filter((c) => c.conflict_type === key && c.review_status !== "resolved_demo")
        .length
    }));
  }, [conflicts]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return conflicts.filter((c) => {
      if (categoryFilter !== "all" && c.conflict_type !== categoryFilter) return false;
      if (severityFilter !== "all" && c.severity !== severityFilter) return false;
      if (reviewFilter !== "all" && c.review_status !== reviewFilter) return false;
      if (q) {
        const hay = `${c.conflict_id} ${c.parcel_id} ${c.village} ${c.surveyNo} ${c.description} ${c.source_a} ${c.source_b}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [conflicts, query, categoryFilter, severityFilter, reviewFilter]);

  function handleAction(conflictId, nextStatus, note) {
    updateConflictStatus(conflictId, nextStatus, note);
  }

  return (
    <div>
      <Topbar
        title="Conflict Detection & Review"
        subtitle="Cross-source spatial and attribute discrepancies queued for officer review"
        onOpenMobileMenu={onOpenMobileMenu}
      />

      <div className="px-4 sm:px-6 lg:px-8 py-5 space-y-5 max-w-[1440px]">
        <DemoBanner
          message="Review actions update local session state only and are not saved to a backend database."
          action={
            <button
              type="button"
              onClick={resetDemoState}
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded border border-seal/40 bg-paper-card text-xs font-medium text-ink-800 hover:bg-paper-subtle"
            >
              <RotateCcw size={12} />
              Reset Demo Reviews
            </button>
          }
        />

        {/* Category Summary Cards */}
        <section
          aria-label="Conflict category summary"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5"
        >
          {categoryCounts.map((cat) => {
            const active = categoryFilter === cat.key;
            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setCategoryFilter(active ? "all" : cat.key)}
                className={`text-left bg-paper-card border rounded-md p-3.5 shadow-sm transition-colors ${
                  active ? "border-ink-800 ring-1 ring-ink-800" : "border-ink/10 hover:border-ink/25"
                }`}
              >
                <p className="text-[11px] uppercase tracking-wider font-semibold text-ink-500">
                  {cat.label}
                </p>
                <div className="flex items-baseline justify-between mt-1.5">
                  <span className="font-display text-2xl font-semibold tabular-nums text-ink-800">
                    {cat.total}
                  </span>
                  <span className="text-xs font-mono text-ink-500 tabular-nums">
                    {cat.open} open
                  </span>
                </div>
              </button>
            );
          })}
        </section>

        {/* Filter Bar */}
        <div className="bg-paper-card border border-ink/10 rounded-md p-3.5 shadow-sm flex flex-wrap items-center gap-2.5">
          <div className="relative flex-1 min-w-[220px]">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              aria-label="Search conflicts"
              placeholder="Search conflict ID, parcel ID, ward, or source..."
              className="w-full pl-8 pr-8 py-1.5 text-sm bg-paper-subtle border border-ink/15 rounded outline-none focus:border-contour"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery("")}
                aria-label="Clear conflict search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-800"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by conflict category"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="text-xs sm:text-sm bg-paper-subtle border border-ink/15 rounded px-2.5 py-1.5 text-ink-800 outline-none focus:border-contour"
          >
            <option value="all">All Categories</option>
            {Object.entries(CONFLICT_CATEGORY_META).map(([k, m]) => (
              <option key={k} value={k}>
                {m.label}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by severity"
            value={severityFilter}
            onChange={(e) => setSeverityFilter(e.target.value)}
            className="text-xs sm:text-sm bg-paper-subtle border border-ink/15 rounded px-2.5 py-1.5 text-ink-800 outline-none focus:border-contour"
          >
            <option value="all">All Severities</option>
            <option value="critical">Critical</option>
            <option value="high">High</option>
            <option value="medium">Medium</option>
            <option value="low">Low</option>
          </select>

          <select
            aria-label="Filter by review status"
            value={reviewFilter}
            onChange={(e) => setReviewFilter(e.target.value)}
            className="text-xs sm:text-sm bg-paper-subtle border border-ink/15 rounded px-2.5 py-1.5 text-ink-800 outline-none focus:border-contour"
          >
            <option value="all">All Review Statuses</option>
            <option value="open">Open</option>
            <option value="under_review">Under Review</option>
            <option value="flagged_for_survey">Flagged for Survey</option>
            <option value="resolved_demo">Reviewed (Demo)</option>
          </select>
        </div>

        {/* Conflict Queue */}
        <div className="space-y-3.5">
          {filtered.map((c) => {
            const catMeta = CONFLICT_CATEGORY_META[c.conflict_type] || {
              label: c.conflict_type
            };
            const isResolved = c.review_status === "resolved_demo";

            return (
              <article
                key={c.conflict_id}
                className={`bg-paper-card border rounded-md p-4 shadow-sm transition-colors ${
                  isResolved ? "border-contour/30 bg-paper-card/80" : "border-ink/15"
                }`}
              >
                <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
                  <div className="space-y-2.5 flex-1 min-w-0">
                    {/* Header row */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-xs font-semibold text-ink-800">
                        <AlertTriangle
                          size={14}
                          className={isResolved ? "text-contour" : "text-alert"}
                          aria-hidden="true"
                        />
                        {c.parcel_id}
                      </span>
                      <span className="text-xs text-ink-500">
                        {c.village} · Survey {c.surveyNo}
                      </span>
                      <span className="px-2 py-0.5 rounded bg-ink/5 border border-ink/10 text-[11px] font-medium text-ink-800">
                        {catMeta.label}
                      </span>
                      <StatusBadge status={c.severity} size="xs" />
                      <StatusBadge status={c.review_status} size="xs" />
                    </div>

                    <p className="text-sm text-ink-800 leading-snug">{c.description}</p>

                    {/* Side-by-side conflicting values */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                      <div className="bg-paper-subtle border border-ink/10 rounded px-3 py-2 text-xs">
                        <p className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider">
                          Source A · {c.source_a}
                        </p>
                        <p className="font-mono text-ink-800 mt-0.5">{c.value_a}</p>
                      </div>
                      <div className="bg-paper-subtle border border-ink/10 rounded px-3 py-2 text-xs">
                        <p className="text-[11px] font-semibold text-ink-500 uppercase tracking-wider">
                          Source B · {c.source_b}
                        </p>
                        <p className="font-mono text-ink-800 mt-0.5">{c.value_b}</p>
                      </div>
                    </div>

                    {c.review_note && (
                      <p className="text-xs text-ink-600 bg-seal/10 border border-seal/25 rounded px-3 py-1.5">
                        <span className="font-semibold text-ink-800">Review note:</span> {c.review_note}
                      </p>
                    )}
                  </div>

                  {/* Right metadata & actions */}
                  <div className="flex flex-row lg:flex-col items-center lg:items-end justify-between gap-3 shrink-0 lg:min-w-[210px] border-t lg:border-t-0 pt-3 lg:pt-0 border-ink/10">
                    <div className="text-left lg:text-right text-xs">
                      <p className="font-mono text-ink-500">{c.conflict_id}</p>
                      <p className="font-mono tabular-nums text-ink-700 mt-0.5">
                        Confidence: {Math.round((c.confidence || 0) * 100)}%
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-end gap-2">
                      <button
                        type="button"
                        onClick={() => setActiveConflictId(c.conflict_id)}
                        className="inline-flex items-center gap-1.5 text-xs px-3 py-1.5 rounded bg-ink-800 text-white hover:bg-ink-700 font-medium transition-colors"
                      >
                        <Eye size={13} />
                        Inspect & Review
                      </button>

                      {c.review_status !== "flagged_for_survey" && (
                        <button
                          type="button"
                          onClick={() => handleAction(c.conflict_id, "flagged_for_survey")}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded border border-ink/20 text-ink-800 hover:bg-paper-subtle font-medium"
                        >
                          <Flag size={12} />
                          Flag Survey
                        </button>
                      )}

                      {c.review_status !== "resolved_demo" ? (
                        <button
                          type="button"
                          onClick={() => handleAction(c.conflict_id, "resolved_demo")}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded border border-contour/40 text-contour-dark hover:bg-contour/10 font-medium"
                        >
                          <CheckCircle2 size={12} />
                          Mark Reviewed
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => handleAction(c.conflict_id, "open")}
                          className="inline-flex items-center gap-1 text-xs px-2.5 py-1.5 rounded border border-ink/20 text-ink-700 hover:bg-paper-subtle font-medium"
                        >
                          <RotateCcw size={12} />
                          Reopen
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </article>
            );
          })}

          {filtered.length === 0 && (
            <div className="bg-paper-card border border-ink/10 rounded-md p-8 text-center space-y-2">
              <p className="text-sm font-medium text-ink-800">
                No conflicts match the selected filters.
              </p>
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setCategoryFilter("all");
                  setSeverityFilter("all");
                  setReviewFilter("all");
                }}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-ink-800 text-white"
              >
                <RotateCcw size={12} />
                Reset filters
              </button>
            </div>
          )}
        </div>
      </div>

      {/* Conflict Inspection & Review Modal */}
      {activeConflict && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/50"
          role="dialog"
          aria-modal="true"
          aria-label={`Review conflict ${activeConflict.conflict_id}`}
          onClick={() => setActiveConflictId(null)}
        >
          <div
            className="w-full max-w-xl bg-paper-card border border-ink/15 rounded-md shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-ink/10 bg-paper-subtle flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h3 className="font-mono text-sm font-semibold text-ink-800">
                    {activeConflict.conflict_id} · {activeConflict.parcel_id}
                  </h3>
                  <StatusBadge status={activeConflict.severity} size="xs" />
                  <StatusBadge status={activeConflict.review_status} size="xs" />
                </div>
                <p className="text-xs text-ink-500 mt-0.5">
                  {activeConflict.village} · Survey {activeConflict.surveyNo}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveConflictId(null)}
                aria-label="Close review modal"
                className="p-1 rounded text-ink-500 hover:text-ink-800 hover:bg-paper-dim"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <p className="text-sm text-ink-800 leading-relaxed">{activeConflict.description}</p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="bg-paper-subtle border border-ink/10 rounded p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                    {activeConflict.source_a}
                  </p>
                  <p className="font-mono text-ink-800 mt-1">{activeConflict.value_a}</p>
                </div>
                <div className="bg-paper-subtle border border-ink/10 rounded p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-ink-500">
                    {activeConflict.source_b}
                  </p>
                  <p className="font-mono text-ink-800 mt-1">{activeConflict.value_b}</p>
                </div>
              </div>

              <div>
                <label htmlFor="conflict-review-note" className="block font-semibold text-ink-700 mb-1">
                  Officer Review Note (Local Session Only)
                </label>
                <textarea
                  id="conflict-review-note"
                  rows={3}
                  value={draftNote}
                  onChange={(e) => setDraftNote(e.target.value)}
                  placeholder="Document verification findings or field survey instructions..."
                  className="w-full rounded border border-ink/15 bg-paper-subtle p-2.5 text-xs text-ink-800 outline-none focus:border-contour"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-ink/10">
                <Link
                  to={`/map?parcel=${encodeURIComponent(activeConflict.parcel_id)}`}
                  className="inline-flex items-center gap-1 font-medium text-contour-dark hover:underline"
                >
                  <MapPin size={13} />
                  Locate parcel on map
                </Link>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      handleAction(activeConflict.conflict_id, "under_review", draftNote);
                      setActiveConflictId(null);
                    }}
                    className="px-3 py-1.5 rounded border border-seal/40 bg-seal/10 text-seal-dark font-medium hover:bg-seal/15"
                  >
                    Save as Under Review
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleAction(activeConflict.conflict_id, "flagged_for_survey", draftNote);
                      setActiveConflictId(null);
                    }}
                    className="px-3 py-1.5 rounded border border-amberwarn/40 bg-amberwarn/10 text-amberwarn font-medium hover:bg-amberwarn/15"
                  >
                    Flag for Surveyor
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      handleAction(activeConflict.conflict_id, "resolved_demo", draftNote);
                      setActiveConflictId(null);
                    }}
                    className="px-3 py-1.5 rounded bg-contour text-white font-medium hover:bg-contour-dark"
                  >
                    Mark Reviewed (Demo)
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
