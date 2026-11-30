import { Fragment, useEffect, useMemo, useRef, useState } from "react";
import {
  MapContainer,
  TileLayer,
  Polygon,
  CircleMarker,
  Popup,
  useMap
} from "react-leaflet";
import L from "leaflet";
import { Layers, Maximize2, ChevronDown, ChevronUp } from "lucide-react";
import { PARCEL_STATUS_META } from "../data/mockData";
import StatusBadge from "./StatusBadge";

const BASE_LAYERS = {
  carto: {
    id: "carto",
    label: "Cartographic Muted (OSM)",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    className: "basemap-muted"
  },
  osm: {
    id: "osm",
    label: "OpenStreetMap Standard",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "&copy; OpenStreetMap contributors",
    className: ""
  },
  satellite: {
    id: "satellite",
    label: "Satellite Imagery (Esri)",
    url: "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}",
    attribution: "Tiles &copy; Esri",
    className: ""
  }
};

function getBoundsFromRecords(records) {
  const points = [];
  for (const r of records) {
    if (Array.isArray(r.polygon) && r.polygon.length > 0) {
      for (const pt of r.polygon) points.push(pt);
    } else if (typeof r.lat === "number" && typeof r.lng === "number") {
      points.push([r.lat, r.lng]);
    }
  }
  if (points.length === 0) return null;
  return L.latLngBounds(points);
}

