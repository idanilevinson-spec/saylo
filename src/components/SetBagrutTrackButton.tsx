"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Check } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import { supabase } from "@/lib/supabase/browserClient";
import type { BagrutStudyUnits } from "@/lib/content/bagrut/moduleFormats";

// Marks this track as the learner's own (profiles.bagrut_units — the same
// answer the placement test asks for), so /bagrut highlights it.
export default function SetBagrutTrackButton({ units, current }: { units: BagrutStudyUnits; current: BagrutStudyUnits | null }) {
  const { profile, refreshProfile } = useAuth();
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [failed, setFailed] = useState(false);
  const [mine, setMine] = useState(current === units);
  // `saving` only changes after a re-render; this stops a same-tick double click.
  const savingRef = useRef(false);
  // Set when the learner just chose this track here, so focus follows the
  // button into the "המסלול שלכם" label that replaces it (not on page load).
  const justChose = useRef(false);
  const doneRef = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (mine && justChose.current) {
      justChose.current = false;
      doneRef.current?.focus();
    }
  }, [mine]);

  if (mine) {
    return (
      <span
        ref={doneRef}
        tabIndex={-1}
        role="status"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-accent-hover outline-none"
      >
        <Check size={15} aria-hidden="true" /> המסלול שלכם
      </span>
    );
  }

  async function choose() {
    if (!profile || savingRef.current) return;
    savingRef.current = true;
    setSaving(true);
    setFailed(false);
    const { error } = await supabase.from("profiles").update({ bagrut_units: units }).eq("id", profile.id);
    savingRef.current = false;
    setSaving(false);
    if (error) {
      setFailed(true);
      return;
    }
    justChose.current = true;
    setMine(true);
    await refreshProfile();
    router.refresh();
  }

  return (
    <span className="inline-flex flex-col items-start gap-1.5">
      <button
        type="button"
        onClick={choose}
        aria-disabled={saving || undefined}
        className="game-press inline-flex items-center gap-1.5 min-h-10 px-3.5 rounded-lg border border-card-border text-sm font-medium hover:border-primary/50 transition-[border-color,transform] duration-150 aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
      >
        {saving ? "שומר…" : `זה המסלול שלי (${units} יח״ל)`}
      </button>
      {failed && (
        <span role="alert" className="text-xs text-danger">
          לא הצלחנו לשמור. בדקו את החיבור לאינטרנט ונסו שוב.
        </span>
      )}
    </span>
  );
}
