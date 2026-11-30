import { useState } from "react";
import { Routes, Route, Link } from "react-router-dom";
import Sidebar from "./components/Sidebar";
import Overview from "./pages/Overview";
import MapExplorer from "./pages/MapExplorer";
import DataSources from "./pages/DataSources";
import LandRecords from "./pages/LandRecords";
import Conflicts from "./pages/Conflicts";
import { DemoStateProvider } from "./context/DemoStateContext";

function NotFound() {
  return (
    <div className="min-h-[70vh] flex items-center justify-center p-6">
      <div className="bg-paper-card border border-ink/15 rounded-md p-6 max-w-md text-center shadow-sm space-y-3">
        <p className="font-mono text-xs uppercase tracking-wider text-ink-500">404 · Route Not Found</p>
        <h1 className="font-display text-lg font-semibold text-ink-800">
          This GeoDesk route does not exist
        </h1>
        <p className="text-sm text-ink-500">
          Return to the overview dashboard or open the interactive map explorer.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Link
            to="/"
            className="px-3.5 py-2 rounded bg-ink-800 text-white text-xs font-medium hover:bg-ink-700"
          >
            Go to Overview
          </Link>
          <Link
            to="/map"
            className="px-3.5 py-2 rounded border border-ink/15 text-ink-800 text-xs font-medium hover:bg-paper-subtle"
          >
            Open Map Explorer
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function App() {
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const openMobileMenu = () => setMobileMenuOpen(true);

  return (
    <DemoStateProvider>
      <div className="flex min-h-screen bg-contours">
        <Sidebar
          collapsed={sidebarCollapsed}
          onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
          mobileOpen={mobileMenuOpen}
          onCloseMobile={() => setMobileMenuOpen(false)}
        />
        <main className="flex-1 min-w-0">
          <Routes>
            <Route path="/" element={<Overview onOpenMobileMenu={openMobileMenu} />} />
            <Route path="/map" element={<MapExplorer onOpenMobileMenu={openMobileMenu} />} />
            <Route path="/sources" element={<DataSources onOpenMobileMenu={openMobileMenu} />} />
            <Route path="/records" element={<LandRecords onOpenMobileMenu={openMobileMenu} />} />
            <Route path="/conflicts" element={<Conflicts onOpenMobileMenu={openMobileMenu} />} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </main>
      </div>
    </DemoStateProvider>
  );
}
