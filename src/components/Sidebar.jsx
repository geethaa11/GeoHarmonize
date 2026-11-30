import { useEffect } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutGrid,
  Map,
  Layers,
  Table2,
  AlertTriangle,
  Compass,
  PanelLeftClose,
  PanelLeftOpen,
  X
} from "lucide-react";
import { useDemoState } from "../context/DemoStateContext";

const LINKS = [
  { to: "/", label: "Overview", icon: LayoutGrid, end: true },
  { to: "/map", label: "Map Explorer", icon: Map },
  { to: "/sources", label: "Data Sources", icon: Layers },
  { to: "/records", label: "Land Records", icon: Table2 },
  { to: "/conflicts", label: "Conflicts", icon: AlertTriangle, showCount: true }
];

function SidebarContent({ collapsed, onToggleCollapse, onNavigate, isMobile, openConflicts }) {
  return (
    <div className="flex flex-col h-full bg-ink-800 text-paper select-none">
      {/* Brand header */}
      <div
        className={`flex items-center border-b border-white/10 h-16 shrink-0 ${
          collapsed && !isMobile ? "justify-center px-2" : "justify-between px-4"
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded bg-ink-700 border border-seal/40 flex items-center justify-center shrink-0">
            <Compass size={18} className="text-seal-light" strokeWidth={1.75} aria-hidden="true" />
          </div>
          {(!collapsed || isMobile) && (
            <div className="leading-tight min-w-0">
              <p className="font-display font-semibold tracking-wide text-[15px] text-white truncate">
                GeoDesk
              </p>
              <p className="text-[11px] text-white/55 font-mono truncate">GeoHarmonize · SIH26013</p>
            </div>
          )}
        </div>

        {isMobile ? (
          <button
            type="button"
            onClick={onNavigate}
            aria-label="Close navigation menu"
            className="p-1.5 rounded text-white/70 hover:text-white hover:bg-white/10"
          >
            <X size={18} />
          </button>
        ) : (
          !collapsed && (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Collapse sidebar"
              title="Collapse sidebar"
              className="p-1.5 rounded text-white/60 hover:text-white hover:bg-white/10 transition-colors"
            >
              <PanelLeftClose size={16} />
            </button>
          )
        )}
      </div>

      {/* Expand button when collapsed */}
      {collapsed && !isMobile && (
        <div className="flex justify-center pt-3">
          <button
            type="button"
            onClick={onToggleCollapse}
            aria-label="Expand sidebar"
            title="Expand sidebar"
            className="p-2 rounded text-white/60 hover:text-white hover:bg-white/10 transition-colors"
          >
            <PanelLeftOpen size={16} />
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav aria-label="Main navigation" className="flex-1 px-2.5 py-4 space-y-1 overflow-y-auto">
        {LINKS.map(({ to, label, icon: Icon, end, showCount }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            title={collapsed && !isMobile ? label : undefined}
            className={({ isActive }) =>
              `group relative flex items-center gap-3 rounded px-3 py-2.5 text-sm transition-colors ${
                collapsed && !isMobile ? "justify-center px-2" : ""
              } ${
                isActive
                  ? "bg-white/12 text-white font-medium border-l-2 border-seal-light"
                  : "text-white/70 hover:text-white hover:bg-white/5 border-l-2 border-transparent"
              }`
            }
          >
            <Icon size={17} strokeWidth={1.75} className="shrink-0" aria-hidden="true" />
            {(!collapsed || isMobile) && <span className="flex-1 truncate">{label}</span>}
            {showCount && openConflicts > 0 && (
              <span
                className={`font-mono text-[11px] px-1.5 py-0.5 rounded bg-alert text-white tabular-nums ${
                  collapsed && !isMobile ? "absolute top-1 right-1 text-[9px] px-1 py-0" : ""
                }`}
              >
                {openConflicts}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer metadata */}
      {(!collapsed || isMobile) && (
        <div className="px-4 py-3.5 border-t border-white/10 space-y-1.5 text-[11px] text-white/55">
          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded bg-seal/20 border border-seal/30 text-seal-light font-mono text-[10px] uppercase tracking-wider">
            Demo Environment
          </div>
          <p className="font-mono leading-relaxed text-white/45">
            Urban Land Record Harmonization
            <br />
            Theme: Disaster Management
          </p>
        </div>
      )}
    </div>
  );
}

export default function Sidebar({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) {
  const { derivedMetrics } = useDemoState();

  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(e) {
      if (e.key === "Escape") onCloseMobile();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, onCloseMobile]);

  return (
    <>
      {/* Desktop persistent sidebar */}
      <aside
        className={`hidden md:flex flex-col shrink-0 h-screen sticky top-0 border-r border-ink-900/20 transition-[width] duration-150 ${
          collapsed ? "w-[68px]" : "w-60"
        }`}
      >
        <SidebarContent
          collapsed={collapsed}
          onToggleCollapse={onToggleCollapse}
          isMobile={false}
          openConflicts={derivedMetrics.openConflicts}
        />
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden flex" role="dialog" aria-modal="true" aria-label="Navigation menu">
          <div
            className="fixed inset-0 bg-ink-900/50"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <aside className="relative w-64 max-w-[82vw] h-full shadow-xl z-10">
            <SidebarContent
              collapsed={false}
              onNavigate={onCloseMobile}
              isMobile={true}
              openConflicts={derivedMetrics.openConflicts}
            />
          </aside>
        </div>
      )}
    </>
  );
}
