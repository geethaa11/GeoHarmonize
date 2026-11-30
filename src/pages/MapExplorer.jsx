import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Search, X, MapPin, AlertTriangle, ExternalLink, RotateCcw } from "lucide-react";
import Topbar from "../components/Topbar";
import ParcelMap from "../components/ParcelMap";
import StatusBadge from "../components/StatusBadge";
import DemoBanner from "../components/DemoBanner";
import { useDemoState } from "../context/DemoStateContext";
import { PARCEL_STATUS_META } from "../data/mockData";

const STATUS_FILTERS = [
  { key: "all", label: "All" },
  { key: "harmonized", label: "Harmonized" },
  { key: "pending", label: "Pending Verification" },
  { key: "conflict", label: "Conflict Detected" },
  { key: "unverified", label: "Unverified" }
];

export default function MapExplorer({ onOpenMobileMenu }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { parcels, conflicts } = useDemoState();

  const initialParcelParam = searchParams.get("parcel");
  const [statusFilter, setStatusFilter] = useState("all");
  const [villageFilter, setVillageFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(initialParcelParam || null);

  // Sync URL ?parcel= param when navigating from other pages or Topbar search
  useEffect(() => {
    const param = searchParams.get("parcel");
    if (param) {
      setSelectedId(param);
      setStatusFilter("all");
      setVillageFilter("all");
      setSourceFilter("all");
      setQuery("");
    }
  }, [searchParams]);

  const villages = useMemo(
    () => Array.from(new Set(parcels.map((p) => p.village))).sort(),
    [parcels]
  );

  const sourceNames = useMemo(
    () => Array.from(new Set(parcels.flatMap((p) => p.sources))).sort(),
    [parcels]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parcels.filter((p) => {
      if (statusFilter !== "all" && p.status !== statusFilter) return false;
      if (villageFilter !== "all" && p.village !== villageFilter) return false;
      if (sourceFilter !== "all" && !p.sources.includes(sourceFilter)) return false;
      if (q) {
        const hay = `${p.id} ${p.surveyNo} ${p.village} ${p.owner} ${p.landType}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [parcels, statusFilter, villageFilter, sourceFilter, query]);

  const statusCounts = useMemo(() => {
    const counts = { all: parcels.length, harmonized: 0, pending: 0, conflict: 0, unverified: 0 };
    for (const p of parcels) {
      if (counts[p.status] !== undefined) counts[p.status] += 1;
    }
    return counts;
  }, [parcels]);

  const selectedParcel = useMemo(
    () => parcels.find((p) => p.id === selectedId) || null,
    [parcels, selectedId]
  );

  const selectedParcelConflicts = useMemo(() => {
    if (!selectedParcel) return [];
    return conflicts.filter((c) => c.parcel_id === selectedParcel.id);
  }, [conflicts, selectedParcel]);

  function handleSelectParcel(id) {
    setSelectedId(id);
    if (id) {
      setSearchParams({ parcel: id }, { replace: true });
    } else {
      setSearchParams({}, { replace: true });
    }
  }

  function resetAllFilters() {
    setStatusFilter("all");
    setVillageFilter("all");
    setSourceFilter("all");
    setQuery("");
    handleSelectParcel(null);
  }

  const hasActiveFilters =
    statusFilter !== "all" || villageFilter !== "all" || sourceFilter !== "all" || query.trim() !== "";

  return (
    <div>
      <Topbar
        title="Map Explorer"
        subtitle="Inspect standardized parcel boundaries, source provenance, and spatial conflicts"
        onOpenMobileMenu={onOpenMobileMenu}
      />

      <div className="px-4 sm:px-6 lg:px-8 py-5 space-y-4 max-w-[1440px]">
        <DemoBanner message="Boundaries shown are illustrative synthetic geometries projected in EPSG:4326 for GIS demonstration — not legal cadastral surveys." />

        {/* Search, Status Pills & Dropdown Filters */}
        <div className="bg-paper-card border border-ink/10 rounded-md p-3.5 shadow-sm space-y-3">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative flex-1 min-w-[210px]">
              <Search
                size={14}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500"
                aria-hidden="true"
              />
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Filter map parcels"
                placeholder="Search parcel ID, survey no., village, or owner..."
                className="w-full pl-8 pr-8 py-1.5 text-sm bg-paper-subtle border border-ink/15 rounded focus:border-contour outline-none"
              />
              {query && (
                <button
                  type="button"
                  onClick={() => setQuery("")}
                  aria-label="Clear parcel filter"
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-800"
                >
                  <X size={14} />
                </button>
              )}
            </div>

            <select
              aria-label="Filter by ward or village"
              value={villageFilter}
              onChange={(e) => setVillageFilter(e.target.value)}
              className="text-xs sm:text-sm bg-paper-subtle border border-ink/15 rounded px-2.5 py-1.5 text-ink-800 outline-none focus:border-contour"
            >
              <option value="all">All Wards / Villages</option>
              {villages.map((v) => (
                <option key={v} value={v}>
                  {v}
                </option>
              ))}
            </select>

            <select
              aria-label="Filter by data source"
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="text-xs sm:text-sm bg-paper-subtle border border-ink/15 rounded px-2.5 py-1.5 text-ink-800 outline-none focus:border-contour"
            >
              <option value="all">All Sources</option>
              {sourceNames.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>

            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetAllFilters}
                className="inline-flex items-center gap-1 text-xs font-medium text-ink-700 hover:text-ink-900 px-2.5 py-1.5 rounded border border-ink/15 bg-paper-subtle"
              >
                <RotateCcw size={12} />
                Reset
              </button>
            )}
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter parcels by status">
            {STATUS_FILTERS.map(({ key, label }) => {
              const active = statusFilter === key;
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => setStatusFilter(key)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-xs font-medium border transition-colors ${
                    active
                      ? "bg-ink-800 text-white border-ink-800"
                      : "bg-paper-subtle text-ink-700 border-ink/15 hover:border-ink/30"
                  }`}
                >
                  <span>{label}</span>
                  <span
                    className={`font-mono text-[11px] tabular-nums ${
                      active ? "text-white/75" : "text-ink-500"
                    }`}
                  >
                    {statusCounts[key] ?? 0}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Main Split Workspace: Map + Parcel Inspector/Directory */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Map Canvas */}
          <div className="lg:col-span-8">
            <ParcelMap
              records={filtered}
              selectedParcelId={selectedId}
              onSelectParcel={handleSelectParcel}
              heightClass="h-[380px] sm:h-[480px] lg:h-[600px]"
              showControls={true}
              showLegend={true}
            />
          </div>

          {/* Right Panel: Selected Parcel Detail + Filtered Directory */}
          <div className="lg:col-span-4 space-y-4">
            {/* Selected Parcel Detail Panel */}
            {selectedParcel ? (
              <section
                aria-label="Selected parcel details"
                className="bg-paper-card border border-ink/15 rounded-md p-4 shadow-sm space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="font-mono text-sm font-semibold text-ink-800">
                        {selectedParcel.id}
                      </span>
                      <StatusBadge status={selectedParcel.status} size="xs" />
                    </div>
                    <p className="text-xs text-ink-500 mt-0.5">
                      {selectedParcel.village} · Survey {selectedParcel.surveyNo}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleSelectParcel(null)}
                    aria-label="Close parcel detail panel"
                    className="p-1 rounded text-ink-500 hover:text-ink-800 hover:bg-paper-dim"
                  >
                    <X size={15} />
                  </button>
                </div>

                <dl className="grid grid-cols-2 gap-x-3 gap-y-2 text-xs border-y border-ink/10 py-3">
                  <div>
                    <dt className="text-ink-500">Land Type</dt>
                    <dd className="font-medium text-ink-800">{selectedParcel.landType}</dd>
                  </div>
                  <div>
                    <dt className="text-ink-500">Area</dt>
                    <dd className="font-mono tabular-nums font-medium text-ink-800">
                      {selectedParcel.areaSqm.toLocaleString()} sqm
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-500">Recorded Holder</dt>
                    <dd className="font-medium text-ink-800 truncate" title={selectedParcel.owner}>
                      {selectedParcel.owner}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ink-500">Confidence</dt>
                    <dd className="font-mono tabular-nums font-medium text-ink-800">
                      {typeof selectedParcel.confidence === "number"
                        ? `${selectedParcel.confidence}%`
                        : "Not scored"}
                    </dd>
                  </div>
                  <div className="col-span-2">
                    <dt className="text-ink-500">Contributing Sources</dt>
                    <dd className="flex flex-wrap gap-1 mt-1">
                      {selectedParcel.sources.map((src) => (
                        <span
                          key={src}
                          className="px-2 py-0.5 rounded bg-paper-subtle border border-ink/10 text-[11px] text-ink-700"
                        >
                          {src}
                        </span>
                      ))}
                    </dd>
                  </div>
                </dl>

                {(selectedParcel.conflictReason || selectedParcelConflicts.length > 0) && (
                  <div className="bg-alert/10 border border-alert/25 rounded p-2.5 text-xs text-alert-dark space-y-1">
                    <div className="flex items-center gap-1.5 font-semibold">
                      <AlertTriangle size={13} />
                      <span>
                        {selectedParcelConflicts.length} Active Conflict
                        {selectedParcelConflicts.length !== 1 ? "s" : ""}
                      </span>
                    </div>
                    <p className="leading-snug">
                      {selectedParcel.conflictReason || selectedParcelConflicts[0]?.description}
                    </p>
                  </div>
                )}

                <div className="flex items-center justify-between gap-2 pt-1">
                  <Link
                    to={`/records?q=${encodeURIComponent(selectedParcel.id)}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-contour-dark hover:underline"
                  >
                    View in Land Records
                    <ExternalLink size={12} />
                  </Link>
                  {selectedParcelConflicts.length > 0 && (
                    <Link
                      to="/conflicts"
                      className="inline-flex items-center gap-1 text-xs font-medium text-alert-dark hover:underline"
                    >
                      Open Conflict Queue →
                    </Link>
                  )}
                </div>
              </section>
            ) : (
              <div className="bg-paper-card border border-ink/10 rounded-md px-4 py-3 text-xs text-ink-600 flex items-center gap-2 shadow-sm">
                <MapPin size={14} className="text-contour shrink-0" aria-hidden="true" />
                <span>Select any parcel polygon on the map or list below to inspect details.</span>
              </div>
            )}

            {/* Parcel Directory */}
            <section
              aria-label="Filtered parcel list"
              className="bg-paper-card border border-ink/10 rounded-md shadow-sm overflow-hidden"
            >
              <div className="px-4 py-2.5 border-b border-ink/10 bg-paper-subtle flex items-center justify-between">
                <h2 className="font-display text-sm font-semibold text-ink-800">
                  Parcels ({filtered.length})
                </h2>
                <span className="text-[11px] text-ink-500">Click to focus</span>
              </div>

              <ul className="divide-y divide-ink/10 max-h-[340px] lg:max-h-[360px] overflow-y-auto">
                {filtered.map((r) => {
                  const isSelected = r.id === selectedId;
                  const meta = PARCEL_STATUS_META[r.status] || PARCEL_STATUS_META.unverified;
                  return (
                    <li key={r.id}>
                      <button
                        type="button"
                        onClick={() => handleSelectParcel(r.id)}
                        className={`w-full text-left px-4 py-2.5 transition-colors border-l-2 ${
                          isSelected
                            ? "bg-contour/10 border-l-contour"
                            : "hover:bg-paper-subtle border-l-transparent"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-mono text-xs font-semibold text-ink-800">
                            {r.id}
                          </span>
                          <span
                            className="text-[11px] font-medium"
                            style={{ color: meta.color }}
                          >
                            {meta.shortLabel}
                          </span>
                        </div>
                        <p className="text-xs text-ink-800 font-medium mt-0.5 truncate">
                          {r.village} · Survey {r.surveyNo}
                        </p>
                        <p className="text-[11px] text-ink-500 mt-0.5 tabular-nums truncate">
                          {r.landType} · {r.areaSqm.toLocaleString()} sqm · {r.sources.join(", ")}
                        </p>
                      </button>
                    </li>
                  );
                })}

                {filtered.length === 0 && (
                  <li className="px-4 py-8 text-center text-xs text-ink-500">
                    No parcels match the active filters.
                  </li>
                )}
              </ul>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}