function MapViewportController({ records, selectedParcelId, fitTrigger, containerRef }) {
  const map = useMap();

  // Keep Leaflet tiles synced when container size changes (e.g., sidebar collapse/expand)
  useEffect(() => {
    const el = containerRef?.current;
    if (!el || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => {
      map.invalidateSize({ animate: false });
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [map, containerRef]);

  // Fit bounds when records change or user clicks Fit All
  useEffect(() => {
    if (selectedParcelId) return;
    const bounds = getBoundsFromRecords(records);
    if (bounds && bounds.isValid()) {
      map.fitBounds(bounds, { padding: [28, 28], maxZoom: 15, animate: false });
    }
  }, [records, fitTrigger, map, selectedParcelId]);

  // Pan/zoom to selected parcel
  useEffect(() => {
    if (!selectedParcelId) return;
    const target = records.find((r) => r.id === selectedParcelId);
    if (!target) return;

    if (Array.isArray(target.polygon) && target.polygon.length > 0) {
      const b = L.latLngBounds(target.polygon);
      if (b.isValid()) {
        map.fitBounds(b, { padding: [64, 64], maxZoom: 17, animate: true, duration: 0.4 });
        return;
      }
    }
    if (typeof target.lat === "number" && typeof target.lng === "number") {
      map.setView([target.lat, target.lng], 16, { animate: true });
    }
  }, [selectedParcelId, records, map]);

  return null;
}

export default function ParcelMap({
  records = [],
  selectedParcelId = null,
  onSelectParcel,
  heightClass = "h-[360px]",
  showControls = true,
  showLegend = true
}) {
  const containerRef = useRef(null);
  const [baseLayer, setBaseLayer] = useState("carto");
  const [layersOpen, setLayersOpen] = useState(false);
  const [legendOpen, setLegendOpen] = useState(true);
  const [showBoundaries, setShowBoundaries] = useState(true);
  const [showCentroids, setShowCentroids] = useState(false);
  const [highlightConflicts, setHighlightConflicts] = useState(true);
  const [fitTrigger, setFitTrigger] = useState(0);

  const defaultCenter = useMemo(() => {
    if (!records.length) return [13.1, 80.21];
    return [
      records.reduce((s, r) => s + r.lat, 0) / records.length,
      records.reduce((s, r) => s + r.lng, 0) / records.length
    ];
  }, [records]);

  const activeTile = BASE_LAYERS[baseLayer] || BASE_LAYERS.carto;

  function handleFitAll() {
    if (onSelectParcel) onSelectParcel(null);
    setFitTrigger((n) => n + 1);
  }

  return (
    <div
      ref={containerRef}
      className={`relative w-full ${heightClass} rounded-md overflow-hidden border border-ink/15 bg-paper-dim`}
    >
      <MapContainer
        center={defaultCenter}
        zoom={13}
        scrollWheelZoom={true}
        className="w-full h-full"
      >
        <TileLayer
          key={activeTile.id}
          attribution={activeTile.attribution}
          url={activeTile.url}
          className={activeTile.className}
        />

        <MapViewportController
          records={records}
          selectedParcelId={selectedParcelId}
          fitTrigger={fitTrigger}
          containerRef={containerRef}
        />

        {records.map((r) => {
          const meta = PARCEL_STATUS_META[r.status] || PARCEL_STATUS_META.unverified;
          const isSelected = r.id === selectedParcelId;
          const isConflictHighlight = highlightConflicts && r.status === "conflict";

          const pathOptions = {
            color: isSelected ? "#101B2D" : meta.color,
            fillColor: meta.fillColor,
            fillOpacity: isSelected ? 0.52 : meta.fillOpacity,
            weight: isSelected ? 3.5 : isConflictHighlight ? 2.5 : meta.weight,
            dashArray: isSelected ? undefined : meta.dashArray
          };

          const popupContent = (
            <Popup>
              <div className="font-body text-xs space-y-1.5 min-w-[200px]">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-ink-800">{r.id}</span>
                  <StatusBadge status={r.status} size="xs" />
                </div>
                <p className="text-ink-800 font-medium">
                  {r.village} · Survey {r.surveyNo}
                </p>
                <p className="text-ink-500">
                  {r.landType} · {r.areaSqm.toLocaleString()} sqm
                </p>
                <p className="text-ink-500">
                  Owner: <span className="text-ink-800">{r.owner}</span>
                </p>
                {r.conflictReason && (
                  <p className="text-alert-dark bg-alert/10 px-2 py-1 rounded text-[11px] leading-snug">
                    {r.conflictReason}
                  </p>
                )}
                <p className="text-[10px] text-ink-500/80 border-t border-ink/10 pt-1">
                  Illustrative demo boundary — not a legal survey.
                </p>
              </div>
            </Popup>
          );

          return (
            <Fragment key={r.id}>
              {showBoundaries && Array.isArray(r.polygon) && r.polygon.length > 0 && (
                <Polygon
                  positions={r.polygon}
                  pathOptions={pathOptions}
                  eventHandlers={{
                    click: () => onSelectParcel && onSelectParcel(r.id)
                  }}
                >
                  {popupContent}
                </Polygon>
              )}

              {(showCentroids || !showBoundaries) && (
                <CircleMarker
                  center={[r.lat, r.lng]}
                  radius={isSelected ? 7 : showBoundaries ? 4.5 : 8}
                  pathOptions={{
                    color: isSelected ? "#101B2D" : "#FFFFFF",
                    fillColor: meta.color,
                    fillOpacity: 0.95,
                    weight: isSelected ? 2.5 : 1.5
                  }}
                  eventHandlers={{
                    click: () => onSelectParcel && onSelectParcel(r.id)
                  }}
                >
                  {!showBoundaries && popupContent}
                </CircleMarker>
              )}
            </Fragment>
          );
        })}
      </MapContainer>

      {/* Top-right Map Controls: Fit Extent + Layer Control */}
      {showControls && (
        <div className="absolute top-3 right-3 z-[400] flex flex-col items-end gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={handleFitAll}
              title="Fit all visible parcels"
              className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded bg-paper-card/95 border border-ink/15 shadow-sm text-xs font-medium text-ink-800 hover:bg-paper-subtle transition-colors"
            >
              <Maximize2 size={13} />
              <span className="hidden sm:inline">Fit Extent</span>
            </button>

            <button
              type="button"
              onClick={() => setLayersOpen((v) => !v)}
              aria-expanded={layersOpen}
              aria-label="Toggle map layers"
              className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded border shadow-sm text-xs font-medium transition-colors ${
                layersOpen
                  ? "bg-ink-800 text-white border-ink-800"
                  : "bg-paper-card/95 text-ink-800 border-ink/15 hover:bg-paper-subtle"
              }`}
            >
              <Layers size={13} />
              <span>Layers</span>
            </button>
          </div>

          {layersOpen && (
            <div className="w-56 bg-paper-card border border-ink/15 rounded-md shadow-lg p-3 text-xs space-y-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-500 mb-1.5">
                  Base Map
                </p>
                <div className="space-y-1">
                  {Object.values(BASE_LAYERS).map((layer) => (
                    <label
                      key={layer.id}
                      className="flex items-center gap-2 cursor-pointer text-ink-800 py-0.5"
                    >
                      <input
                        type="radio"
                        name="baselayer"
                        checked={baseLayer === layer.id}
                        onChange={() => setBaseLayer(layer.id)}
                        className="accent-contour"
                      />
                      <span>{layer.label}</span>
                    </label>
                  ))}
                </div>
              </div>

              <div className="border-t border-ink/10 pt-2">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-500 mb-1.5">
                  Overlays
                </p>
                <div className="space-y-1">
                  <label className="flex items-center gap-2 cursor-pointer text-ink-800 py-0.5">
                    <input
                      type="checkbox"
                      checked={showBoundaries}
                      onChange={(e) => setShowBoundaries(e.target.checked)}
                      className="accent-contour"
                    />
                    <span>Parcel Boundaries</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-ink-800 py-0.5">
                    <input
                      type="checkbox"
                      checked={showCentroids}
                      onChange={(e) => setShowCentroids(e.target.checked)}
                      className="accent-contour"
                    />
                    <span>Parcel Centroids</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer text-ink-800 py-0.5">
                    <input
                      type="checkbox"
                      checked={highlightConflicts}
                      onChange={(e) => setHighlightConflicts(e.target.checked)}
                      className="accent-contour"
                    />
                    <span>Emphasize Conflicts</span>
                  </label>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* Bottom-left Map Legend */}
      {showLegend && (
        <div className="absolute bottom-3 left-3 z-[400] bg-paper-card/95 border border-ink/15 rounded-md shadow-sm text-[11px] max-w-[230px]">
          <button
            type="button"
            onClick={() => setLegendOpen((v) => !v)}
            className="w-full flex items-center justify-between gap-3 px-2.5 py-1.5 font-semibold text-ink-800"
          >
            <span className="uppercase tracking-wider text-[10px] text-ink-600">Parcel Legend</span>
            {legendOpen ? <ChevronDown size={13} /> : <ChevronUp size={13} />}
          </button>

          {legendOpen && (
            <ul className="px-2.5 pb-2 space-y-1 border-t border-ink/10 pt-1.5">
              {Object.entries(PARCEL_STATUS_META).map(([key, meta]) => (
                <li key={key} className="flex items-center gap-2 text-ink-700">
                  <span
                    className="w-3.5 h-2.5 rounded-sm shrink-0"
                    style={{
                      backgroundColor: meta.fillColor,
                      opacity: 0.75,
                      border: `1.5px ${meta.dashArray ? "dashed" : "solid"} ${meta.color}`
                    }}
                    aria-hidden="true"
                  />
                  <span className="truncate">{meta.label}</span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {/* Empty state if filter matches 0 parcels */}
      {records.length === 0 && (
        <div className="absolute inset-0 z-[401] flex items-center justify-center bg-paper/80 pointer-events-none">
          <div className="bg-paper-card border border-ink/15 rounded-md px-4 py-3 text-center shadow-sm">
            <p className="text-sm font-medium text-ink-800">No parcels match current filters</p>
            <p className="text-xs text-ink-500 mt-0.5">Adjust status, village, or search filters.</p>
          </div>
        </div>
      )}
    </div>
  );
}
