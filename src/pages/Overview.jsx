import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  CartesianGrid
} from "recharts";
import { ArrowRight, CheckCircle2, AlertTriangle, Clock, Layers, MapPin } from "lucide-react";
import Topbar from "../components/Topbar";
import StatCard from "../components/StatCard";
import StatusBadge from "../components/StatusBadge";
import DemoBanner from "../components/DemoBanner";
import ParcelMap from "../components/ParcelMap";
import { useDemoState } from "../context/DemoStateContext";
import { CONFLICT_CATEGORY_META } from "../data/mockData";

const ACTIVITY_DOT = {
  info: "bg-ink-600",
  conflict: "bg-alert",
  success: "bg-contour"
};

export default function Overview({ onOpenMobileMenu }) {
  const { parcels, conflicts, sources, activityFeed, derivedMetrics } = useDemoState();

  const harmonizedPct = derivedMetrics.totalParcels
    ? Math.round((derivedMetrics.harmonizedCount / derivedMetrics.totalParcels) * 100)
    : 0;

  // Derive conflict distribution directly from active conflicts dataset
  const conflictDistribution = useMemo(() => {
    return Object.entries(CONFLICT_CATEGORY_META).map(([type, meta]) => ({
      type,
      name: meta.shortLabel,
      color: meta.color,
      value: conflicts.filter((c) => c.conflict_type === type).length
    }));
  }, [conflicts]);

  // Derive geographic distribution by ward/village directly from parcels dataset
  const geographicDistribution = useMemo(() => {
    const byVillage = {};
    for (const p of parcels) {
      if (!byVillage[p.village]) {
        byVillage[p.village] = {
          village: p.village,
          harmonized: 0,
          verification: 0,
          conflict: 0,
          total: 0
        };
      }
      byVillage[p.village].total += 1;
      if (p.status === "harmonized") byVillage[p.village].harmonized += 1;
      else if (p.status === "conflict") byVillage[p.village].conflict += 1;
      else byVillage[p.village].verification += 1;
    }
    return Object.values(byVillage);
  }, [parcels]);

  const wardCount = geographicDistribution.length;
  const totalHectares = (derivedMetrics.totalAreaSqm / 10000).toFixed(2);

  return (
    <div>
      <Topbar
        title="Overview"
        subtitle="Multi-source urban land record harmonization summary"
        onOpenMobileMenu={onOpenMobileMenu}
      />

      <div className="px-4 sm:px-6 lg:px-8 py-5 space-y-5 max-w-[1440px]">
        <DemoBanner />

        {/* Derived KPI Summary Row */}
        <section aria-label="Harmonization key metrics" className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          <StatCard
            label="Total Land Parcels"
            value={derivedMetrics.totalParcels.toLocaleString()}
            unit="sample plots"
            icon={MapPin}
            note={`${totalHectares} ha total area across ${wardCount} wards`}
          />
          <StatCard
            label="Harmonized Records"
            value={derivedMetrics.harmonizedCount.toLocaleString()}
            accent="contour"
            icon={CheckCircle2}
            note={`${harmonizedPct}% reconciled · ${derivedMetrics.avgConfidence}% avg. confidence`}
          />
          <StatCard
            label="Requiring Verification"
            value={derivedMetrics.verificationNeededCount.toLocaleString()}
            accent="seal"
            icon={Clock}
            note={`${derivedMetrics.pendingCount} pending review · ${derivedMetrics.unverifiedCount} unverified`}
          />
          <StatCard
            label="Detected Conflicts"
            value={derivedMetrics.openConflicts.toLocaleString()}
            accent="alert"
            icon={AlertTriangle}
            note={`${derivedMetrics.criticalOrHighConflicts} critical/high · ${derivedMetrics.conflictParcelCount} parcels affected`}
          />
        </section>

        {/* Row 2: Spatial Preview + Conflict Distribution */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <section className="xl:col-span-2 bg-paper-card border border-ink/10 rounded-md p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-base font-semibold text-ink-800">
                  Spatial Parcel Distribution Preview
                </h2>
                <p className="text-xs text-ink-500">
                  Illustrative parcel polygons colored by harmonization state ({parcels.length} plots)
                </p>
              </div>
              <Link
                to="/map"
                className="inline-flex items-center gap-1 text-xs font-medium text-contour-dark hover:underline"
              >
                Open Map Explorer
                <ArrowRight size={13} />
              </Link>
            </div>
            <ParcelMap
              records={parcels}
              heightClass="h-[300px] sm:h-[340px]"
              showControls={false}
              showLegend={true}
            />
          </section>

          <section className="bg-paper-card border border-ink/10 rounded-md p-4 shadow-sm flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between gap-2 mb-1">
                <h2 className="font-display text-base font-semibold text-ink-800">
                  Conflict Distribution
                </h2>
                <Link to="/conflicts" className="text-xs font-medium text-contour-dark hover:underline">
                  Review queue →
                </Link>
              </div>
              <p className="text-xs text-ink-500 mb-3">
                Breakdown across {conflicts.length} detected cross-source conflicts
              </p>

              <div className="h-[190px] w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={conflictDistribution}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={48}
                      outerRadius={76}
                      paddingAngle={2}
                      isAnimationActive={false}
                    >
                      {conflictDistribution.map((entry) => (
                        <Cell key={entry.type} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(val, name) => [`${val} conflict${val !== 1 ? "s" : ""}`, name]}
                      contentStyle={{
                        fontSize: "12px",
                        borderRadius: "6px",
                        borderColor: "rgba(16,27,45,0.15)"
                      }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <ul className="mt-2 pt-3 border-t border-ink/10 space-y-2">
              {conflictDistribution.map((c) => {
                const pct = conflicts.length ? Math.round((c.value / conflicts.length) * 100) : 0;
                return (
                  <li key={c.type} className="flex items-center justify-between text-xs gap-2">
                    <span className="flex items-center gap-2 text-ink-700 min-w-0">
                      <span
                        className="w-2.5 h-2.5 rounded-sm shrink-0"
                        style={{ backgroundColor: c.color }}
                        aria-hidden="true"
                      />
                      <span className="truncate">{c.name}</span>
                    </span>
                    <span className="font-mono tabular-nums text-ink-800 shrink-0">
                      {c.value} <span className="text-ink-500">({pct}%)</span>
                    </span>
                  </li>
                );
              })}
            </ul>
          </section>
        </div>

        {/* Row 3: Geographic Distribution by Ward + Recent Activity */}
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
          <section className="xl:col-span-2 bg-paper-card border border-ink/10 rounded-md p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
              <div>
                <h2 className="font-display text-base font-semibold text-ink-800">
                  Geographic Distribution by Ward / Village
                </h2>
                <p className="text-xs text-ink-500">
                  Parcel harmonization state grouped by urban survey ward
                </p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-ink-600">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-contour" /> Harmonized
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-seal" /> Needs Verification
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-sm bg-alert" /> Conflict
                </span>
              </div>
            </div>

            <div className="h-[240px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={geographicDistribution} margin={{ top: 8, right: 12, left: -16, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="rgba(16,27,45,0.08)" />
                  <XAxis
                    dataKey="village"
                    tick={{ fontSize: 11, fill: "#26385A" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    allowDecimals={false}
                    tick={{ fontSize: 11, fill: "#26385A" }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      fontSize: "12px",
                      borderRadius: "6px",
                      borderColor: "rgba(16,27,45,0.15)"
                    }}
                  />
                  <Bar
                    dataKey="harmonized"
                    name="Harmonized"
                    stackId="ward"
                    fill="#2E6F6F"
                    isAnimationActive={false}
                    barSize={32}
                  />
                  <Bar
                    dataKey="verification"
                    name="Needs Verification"
                    stackId="ward"
                    fill="#B08D3E"
                    isAnimationActive={false}
                    barSize={32}
                  />
                  <Bar
                    dataKey="conflict"
                    name="Conflict"
                    stackId="ward"
                    fill="#B54834"
                    radius={[3, 3, 0, 0]}
                    isAnimationActive={false}
                    barSize={32}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </section>

          <section className="bg-paper-card border border-ink/10 rounded-md p-4 shadow-sm">
            <div className="flex items-center justify-between gap-2 mb-3">
              <h2 className="font-display text-base font-semibold text-ink-800">
                Recent Processing Activity
              </h2>
              <span className="text-[11px] font-mono text-ink-500">Demo log</span>
            </div>
            <ul className="space-y-3">
              {activityFeed.slice(0, 5).map((a) => (
                <li key={a.id} className="flex gap-2.5 text-xs pb-2.5 border-b border-ink/5 last:border-0 last:pb-0">
                  <span
                    className={`mt-1.5 w-2 h-2 rounded-full shrink-0 ${ACTIVITY_DOT[a.kind] || ACTIVITY_DOT.info}`}
                    aria-hidden="true"
                  />
                  <div className="min-w-0">
                    <p className="text-ink-800 leading-snug">{a.text}</p>
                    <p className="text-[11px] text-ink-500 font-mono mt-0.5">{a.time}</p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        </div>

        {/* Row 4: Data Source Summary */}
        <section className="bg-paper-card border border-ink/10 rounded-md p-4 shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-3">
            <div className="flex items-center gap-2">
              <Layers size={16} className="text-ink-600" aria-hidden="true" />
              <h2 className="font-display text-base font-semibold text-ink-800">
                Data Source Summary ({sources.length} Demo Feeds)
              </h2>
            </div>
            <Link to="/sources" className="text-xs font-medium text-contour-dark hover:underline">
              Inspect data sources →
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3">
            {sources.map((s) => {
              const linkedCount = parcels.filter((p) => p.sources.includes(s.shortName)).length;
              return (
                <div
                  key={s.id}
                  className="border border-ink/10 bg-paper-subtle rounded p-3 flex flex-col justify-between gap-2"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-ink/5 text-ink-700">
                        {s.format}
                      </span>
                      <StatusBadge status={s.status} size="xs" />
                    </div>
                    <p className="text-sm font-medium text-ink-800 leading-snug mt-1.5">{s.name}</p>
                    <p className="text-[11px] text-ink-500 mt-0.5 truncate">{s.coordSystem}</p>
                  </div>

                  <div className="pt-2 border-t border-ink/10 flex items-center justify-between text-[11px] text-ink-600 font-mono tabular-nums">
                    <span>{linkedCount} sample plots</span>
                    <span className="text-ink-500">Batch: {s.records.toLocaleString()}</span>
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </div>
  );
}
