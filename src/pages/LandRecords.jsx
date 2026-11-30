import { useEffect, useMemo, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Search,
  ArrowUpDown,
  ArrowUp,
  ArrowDown,
  ChevronLeft,
  ChevronRight,
  Eye,
  MapPin,
  X,
  RotateCcw
} from "lucide-react";
import Topbar from "../components/Topbar";
import StatusBadge from "../components/StatusBadge";
import DemoBanner from "../components/DemoBanner";
import { useDemoState } from "../context/DemoStateContext";

function SortHeader({ label, field, sortField, sortDir, onSort, align = "left" }) {
  const active = sortField === field;
  return (
    <th className={`px-4 py-3 font-semibold ${align === "right" ? "text-right" : "text-left"}`}>
      <button
        type="button"
        onClick={() => onSort(field)}
        className="inline-flex items-center gap-1 hover:text-ink-800 transition-colors uppercase tracking-wider text-[11px]"
      >
        <span>{label}</span>
        {active ? (
          sortDir === "asc" ? (
            <ArrowUp size={12} className="text-contour" />
          ) : (
            <ArrowDown size={12} className="text-contour" />
          )
        ) : (
          <ArrowUpDown size={11} className="opacity-45" />
        )}
      </button>
    </th>
  );
}

export default function LandRecords({ onOpenMobileMenu }) {
  const [searchParams, setSearchParams] = useSearchParams();
  const { parcels, conflicts } = useDemoState();

  const [query, setQuery] = useState(searchParams.get("q") || "");
  const [statusFilter, setStatusFilter] = useState("all");
  const [villageFilter, setVillageFilter] = useState("all");
  const [sourceFilter, setSourceFilter] = useState("all");
  const [sortField, setSortField] = useState("id");
  const [sortDir, setSortDir] = useState("asc");
  const [pageSize, setPageSize] = useState(8);
  const [page, setPage] = useState(1);
  const [selectedRecord, setSelectedRecord] = useState(null);

  useEffect(() => {
    const qParam = searchParams.get("q");
    if (qParam !== null) {
      setQuery(qParam);
      setPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    if (!selectedRecord) return;
    function onKey(e) {
      if (e.key === "Escape") setSelectedRecord(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedRecord]);

  const villages = useMemo(
    () => Array.from(new Set(parcels.map((p) => p.village))).sort(),
    [parcels]
  );
  const sources = useMemo(
    () => Array.from(new Set(parcels.flatMap((p) => p.sources))).sort(),
    [parcels]
  );

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return parcels.filter((r) => {
      if (statusFilter !== "all" && r.status !== statusFilter) return false;
      if (villageFilter !== "all" && r.village !== villageFilter) return false;
      if (sourceFilter !== "all" && !r.sources.includes(sourceFilter)) return false;
      if (q) {
        const hay = `${r.id} ${r.village} ${r.surveyNo} ${r.owner} ${r.landType} ${r.sources.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [parcels, query, statusFilter, villageFilter, sourceFilter]);

  const sorted = useMemo(() => {
    const copy = [...filtered];
    copy.sort((a, b) => {
      let va = a[sortField];
      let vb = b[sortField];
      if (sortField === "confidence") {
        va = typeof va === "number" ? va : -1;
        vb = typeof vb === "number" ? vb : -1;
      }
      if (typeof va === "number" && typeof vb === "number") {
        return sortDir === "asc" ? va - vb : vb - va;
      }
      return sortDir === "asc"
        ? String(va || "").localeCompare(String(vb || ""))
        : String(vb || "").localeCompare(String(va || ""));
    });
    return copy;
  }, [filtered, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginated = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return sorted.slice(start, start + pageSize);
  }, [sorted, safePage, pageSize]);

  function handleSort(field) {
    if (sortField === field) {
      setSortDir((d) => (d === "asc" ? "desc" : "asc"));
    } else {
      setSortField(field);
      setSortDir("asc");
    }
    setPage(1);
  }

  function resetFilters() {
    setQuery("");
    setStatusFilter("all");
    setVillageFilter("all");
    setSourceFilter("all");
    setPage(1);
    setSearchParams({}, { replace: true });
  }

  const startIndex = sorted.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endIndex = Math.min(safePage * pageSize, sorted.length);

  return (
    <div>
      <Topbar
        title="Harmonized Land Records"
        subtitle="Standardized urban parcel register across connected demonstration sources"
        onOpenMobileMenu={onOpenMobileMenu}
      />

      <div className="px-4 sm:px-6 lg:px-8 py-5 space-y-4 max-w-[1440px]">
        <DemoBanner />

        {/* Search, Filter & Page Size Toolbar */}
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
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              aria-label="Search land records"
              placeholder="Search parcel ID, village, survey no., owner, or land type..."
              className="w-full pl-8 pr-8 py-1.5 text-sm bg-paper-subtle border border-ink/15 rounded outline-none focus:border-contour"
            />
            {query && (
              <button
                type="button"
                onClick={() => {
                  setQuery("");
                  setPage(1);
                }}
                aria-label="Clear search query"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-800"
              >
                <X size={14} />
              </button>
            )}
          </div>

          <select
            aria-label="Filter by harmonization status"
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs sm:text-sm bg-paper-subtle border border-ink/15 rounded px-2.5 py-1.5 text-ink-800 outline-none focus:border-contour"
          >
            <option value="all">All Statuses</option>
            <option value="harmonized">Harmonized</option>
            <option value="pending">Pending Verification</option>
            <option value="conflict">Conflict Detected</option>
            <option value="unverified">Unverified</option>
          </select>

          <select
            aria-label="Filter by village"
            value={villageFilter}
            onChange={(e) => {
              setVillageFilter(e.target.value);
              setPage(1);
            }}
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
            aria-label="Filter by source"
            value={sourceFilter}
            onChange={(e) => {
              setSourceFilter(e.target.value);
              setPage(1);
            }}
            className="text-xs sm:text-sm bg-paper-subtle border border-ink/15 rounded px-2.5 py-1.5 text-ink-800 outline-none focus:border-contour"
          >
            <option value="all">All Sources</option>
            {sources.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Rows per page"
            value={pageSize}
            onChange={(e) => {
              setPageSize(Number(e.target.value));
              setPage(1);
            }}
            className="text-xs sm:text-sm bg-paper-subtle border border-ink/15 rounded px-2.5 py-1.5 text-ink-800 outline-none focus:border-contour"
          >
            <option value={6}>6 / page</option>
            <option value={8}>8 / page</option>
            <option value={15}>15 / page</option>
            <option value={25}>25 / page</option>
          </select>
        </div>

        {/* Desktop / Tablet Table */}
        <div className="hidden md:block bg-paper-card border border-ink/10 rounded-md shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[900px]">
            <thead>
              <tr className="text-ink-500 border-b border-ink/10 bg-paper-subtle">
                <SortHeader
                  label="Parcel ID"
                  field="id"
                  sortField={sortField}
                  sortDir={sortDir}
                  onSort={handleSort}
                />
                <SortHeader
                  label="Village / Ward"
                  field="village"
                  sortField={sortField}
                  sortDir={sortDir}
                  onSort={handleSort}
                />
                <SortHeader
                  label="Survey No."
                  field="surveyNo"
                  sortField={sortField}
                  sortDir={sortDir}
                  onSort={handleSort}
                />
                <th className="px-4 py-3 font-semibold text-left uppercase tracking-wider text-[11px]">
                  Land Type
                </th>
                <SortHeader
                  label="Area (sqm)"
                  field="areaSqm"
                  sortField={sortField}
                  sortDir={sortDir}
                  onSort={handleSort}
                  align="right"
                />
                <th className="px-4 py-3 font-semibold text-left uppercase tracking-wider text-[11px]">
                  Sources
                </th>
                <SortHeader
                  label="Status"
                  field="status"
                  sortField={sortField}
                  sortDir={sortDir}
                  onSort={handleSort}
                />
                <SortHeader
                  label="Confidence"
                  field="confidence"
                  sortField={sortField}
                  sortDir={sortDir}
                  onSort={handleSort}
                />
                <th className="px-4 py-3 font-semibold text-right uppercase tracking-wider text-[11px]">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {paginated.map((r) => (
                <tr key={r.id} className="hover:bg-paper-subtle/80 transition-colors">
                  <td className="px-4 py-3 font-mono text-xs font-semibold text-ink-800 whitespace-nowrap">
                    {r.id}
                  </td>
                  <td className="px-4 py-3 text-ink-800">{r.village}</td>
                  <td className="px-4 py-3 font-mono text-xs text-ink-700">{r.surveyNo}</td>
                  <td className="px-4 py-3 text-xs text-ink-700">{r.landType}</td>
                  <td className="px-4 py-3 text-right font-mono tabular-nums text-xs text-ink-800">
                    {r.areaSqm.toLocaleString()}
                  </td>
                  <td className="px-4 py-3">
                    <div className="flex flex-wrap gap-1 max-w-[190px]">
                      {r.sources.map((src) => (
                        <span
                          key={src}
                          className="px-1.5 py-0.5 rounded bg-paper-subtle border border-ink/10 text-[11px] text-ink-700"
                        >
                          {src}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <StatusBadge status={r.status} size="xs" />
                  </td>
                  <td className="px-4 py-3">
                    {typeof r.confidence === "number" ? (
                      <div className="flex items-center gap-2">
                        <div className="w-14 h-1.5 bg-paper-dim rounded-full overflow-hidden">
                          <div
                            className={`h-full ${
                              r.confidence >= 85
                                ? "bg-contour"
                                : r.confidence >= 65
                                ? "bg-seal"
                                : "bg-alert"
                            }`}
                            style={{ width: `${r.confidence}%` }}
                          />
                        </div>
                        <span className="text-xs font-mono tabular-nums text-ink-700">
                          {r.confidence}%
                        </span>
                      </div>
                    ) : (
                      <span className="text-xs text-ink-500 italic">Not scored</span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-right whitespace-nowrap">
                    <div className="inline-flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setSelectedRecord(r)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-ink-700 hover:text-ink-900 px-2 py-1 rounded border border-ink/15 hover:border-ink/30"
                      >
                        <Eye size={12} />
                        Details
                      </button>
                      <Link
                        to={`/map?parcel=${encodeURIComponent(r.id)}`}
                        aria-label={`Locate ${r.id} on map`}
                        className="inline-flex items-center gap-1 text-xs font-medium text-contour-dark hover:underline px-1.5 py-1"
                      >
                        <MapPin size={12} />
                        Map
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          {paginated.length === 0 && (
            <div className="px-6 py-10 text-center space-y-2">
              <p className="text-sm font-medium text-ink-800">No land records match your filters.</p>
              <p className="text-xs text-ink-500">
                Try clearing the search term or resetting the status/ward filters.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 mt-1 px-3 py-1.5 rounded text-xs font-medium bg-ink-800 text-white hover:bg-ink-700"
              >
                <RotateCcw size={12} />
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-3">
          {paginated.map((r) => (
            <div key={r.id} className="bg-paper-card border border-ink/10 rounded-md p-4 shadow-sm space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <span className="font-mono text-xs font-semibold text-ink-800">{r.id}</span>
                  <p className="text-sm font-medium text-ink-800">
                    {r.village} · Survey {r.surveyNo}
                  </p>
                </div>
                <StatusBadge status={r.status} size="xs" />
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-ink/10">
                <div>
                  <span className="text-ink-500 block">Area</span>
                  <span className="font-mono tabular-nums text-ink-800">
                    {r.areaSqm.toLocaleString()} sqm
                  </span>
                </div>
                <div>
                  <span className="text-ink-500 block">Confidence</span>
                  <span className="font-mono tabular-nums text-ink-800">
                    {typeof r.confidence === "number" ? `${r.confidence}%` : "Not scored"}
                  </span>
                </div>
                <div className="col-span-2">
                  <span className="text-ink-500 block">Sources</span>
                  <span className="text-ink-800">{r.sources.join(", ")}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2 border-t border-ink/10 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedRecord(r)}
                  className="inline-flex items-center gap-1 font-medium text-ink-800"
                >
                  <Eye size={13} />
                  Record details
                </button>
                <Link
                  to={`/map?parcel=${encodeURIComponent(r.id)}`}
                  className="inline-flex items-center gap-1 font-medium text-contour-dark"
                >
                  <MapPin size={13} />
                  Locate on map
                </Link>
              </div>
            </div>
          ))}

          {paginated.length === 0 && (
            <div className="bg-paper-card border border-ink/10 rounded-md p-6 text-center space-y-2">
              <p className="text-sm font-medium text-ink-800">No land records match your filters.</p>
              <button
                type="button"
                onClick={resetFilters}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded text-xs font-medium bg-ink-800 text-white"
              >
                <RotateCcw size={12} />
                Reset filters
              </button>
            </div>
          )}
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-ink-600">
          <p className="tabular-nums">
            Showing <span className="font-semibold text-ink-800">{startIndex}</span>–
            <span className="font-semibold text-ink-800">{endIndex}</span> of{" "}
            <span className="font-semibold text-ink-800">{sorted.length}</span> record
            {sorted.length !== 1 ? "s" : ""}
          </p>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-ink/15 bg-paper-card disabled:opacity-45 disabled:cursor-not-allowed hover:bg-paper-subtle"
            >
              <ChevronLeft size={14} />
              Prev
            </button>
            <span className="px-2 font-mono tabular-nums text-ink-800">
              Page {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded border border-ink/15 bg-paper-card disabled:opacity-45 disabled:cursor-not-allowed hover:bg-paper-subtle"
            >
              Next
              <ChevronRight size={14} />
            </button>
          </div>
        </div>
      </div>

      {/* Record Details Modal */}
      {selectedRecord && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/50"
          role="dialog"
          aria-modal="true"
          aria-label={`Details for ${selectedRecord.id}`}
          onClick={() => setSelectedRecord(null)}
        >
          <div
            className="w-full max-w-lg bg-paper-card border border-ink/15 rounded-md shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-ink/10 bg-paper-subtle flex items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-mono text-base font-semibold text-ink-800">
                    {selectedRecord.id}
                  </h3>
                  <StatusBadge status={selectedRecord.status} size="xs" />
                </div>
                <p className="text-xs text-ink-500 mt-0.5">
                  {selectedRecord.village} · Survey {selectedRecord.surveyNo}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedRecord(null)}
                aria-label="Close record details"
                className="p-1 rounded text-ink-500 hover:text-ink-800 hover:bg-paper-dim"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <dl className="grid grid-cols-2 gap-3 bg-paper-subtle border border-ink/10 rounded p-3">
                <div>
                  <dt className="text-ink-500">Recorded Holder</dt>
                  <dd className="font-medium text-ink-800 mt-0.5">{selectedRecord.owner}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Land Classification</dt>
                  <dd className="font-medium text-ink-800 mt-0.5">{selectedRecord.landType}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Standardized Area</dt>
                  <dd className="font-mono tabular-nums text-ink-800 mt-0.5">
                    {selectedRecord.areaSqm.toLocaleString()} sqm
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-500">Confidence Score</dt>
                  <dd className="font-mono tabular-nums text-ink-800 mt-0.5">
                    {typeof selectedRecord.confidence === "number"
                      ? `${selectedRecord.confidence}% (demo heuristic)`
                      : "Not yet scored"}
                  </dd>
                </div>
                <div>
                  <dt className="text-ink-500">Original CRS</dt>
                  <dd className="font-mono text-ink-800 mt-0.5">{selectedRecord.crsOriginal}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Centroid (WGS 84)</dt>
                  <dd className="font-mono tabular-nums text-ink-800 mt-0.5">
                    {selectedRecord.lat.toFixed(4)}, {selectedRecord.lng.toFixed(4)}
                  </dd>
                </div>
              </dl>

              {selectedRecord.attributes && (
                <div>
                  <p className="font-semibold text-ink-700 mb-1.5">Standardized Attributes</p>
                  <div className="grid grid-cols-2 gap-2 bg-paper-subtle border border-ink/10 rounded p-3">
                    {Object.entries(selectedRecord.attributes).map(([k, v]) => (
                      <div key={k}>
                        <span className="font-mono text-[11px] text-ink-500">{k}: </span>
                        <span className="text-ink-800 font-medium">{String(v)}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {selectedRecord.conflictReason && (
                <div className="bg-alert/10 border border-alert/25 rounded p-3 text-alert-dark">
                  <p className="font-semibold mb-0.5">Conflict Note</p>
                  <p>{selectedRecord.conflictReason}</p>
                </div>
              )}

              <p className="text-[11px] text-ink-500">
                Illustrative demonstration record — boundaries and attributes require official revenue verification before legal reliance.
              </p>

              <div className="flex flex-wrap items-center justify-end gap-2 pt-2 border-t border-ink/10">
                {conflicts.some((c) => c.parcel_id === selectedRecord.id) && (
                  <Link
                    to="/conflicts"
                    className="px-3 py-1.5 rounded border border-alert/30 text-alert-dark hover:bg-alert/10 font-medium"
                  >
                    Inspect Conflicts
                  </Link>
                )}
                <Link
                  to={`/map?parcel=${encodeURIComponent(selectedRecord.id)}`}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded bg-ink-800 text-white hover:bg-ink-700 font-medium"
                >
                  <MapPin size={13} />
                  Open on Map Explorer
                </Link>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
