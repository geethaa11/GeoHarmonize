import { useEffect, useMemo, useState } from "react";
import { UploadCloud, FileText, Eye, X, Info, Search } from "lucide-react";
import Topbar from "../components/Topbar";
import StatusBadge from "../components/StatusBadge";
import DemoBanner from "../components/DemoBanner";
import { useDemoState } from "../context/DemoStateContext";

function formatDate(iso) {
  return new Date(iso).toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function DataSources({ onOpenMobileMenu }) {
  const { sources, parcels } = useDemoState();

  const [dragOver, setDragOver] = useState(false);
  const [inspectedFile, setInspectedFile] = useState(null);
  const [selectedSource, setSelectedSource] = useState(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [search, setSearch] = useState("");

  useEffect(() => {
    if (!selectedSource) return;
    function onKey(e) {
      if (e.key === "Escape") setSelectedSource(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selectedSource]);

  const filteredSources = useMemo(() => {
    const q = search.trim().toLowerCase();
    return sources.filter((s) => {
      if (statusFilter !== "all" && s.status !== statusFilter) return false;
      if (q) {
        const hay = `${s.name} ${s.type} ${s.format} ${s.coordSystem}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [sources, statusFilter, search]);

  function inspectLocalFile(file) {
    if (!file) return;
    const ext = file.name.split(".").pop()?.toLowerCase() || "";
    const baseInfo = {
      name: file.name,
      size: formatBytes(file.size),
      extension: ext.toUpperCase() || "UNKNOWN",
      summary: "",
      fields: []
    };

    if (ext === "geojson" || ext === "json") {
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (Array.isArray(parsed?.features)) {
            const firstProps = Object.keys(parsed.features[0]?.properties || {});
            setInspectedFile({
              ...baseInfo,
              summary: `Client-side GeoJSON preview: ${parsed.features.length} feature(s) detected.`,
              fields: firstProps.slice(0, 8)
            });
          } else if (Array.isArray(parsed)) {
            const firstKeys = Object.keys(parsed[0] || {});
            setInspectedFile({
              ...baseInfo,
              summary: `Client-side JSON preview: ${parsed.length} record(s) detected.`,
              fields: firstKeys.slice(0, 8)
            });
          } else {
            setInspectedFile({
              ...baseInfo,
              summary: "Valid JSON object detected locally. Schema not ingested in static demo mode."
            });
          }
        } catch {
          setInspectedFile({
            ...baseInfo,
            summary: "Could not parse file as valid JSON/GeoJSON locally."
          });
        }
      };
      reader.readAsText(file.slice(0, 512 * 1024));
      return;
    }

    if (ext === "csv") {
      const reader = new FileReader();
      reader.onload = () => {
        const text = String(reader.result || "");
        const lines = text.split(/\r?\n/).filter((l) => l.trim().length > 0);
        const headers = lines[0] ? lines[0].split(",").map((h) => h.trim()).filter(Boolean) : [];
        setInspectedFile({
          ...baseInfo,
          summary: `Client-side CSV preview: ${Math.max(0, lines.length - 1)} data row(s) sampled.`,
          fields: headers.slice(0, 8)
        });
      };
      reader.readAsText(file.slice(0, 256 * 1024));
      return;
    }

    setInspectedFile({
      ...baseInfo,
      summary:
        "Binary/XML geospatial files require the Python ETL module (`etl/pipeline.py`) for GDAL/GeoPandas parsing. No server ingestion occurs in this static demo."
    });
  }

  function handleDrop(e) {
    e.preventDefault();
    setDragOver(false);
    inspectLocalFile(e.dataTransfer.files?.[0]);
  }

  function handleSelect(e) {
    inspectLocalFile(e.target.files?.[0]);
    e.target.value = "";
  }

  return (
    <div>
      <Topbar
        title="Data Sources"
        subtitle="Multi-source dataset inventory, coordinate reference metadata, and ingestion preview"
        onOpenMobileMenu={onOpenMobileMenu}
      />

      <div className="px-4 sm:px-6 lg:px-8 py-5 space-y-5 max-w-[1440px]">
        <DemoBanner message="Source metrics reflect illustrative demo feeds. File ingestion into PostGIS is disabled in this static frontend demonstration." />

        {/* Demonstration Upload / Local File Inspector */}
        <section
          aria-label="Demonstration file ingestion preview"
          className="bg-paper-card border border-ink/10 rounded-md p-4 shadow-sm space-y-3"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="font-display text-base font-semibold text-ink-800">
                Dataset Ingestion Preview
              </h2>
              <p className="text-xs text-ink-500">
                Inspect a local GeoJSON, CSV, Shapefile, GeoTIFF, or XML file header locally
              </p>
            </div>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded text-[11px] font-mono bg-ink/5 text-ink-700 border border-ink/15">
              <Info size={12} />
              Demo Preview Only · No Backend Upload
            </span>
          </div>

          <div
            onDragOver={(e) => {
              e.preventDefault();
              setDragOver(true);
            }}
            onDragLeave={() => setDragOver(false)}
            onDrop={handleDrop}
            className={`border-2 border-dashed rounded-md p-6 text-center transition-colors ${
              dragOver ? "border-contour bg-contour/5" : "border-ink/15 bg-paper-subtle"
            }`}
          >
            {inspectedFile ? (
              <div className="max-w-lg mx-auto space-y-2.5 text-left bg-paper-card border border-ink/10 rounded p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <FileText size={18} className="text-contour shrink-0" />
                    <div className="min-w-0">
                      <p className="text-sm font-medium text-ink-800 truncate">{inspectedFile.name}</p>
                      <p className="text-[11px] font-mono text-ink-500">
                        {inspectedFile.extension} · {inspectedFile.size}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => setInspectedFile(null)}
                    className="text-xs text-alert-dark hover:underline shrink-0"
                  >
                    Clear preview
                  </button>
                </div>

                <p className="text-xs text-ink-700 leading-relaxed">{inspectedFile.summary}</p>

                {inspectedFile.fields.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {inspectedFile.fields.map((f) => (
                      <span
                        key={f}
                        className="px-2 py-0.5 rounded bg-paper-subtle border border-ink/10 font-mono text-[11px] text-ink-700"
                      >
                        {f}
                      </span>
                    ))}
                  </div>
                )}

                <div className="pt-2 border-t border-ink/10 flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[11px] text-ink-500">
                    Backend ingestion endpoint unavailable in static demo.
                  </span>
                  <button
                    type="button"
                    disabled
                    title="Requires live FastAPI + ETL backend"
                    className="px-3 py-1 rounded text-xs font-medium bg-ink/10 text-ink-500 cursor-not-allowed"
                  >
                    Submit to ETL (Unavailable in Demo)
                  </button>
                </div>
              </div>
            ) : (
              <label className="flex flex-col items-center gap-1.5 cursor-pointer">
                <UploadCloud size={26} className="text-ink-500" aria-hidden="true" />
                <p className="text-sm text-ink-800 font-medium">
                  Drop a GeoJSON, CSV, SHP, GeoTIFF, or XML file to inspect locally
                </p>
                <p className="text-xs text-ink-500">
                  or click to browse · client-side preview only (no server upload)
                </p>
                <input
                  type="file"
                  accept=".geojson,.json,.csv,.shp,.tif,.tiff,.xml"
                  className="hidden"
                  onChange={handleSelect}
                />
              </label>
            )}
          </div>
        </section>

        {/* Filter Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative flex-1 min-w-[220px] max-w-md">
            <Search
              size={14}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500"
              aria-hidden="true"
            />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter sources by name, format, or CRS..."
              aria-label="Filter data sources"
              className="w-full pl-8 pr-3 py-1.5 text-sm bg-paper-card border border-ink/15 rounded outline-none focus:border-contour"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {["all", "harmonized", "pending", "conflict"].map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-2.5 py-1 rounded text-xs font-medium border capitalize transition-colors ${
                  statusFilter === st
                    ? "bg-ink-800 text-white border-ink-800"
                    : "bg-paper-card text-ink-700 border-ink/15 hover:border-ink/30"
                }`}
              >
                {st === "all" ? "All Sources" : st}
              </button>
            ))}
          </div>
        </div>

        {/* Desktop & Tablet Responsive Table */}
        <div className="hidden md:block bg-paper-card border border-ink/10 rounded-md shadow-sm overflow-x-auto">
          <table className="w-full text-sm min-w-[780px]">
            <thead>
              <tr className="text-left text-[11px] uppercase tracking-wider text-ink-500 border-b border-ink/10 bg-paper-subtle">
                <th className="px-4 py-3 font-semibold">Source & Dataset Type</th>
                <th className="px-4 py-3 font-semibold">Format</th>
                <th className="px-4 py-3 font-semibold">Native CRS</th>
                <th className="px-4 py-3 font-semibold text-right">Records (Demo Batch)</th>
                <th className="px-4 py-3 font-semibold">Last Updated</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold text-right">Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-ink/5">
              {filteredSources.map((s) => {
                const sampleCount = parcels.filter((p) => p.sources.includes(s.shortName)).length;
                return (
                  <tr key={s.id} className="hover:bg-paper-subtle/70 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-ink-800">{s.name}</p>
                      <p className="text-xs text-ink-500">{s.type}</p>
                    </td>
                    <td className="px-4 py-3">
                      <span className="font-mono text-xs px-2 py-0.5 rounded bg-ink/5 text-ink-700">
                        {s.format}
                      </span>
                    </td>
                    <td className="px-4 py-3 font-mono text-xs text-ink-600">{s.coordSystem}</td>
                    <td className="px-4 py-3 text-right font-mono tabular-nums text-ink-800">
                      <div>{s.records.toLocaleString()}</div>
                      <div className="text-[11px] text-ink-500">{sampleCount} active samples</div>
                    </td>
                    <td className="px-4 py-3 text-xs text-ink-600 whitespace-nowrap">
                      {formatDate(s.lastSync)}
                    </td>
                    <td className="px-4 py-3">
                      <StatusBadge status={s.status} size="xs" />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedSource(s)}
                        className="inline-flex items-center gap-1 text-xs font-medium text-contour-dark hover:underline"
                      >
                        <Eye size={13} />
                        Inspect
                      </button>
                    </td>
                  </tr>
                );
              })}
              {filteredSources.length === 0 && (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-sm text-ink-500">
                    No data sources match your filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Mobile Card View */}
        <div className="md:hidden space-y-3">
          {filteredSources.map((s) => (
            <div key={s.id} className="bg-paper-card border border-ink/10 rounded-md p-4 shadow-sm space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="font-medium text-sm text-ink-800">{s.name}</p>
                  <p className="text-xs text-ink-500">{s.type}</p>
                </div>
                <StatusBadge status={s.status} size="xs" />
              </div>
              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-ink/10">
                <div>
                  <span className="text-ink-500 block">Format</span>
                  <span className="font-mono text-ink-800">{s.format}</span>
                </div>
                <div>
                  <span className="text-ink-500 block">Batch Records</span>
                  <span className="font-mono tabular-nums text-ink-800">{s.records.toLocaleString()}</span>
                </div>
                <div className="col-span-2">
                  <span className="text-ink-500 block">Coordinate System</span>
                  <span className="font-mono text-ink-800">{s.coordSystem}</span>
                </div>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-ink/10 text-xs">
                <span className="text-ink-500">{formatDate(s.lastSync)}</span>
                <button
                  type="button"
                  onClick={() => setSelectedSource(s)}
                  className="inline-flex items-center gap-1 font-medium text-contour-dark"
                >
                  <Eye size={13} />
                  Inspect
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Source Detail Modal */}
      {selectedSource && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-ink-900/50"
          role="dialog"
          aria-modal="true"
          aria-label={`Source details for ${selectedSource.name}`}
          onClick={() => setSelectedSource(null)}
        >
          <div
            className="w-full max-w-lg bg-paper-card border border-ink/15 rounded-md shadow-xl overflow-hidden"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="px-5 py-3.5 border-b border-ink/10 bg-paper-subtle flex items-center justify-between gap-2">
              <div className="min-w-0">
                <h3 className="font-display text-base font-semibold text-ink-800 truncate">
                  {selectedSource.name}
                </h3>
                <p className="text-xs text-ink-500">{selectedSource.type}</p>
              </div>
              <button
                type="button"
                onClick={() => setSelectedSource(null)}
                aria-label="Close source details"
                className="p-1 rounded text-ink-500 hover:text-ink-800 hover:bg-paper-dim"
              >
                <X size={17} />
              </button>
            </div>

            <div className="p-5 space-y-4 text-xs">
              <div className="flex items-center justify-between">
                <StatusBadge status={selectedSource.status} />
                <span className="font-mono text-ink-500">ID: {selectedSource.id}</span>
              </div>

              <dl className="grid grid-cols-2 gap-3 bg-paper-subtle border border-ink/10 rounded p-3">
                <div>
                  <dt className="text-ink-500">Format</dt>
                  <dd className="font-mono font-medium text-ink-800 mt-0.5">{selectedSource.format}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Last Sync (Demo)</dt>
                  <dd className="font-medium text-ink-800 mt-0.5">{formatDate(selectedSource.lastSync)}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Source CRS</dt>
                  <dd className="font-mono text-ink-800 mt-0.5">{selectedSource.coordSystem}</dd>
                </div>
                <div>
                  <dt className="text-ink-500">Standardized Target</dt>
                  <dd className="font-mono text-ink-800 mt-0.5">{selectedSource.targetCrs}</dd>
                </div>
              </dl>

              <div>
                <p className="font-semibold text-ink-700 mb-1">ETL Standardization Notes</p>
                <p className="text-ink-600 leading-relaxed">{selectedSource.notes}</p>
              </div>

              <div>
                <p className="font-semibold text-ink-700 mb-1.5">Mapped Source Fields</p>
                <div className="flex flex-wrap gap-1.5">
                  {selectedSource.schemaFields.map((field) => (
                    <span
                      key={field}
                      className="px-2 py-0.5 rounded bg-paper-subtle border border-ink/10 font-mono text-[11px] text-ink-700"
                    >
                      {field}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
