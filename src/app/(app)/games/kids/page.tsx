"use client";

import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthProvider";
import KidsMap from "@/components/kids/KidsMap";
import { readLocalKidsProgress, syncKidsProgress } from "@/lib/kids/progressStore";
import type { KidsProgress } from "@/lib/kids/stations";

export default function KidsWorldPage() {
  const { profile, loading } = useAuth();
  const [progress, setProgress] = useState<KidsProgress | null>(null);

  useEffect(() => {
    if (!profile) return;
    // The device copy first, so the map is there at once; then whatever
    // was earned on another device.
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setProgress(readLocalKidsProgress(profile.id));
    let live = true;
    syncKidsProgress(profile.id).then((merged) => {
      if (live) setProgress(merged);
    });
    return () => {
      live = false;
    };
  }, [profile]);

  if (loading || !progress) {
    return <div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }
  return <KidsMap progress={progress} />;
}
