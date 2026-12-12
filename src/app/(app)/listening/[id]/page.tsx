import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import EnglishText from "@/components/EnglishText";
import CefrBadge from "@/components/CefrBadge";
import ListeningPlayer from "@/components/ListeningPlayer";
import MotionLink from "@/components/MotionLink";
import ReportContentError from "@/components/ReportContentError";
import TextRights from "@/components/TextRights";
import { ChevronRight, Target } from "lucide-react";
import { getListeningClip } from "@/lib/content/listening";
import { createClient } from "@/lib/supabase/serverClient";
import { seededShuffle, dailySeed } from "@/lib/utils/shuffle";

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const clip = await getListeningClip(id);
  return { title: clip ? `${clip.title_he} | האזנה | Saylo` : "האזנה | Saylo" };
}

export default async function ListeningClipPage({ params }: PageProps) {
  const { id } = await params;
  const clip = await getListeningClip(id);
  if (!clip) notFound();

  const supabase = await createClient();
  const { data: exerciseIds } = await supabase
    .from("exercises")
    .select("id")
    .eq("listening_clip_id", clip.id)
    .eq("status", "published")
    .order("sort_order");
  // Shuffled with a seed that changes daily, so repeated practice of the
  // same clip doesn't always start on the identical first exercise —
  // practice/[exerciseId] applies the same seed to keep the "next
  // exercise" chain consistent with this order for the rest of the day.
  const firstExercise = exerciseIds?.length
    ? seededShuffle(exerciseIds, dailySeed(clip.id))[0]
    : null;

  return (
    <div className="max-w-2xl mx-auto px-4 py-12">
      <Link href="/listening" className="-my-2.5 inline-flex items-center gap-1 py-2.5 text-sm font-bold text-primary hover:underline">
        <ChevronRight size={15} aria-hidden="true" /> כל הקטעים
      </Link>

      <div className="animate-fade-up">
        <div className="mt-4 flex items-center gap-3">
          <h1 className="text-3xl font-bold">{clip.title_he}</h1>
          <CefrBadge level={clip.cefr_level} />
        </div>
        <EnglishText as="p" className="mt-1 text-muted">
          {clip.title_en}
        </EnglishText>
      </div>

      {clip.style === "natural_speech" && (
        <p className="mt-4 text-sm text-muted">
          קטע דיבור טבעי, עם קיצורים והססות כמו בשיחה אמיתית. מתחילים לאט; אפשר להאיץ בבקרת המהירות.
        </p>
      )}

      <div className="mt-8">
        <ListeningPlayer
          transcriptEn={clip.transcript_en}
          defaultRate={clip.style === "natural_speech" ? 0.75 : 1}
        />
      </div>
      <TextRights className="mt-3" />

      {firstExercise && (
        <MotionLink
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.97 }}
          href={`/practice/${firstExercise.id}`}
          className="mt-6 flex items-center justify-center gap-1.5 px-5 py-3 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors"
        >
          בדקו את ההבנה שלכם <Target size={16} />
        </MotionLink>
      )}

      <div className="mt-3 flex justify-end">
        <ReportContentError targetType="listening_clip" targetId={clip.id} />
      </div>
    </div>
  );
}
