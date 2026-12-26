"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { motion } from "framer-motion";
import { Mic, Layers } from "lucide-react";
import { useAuth } from "@/context/AuthProvider";
import { supabase } from "@/lib/supabase/browserClient";
import { buildSpeakingTest, type SpeakingTestStep } from "@/lib/games/speakingTestContent";
import type { VocabularyItemLite } from "@/lib/games/testContent";
import SpeakingTest from "@/components/SpeakingTest";
import ParentalConsentGuard from "@/components/ParentalConsentGuard";
import AiConsentGate from "@/components/AiConsentGate";
import IconBadge from "@/components/IconBadge";
import type { CefrLevel, Topic } from "@/types/database";
import { CEFR_ORDER } from "@/lib/assessment/cefrScoring";

import { EASE_OUT } from "@/lib/motion/easing";
const MIN_POOL_SIZE = 8;

type Phase = "picker" | "generating" | "ready" | "empty";

// useSearchParams() (for the ?topic= deep link) needs a Suspense boundary
// on this route since it has no dynamic segment of its own — same reason
// games/test/page.tsx wraps itself the same way.
export default function SpeakingTestPage() {
  return (
    <ParentalConsentGuard title="מבחן דיבור">
      <AiConsentGate>
        <Suspense fallback={<div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>}>
          <SpeakingTestPageInner />
        </Suspense>
      </AiConsentGate>
    </ParentalConsentGuard>
  );
}

function SpeakingTestPageInner() {
  const { profile, loading: authLoading } = useAuth();
  const searchParams = useSearchParams();
  const initialTopicSlug = searchParams.get("topic");

  const [phase, setPhase] = useState<Phase>("picker");
  const [topics, setTopics] = useState<Topic[]>([]);
  const [steps, setSteps] = useState<SpeakingTestStep[]>([]);

  // Topics at the learner's level first, then the one below, then the
  // rest by distance: a C2 learner used to scroll past Numbers and Colors.
  useEffect(() => {
    if (!profile) return;
    Promise.all([
      supabase.from("topics").select("*").eq("status", "published").order("sort_order"),
      currentLevel(profile.id),
    ]).then(([{ data }, level]) => {
      const at = level ? CEFR_ORDER.indexOf(level as CefrLevel) : -1;
      const distance = (t: Topic) => {
        if (at < 0) return 0;
        const d = CEFR_ORDER.indexOf(t.cefr_level) - at;
        return d === 0 ? 0 : d === -1 ? 1 : Math.abs(d) + 1;
      };
      setTopics([...(data ?? [])].sort((a, b) => distance(a) - distance(b)));
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [profile?.id]);

  useEffect(() => {
    if (initialTopicSlug && topics.length > 0) {
      const topic = topics.find((t) => t.slug === initialTopicSlug);
      if (topic) generate(topic.id, topic.name_en);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [initialTopicSlug, topics]);

  async function currentLevel(profileId: string): Promise<string | null> {
    const { data } = await supabase
      .from("skill_levels")
      .select("cefr_level")
      .eq("profile_id", profileId)
      .eq("skill", "vocabulary")
      .maybeSingle();
    return data?.cefr_level ?? null;
  }

  async function generate(topicId?: string, topicNameEn?: string) {
    if (!profile) return;
    setPhase("generating");

    let query = supabase.from("vocabulary_items").select("id, headword, translation_he").eq("status", "published");
    query = topicId ? query.eq("topic_id", topicId) : query.eq("cefr_level", (await currentLevel(profile.id)) ?? "A1");
    // A level has more than 200 words now (A1: 200 exactly on 2026-11-18);
    // a lower cap would silently drop some of them from the pool.
    const { data } = await query.limit(1000);
    const pool = (data ?? []) as VocabularyItemLite[];
    if (pool.length < MIN_POOL_SIZE) {
      setPhase("empty");
      return;
    }

    // Open questions are generated fresh per attempt (not stored) — the
    // same variety principle used elsewhere in this app, since a fixed
    // bank of speaking prompts would get memorized fast. A failure here
    // isn't fatal: buildSpeakingTest just gets fewer/no open steps.
    let questions = [];
    try {
      const res = await fetch("/api/ai/speaking-test-questions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topicNameEn }),
      });
      if (res.ok) questions = (await res.json()).questions ?? [];
    } catch {
      // No connection for a moment: the test goes on with the word questions
      // instead of "building your test..." forever.
    }

    setSteps(buildSpeakingTest(pool, questions));
    setPhase("ready");
  }

  if (authLoading) {
    return <div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  if (phase === "ready") {
    return <SpeakingTest steps={steps} onRestart={() => setPhase("picker")} />;
  }

  if (phase === "generating") {
    return <div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">בונים לכם מבחן דיבור...</div>;
  }

  if (phase === "empty") {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <IconBadge icon={Mic} tone="danger" className="mx-auto" />
        <h1 className="text-2xl font-bold">אין עדיין מספיק מילים למבחן</h1>
        <p className="mt-2 text-muted">תרגלו כמה נושאי אוצר מילים קודם, ותחזרו הנה.</p>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.25, ease: EASE_OUT }}>
        <h1 className="text-3xl font-bold">בחרו נושא למבחן</h1>
        <p className="mt-2 text-muted">10 שאלות. עונים בקול על מילים באנגלית ועל שאלות פתוחות.</p>
      </motion.div>

      <button
        onClick={() => generate()}
        className="mt-6 w-full flex items-center gap-4 bg-primary/10 border border-primary/25 rounded-lg p-5 hover:border-primary/45 hover:shadow-md transition-[border-color,box-shadow,scale] text-right focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 active:scale-[0.98]"
      >
        <span className="inline-flex w-11 h-11 shrink-0 items-center justify-center rounded-xl bg-primary/15 text-primary-hover">
          <Layers size={22} />
        </span>
        <div className="flex-1 min-w-0">
          <h2 className="font-bold">כל הרמה שלי</h2>
          <p className="mt-0.5 text-sm text-muted">מבחן שמערבב מילים מכל הנושאים ברמה הנוכחית שלכם</p>
        </div>
      </button>

      <div className="mt-6 space-y-3">
        {topics.map((topic, i) => (
          <motion.button
            key={topic.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, delay: i * 0.03, ease: EASE_OUT }}
            whileTap={{ scale: 0.98 }}
            onClick={() => generate(topic.id, topic.name_en)}
            className="lit-plate lit-hover w-full flex items-center justify-between gap-3 bg-card border border-card-border rounded-lg p-4 hover:border-primary/40 text-right focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            <div>
              <p className="font-bold">{topic.name_he}</p>
              <p className="mt-0.5 flex items-center gap-2 text-sm text-muted">
                <span className="chyron text-primary" dir="ltr">{topic.cefr_level}</span>
                <span dir="ltr">{topic.name_en}</span>
              </p>
            </div>
            <Mic size={18} className="text-muted shrink-0" />
          </motion.button>
        ))}
      </div>
    </div>
  );
}
