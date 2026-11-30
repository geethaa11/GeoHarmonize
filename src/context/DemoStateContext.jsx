import { createContext, useContext, useMemo, useState } from "react";
import {
  dataSources as initialSources,
  landRecords as initialParcels,
  initialConflicts,
  initialActivityFeed
} from "../data/mockData";

const DemoStateContext = createContext(null);

export function DemoStateProvider({ children }) {
  const [parcels, setParcels] = useState(initialParcels);
  const [conflicts, setConflicts] = useState(initialConflicts);
  const [sources] = useState(initialSources);
  const [activityFeed, setActivityFeed] = useState(initialActivityFeed);
  const [notificationsRead, setNotificationsRead] = useState(false);

  const updateConflictStatus = (conflictId, nextStatus, reviewNote) => {
    const target = conflicts.find((c) => c.conflict_id === conflictId);
    if (!target) return;

    const updatedConflicts = conflicts.map((c) =>
      c.conflict_id === conflictId
        ? {
            ...c,
            review_status: nextStatus,
            review_note: reviewNote !== undefined ? reviewNote : c.review_note
          }
        : c
    );
    setConflicts(updatedConflicts);

    // Synchronize the linked parcel status locally when all conflicts on it are resolved_demo or flagged
    const parcelConflicts = updatedConflicts.filter((c) => c.parcel_id === target.parcel_id);
    const hasOpenOrReview = parcelConflicts.some(
      (c) => c.review_status === "open" || c.review_status === "under_review"
    );
    const allResolved = parcelConflicts.every((c) => c.review_status === "resolved_demo");

    setParcels((prev) =>
      prev.map((p) => {
        if (p.id !== target.parcel_id) return p;
        if (allResolved) {
          return { ...p, status: "pending", conflictReason: undefined };
        }
        if (!hasOpenOrReview && parcelConflicts.some((c) => c.review_status === "flagged_for_survey")) {
          return { ...p, status: "conflict" };
        }
        return { ...p, status: "conflict" };
      })
    );

    const statusLabel =
      nextStatus === "resolved_demo"
        ? "marked reviewed (local demo)"
        : nextStatus === "flagged_for_survey"
        ? "flagged for field survey"
        : nextStatus === "under_review"
        ? "moved to under review"
        : "reopened";

    setActivityFeed((prev) => [
      {
        id: `act-${Date.now()}`,
        text: `Conflict ${conflictId} (${target.parcel_id}) ${statusLabel}`,
        time: "Just now",
        kind: nextStatus === "resolved_demo" ? "success" : "info"
      },
      ...prev.slice(0, 7)
    ]);
    setNotificationsRead(false);
  };

  const resetDemoState = () => {
    setParcels(initialParcels);
    setConflicts(initialConflicts);
    setActivityFeed(initialActivityFeed);
    setNotificationsRead(false);
  };

  const derivedMetrics = useMemo(() => {
    const totalParcels = parcels.length;
    const harmonizedCount = parcels.filter((p) => p.status === "harmonized").length;
    const pendingCount = parcels.filter((p) => p.status === "pending").length;
    const unverifiedCount = parcels.filter((p) => p.status === "unverified").length;
    const conflictParcelCount = parcels.filter((p) => p.status === "conflict").length;
    const verificationNeededCount = pendingCount + unverifiedCount;

    const scored = parcels.filter((p) => typeof p.confidence === "number");
    const avgConfidence = scored.length
      ? Math.round(scored.reduce((acc, p) => acc + p.confidence, 0) / scored.length)
      : 0;

    const totalAreaSqm = parcels.reduce((acc, p) => acc + (p.areaSqm || 0), 0);

    const openConflicts = conflicts.filter((c) => c.review_status !== "resolved_demo").length;
    const criticalOrHighConflicts = conflicts.filter(
      (c) => c.review_status !== "resolved_demo" && (c.severity === "critical" || c.severity === "high")
    ).length;

    return {
      totalParcels,
      harmonizedCount,
      pendingCount,
      unverifiedCount,
      conflictParcelCount,
      verificationNeededCount,
      avgConfidence,
      totalAreaSqm,
      openConflicts,
      totalConflicts: conflicts.length,
      criticalOrHighConflicts,
      sourcesCount: sources.length
    };
  }, [parcels, conflicts, sources]);

  const value = {
    parcels,
    conflicts,
    sources,
    activityFeed,
    notificationsRead,
    setNotificationsRead,
    updateConflictStatus,
    resetDemoState,
    derivedMetrics
  };

  return <DemoStateContext.Provider value={value}>{children}</DemoStateContext.Provider>;
}

export function useDemoState() {
  const ctx = useContext(DemoStateContext);
  if (!ctx) {
    throw new Error("useDemoState must be used within a DemoStateProvider");
  }
  return ctx;
}
