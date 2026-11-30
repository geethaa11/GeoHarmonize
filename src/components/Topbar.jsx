import { useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Search, Bell, Menu, MapPin, X, CheckCheck } from "lucide-react";
import { useDemoState } from "../context/DemoStateContext";
import StatusBadge from "./StatusBadge";

export default function Topbar({ title, subtitle, onOpenMobileMenu }) {
  const navigate = useNavigate();
  const { parcels, activityFeed, notificationsRead, setNotificationsRead } = useDemoState();

  const [searchTerm, setSearchTerm] = useState("");
  const [searchFocused, setSearchFocused] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);

  const searchRef = useRef(null);
  const notifRef = useRef(null);

  const searchResults = useMemo(() => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return [];
    return parcels
      .filter(
        (p) =>
          p.id.toLowerCase().includes(q) ||
          p.surveyNo.toLowerCase().includes(q) ||
          p.village.toLowerCase().includes(q) ||
          p.owner.toLowerCase().includes(q)
      )
      .slice(0, 6);
  }, [searchTerm, parcels]);

  useEffect(() => {
    function handleOutside(e) {
      if (searchRef.current && !searchRef.current.contains(e.target)) {
        setSearchFocused(false);
      }
      if (notifRef.current && !notifRef.current.contains(e.target)) {
        setNotifOpen(false);
      }
    }
    function handleEsc(e) {
      if (e.key === "Escape") {
        setSearchFocused(false);
        setNotifOpen(false);
      }
    }
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEsc);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEsc);
    };
  }, []);

  function handleSelectParcel(parcelId) {
    setSearchTerm("");
    setSearchFocused(false);
    navigate(`/map?parcel=${encodeURIComponent(parcelId)}`);
  }

  function handleSearchSubmit(e) {
    e.preventDefault();
    if (searchResults.length > 0) {
      handleSelectParcel(searchResults[0].id);
    } else if (searchTerm.trim()) {
      setSearchFocused(false);
      navigate(`/records?q=${encodeURIComponent(searchTerm.trim())}`);
    }
  }

  return (
    <header className="sticky top-0 z-30 border-b border-ink/10 bg-paper-card">
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 sm:px-6 lg:px-8 py-3.5">
        {/* Left: mobile menu + title */}
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <button
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="md:hidden p-2 -ml-1 rounded border border-ink/15 bg-paper-subtle text-ink-800 hover:bg-paper-dim shrink-0"
          >
            <Menu size={18} />
          </button>

          <div className="min-w-0">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="font-display text-lg sm:text-xl font-semibold text-ink-800 leading-tight truncate">
                {title}
              </h1>
              <span className="hidden sm:inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono uppercase tracking-wider bg-seal/10 text-seal-dark border border-seal/25 shrink-0">
                Illustrative Demo
              </span>
            </div>
            {subtitle && (
              <p className="text-xs sm:text-sm text-ink-500 mt-0.5 truncate">{subtitle}</p>
            )}
          </div>
        </div>

        {/* Right: working global search + notifications */}
        <div className="flex items-center gap-2.5 shrink-0">
          <div ref={searchRef} className="relative hidden sm:block w-56 lg:w-72">
            <form onSubmit={handleSearchSubmit}>
              <label htmlFor="global-parcel-search" className="sr-only">
                Search survey number, parcel ID, or village
              </label>
              <div className="flex items-center gap-2 bg-paper-subtle border border-ink/15 focus-within:border-contour rounded px-2.5 py-1.5 text-sm">
                <Search size={14} className="text-ink-500 shrink-0" aria-hidden="true" />
                <input
                  id="global-parcel-search"
                  type="text"
                  value={searchTerm}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search parcel ID or survey no."
                  className="w-full bg-transparent text-xs sm:text-sm text-ink-800 placeholder:text-ink-500/70 outline-none"
                />
                {searchTerm && (
                  <button
                    type="button"
                    aria-label="Clear search"
                    onClick={() => setSearchTerm("")}
                    className="text-ink-500 hover:text-ink-800"
                  >
                    <X size={13} />
                  </button>
                )}
              </div>
            </form>

            {searchFocused && searchTerm.trim() && (
              <div className="absolute right-0 mt-1.5 w-80 bg-paper-card border border-ink/15 rounded-md shadow-lg overflow-hidden z-40">
                {searchResults.length > 0 ? (
                  <ul className="divide-y divide-ink/5 max-h-72 overflow-y-auto">
                    {searchResults.map((p) => (
                      <li key={p.id}>
                        <button
                          type="button"
                          onClick={() => handleSelectParcel(p.id)}
                          className="w-full text-left px-3 py-2.5 hover:bg-paper-subtle flex items-center justify-between gap-2 transition-colors"
                        >
                          <div className="min-w-0">
                            <p className="font-mono text-xs font-medium text-ink-800">
                              {p.id} · Survey {p.surveyNo}
                            </p>
                            <p className="text-xs text-ink-500 truncate">
                              {p.village} · {p.owner}
                            </p>
                          </div>
                          <StatusBadge status={p.status} size="xs" />
                        </button>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <div className="px-3 py-3 text-xs text-ink-500 flex items-center justify-between gap-2">
                    <span>No matching parcels in demo set.</span>
                    <button
                      type="button"
                      onClick={() => {
                        setSearchFocused(false);
                        navigate(`/records?q=${encodeURIComponent(searchTerm.trim())}`);
                      }}
                      className="text-contour font-medium hover:underline shrink-0"
                    >
                      Search records →
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Notifications popover */}
          <div ref={notifRef} className="relative">
            <button
              type="button"
              onClick={() => setNotifOpen((v) => !v)}
              aria-label="Toggle activity notifications"
              aria-expanded={notifOpen}
              className="relative p-2 rounded border border-ink/15 bg-paper-subtle hover:bg-paper-dim transition-colors"
            >
              <Bell size={16} className="text-ink-700" />
              {!notificationsRead && (
                <span
                  className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-alert ring-2 ring-paper-card"
                  aria-hidden="true"
                />
              )}
            </button>

            {notifOpen && (
              <div
                role="region"
                aria-label="Recent notifications"
                className="absolute right-0 mt-2 w-80 max-w-[90vw] bg-paper-card border border-ink/15 rounded-md shadow-lg z-40 overflow-hidden"
              >
                <div className="flex items-center justify-between px-3.5 py-2.5 border-b border-ink/10 bg-paper-subtle">
                  <span className="text-xs font-semibold uppercase tracking-wider text-ink-700">
                    Session Activity
                  </span>
                  <button
                    type="button"
                    onClick={() => setNotificationsRead(true)}
                    className="inline-flex items-center gap-1 text-[11px] text-contour font-medium hover:underline"
                  >
                    <CheckCheck size={12} />
                    Mark read
                  </button>
                </div>
                <ul className="divide-y divide-ink/5 max-h-64 overflow-y-auto">
                  {activityFeed.slice(0, 5).map((item) => (
                    <li key={item.id} className="px-3.5 py-2.5 text-xs">
                      <p className="text-ink-800 leading-snug">{item.text}</p>
                      <p className="text-[11px] font-mono text-ink-500 mt-0.5">{item.time}</p>
                    </li>
                  ))}
                </ul>
                <div className="px-3.5 py-2 border-t border-ink/10 bg-paper-subtle flex items-center justify-between">
                  <span className="text-[11px] text-ink-500">Demo activity log</span>
                  <button
                    type="button"
                    onClick={() => {
                      setNotifOpen(false);
                      navigate("/conflicts");
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-medium text-contour hover:underline"
                  >
                    <MapPin size={11} />
                    Review conflicts
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
