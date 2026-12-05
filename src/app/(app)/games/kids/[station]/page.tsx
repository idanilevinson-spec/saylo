"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useAuth } from "@/context/AuthProvider";
import KidsStationGame, { type KidsStationResult } from "@/components/kids/KidsStationGame";
import { recordGameAnswer } from "@/lib/games/recordGameAnswer";
import { saveKidsSession, saveLocalKidsStars } from "@/lib/kids/progressStore";
import { KIDS_STATIONS, getKidsStation, type KidsStation, type KidsWord } from "@/lib/kids/stations";
import { updateSrsForVocabularyItem } from "@/lib/srs/queue";
import { supabase } from "@/lib/supabase/browserClient";

function StationRound({ station, onReplay }: { station: KidsStation; onReplay: () => void }) {
  const { profile } = useAuth();
  // headword → vocabulary_items.id, for the review queue and XP. Loaded in
  // the background; the game never waits for it.
  const ids = useRef(new Map<string, string>());
  const xp = useRef(0);
  const pending = useRef<Promise<unknown>[]>([]);

  useEffect(() => {
    supabase
      .from("vocabulary_items")
      .select("id, headword")
      .in("headword", station.words.map((w) => w.en))
      .eq("status", "published")
      .then(({ data }) => {
        for (const row of data ?? []) {
          if (!ids.current.has(row.headword)) ids.current.set(row.headword, row.id);
        }
      });
  }, [station]);

  function onWordSettled(word: KidsWord, clean: boolean) {
    const id = ids.current.get(word.en);
    if (!profile || !id) return;
    // A clean word earns XP like any other game answer. A word that took
    // more than one try only goes back into the review queue: no hearts
    // are spent in the kids' world.
    const task = clean
      ? recordGameAnswer(profile.id, id, true, "vocab_game_kids").then((res) => {
          xp.current += res.xpAwarded;
        })
      : updateSrsForVocabularyItem(profile.id, id, false);
    pending.current.push(task.catch((err) => console.error("kids world: saving a word failed", err)));
  }

  function onFinish(result: KidsStationResult) {
    if (!profile) return;
    saveLocalKidsStars(profile.id, station.slug, result.stars);
    Promise.all(pending.current).then(() =>
      saveKidsSession(profile.id, {
        slug: station.slug,
        stars: result.stars,
        total: result.total,
        firstTry: result.firstTry,
        xp: xp.current,
      })
    );
  }

  const after = KIDS_STATIONS[KIDS_STATIONS.indexOf(station) + 1];
  return (
    <KidsStationGame
      station={station}
      onWordSettled={onWordSettled}
      onFinish={onFinish}
      onReplay={onReplay}
      nextStation={after ? { href: `/games/kids/${after.slug}`, nameHe: after.nameHe } : null}
    />
  );
}

export default function KidsStationPage() {
  const { station: slug } = useParams<{ station: string }>();
  const { loading } = useAuth();
  const [round, setRound] = useState(0);
  const station = getKidsStation(slug);

  if (!station) {
    return (
      <div className="max-w-xl mx-auto px-4 py-24 text-center">
        <h1 className="text-2xl font-bold">התחנה הזאת לא קיימת</h1>
        <Link href="/games/kids" className="mt-4 inline-block text-primary underline underline-offset-4">
          חזרה למפה
        </Link>
      </div>
    );
  }
  if (loading) {
    return <div className="max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }
  // Keyed by station too: "next station" is a link to the same page file.
  return <StationRound key={`${station.slug}-${round}`} station={station} onReplay={() => setRound((r) => r + 1)} />;
}
