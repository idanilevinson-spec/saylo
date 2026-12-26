import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/serverClient";
import ExercisePlayer from "@/components/ExercisePlayer";
import CourseReturnBar from "@/components/course/CourseReturnBar";
import { seededShuffle, dailySeed } from "@/lib/utils/shuffle";
import type { Exercise } from "@/types/database";

interface PageProps {
  params: Promise<{ exerciseId: string }>;
  searchParams: Promise<{ retry?: string }>;
}

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

// Exercises hang off exactly one of four possible parents (topic, grammar
// topic, reading text, listening clip). This resolves whichever one is set
// into a back-link and the ordered sibling list used for "next exercise".
async function resolveParent(supabase: SupabaseClient, exercise: Exercise) {
  const parentColumn = (
    ["topic_id", "grammar_topic_id", "reading_text_id", "listening_clip_id"] as const
  ).find((col) => exercise[col]);

  if (!parentColumn) {
    return { siblings: [] as { id: string }[], backHref: "/learn", backLabel: "מסלול הלימוד" };
  }

  const parentId = exercise[parentColumn] as string;
  const config = {
    topic_id: { table: "topics" as const, hrefPrefix: "/vocabulary", byId: false },
    grammar_topic_id: { table: "grammar_topics" as const, hrefPrefix: "/grammar", byId: false },
    reading_text_id: { table: "reading_texts" as const, hrefPrefix: "/reading", byId: true },
    listening_clip_id: { table: "listening_clips" as const, hrefPrefix: "/listening", byId: true },
  }[parentColumn];

  const [{ data: parent }, { data: siblingRows }] = await Promise.all([
    supabase.from(config.table).select("*").eq("id", parentId).maybeSingle(),
    supabase.from("exercises").select("id").eq(parentColumn, parentId).eq("status", "published").order("sort_order"),
  ]);

  // Same seed (parent id + today's date) as the topic/lesson/clip page's
  // "first exercise" link, so this sequence and that link always agree on
  // ordering for the rest of the day while still varying day to day.
  const siblings = siblingRows?.length ? seededShuffle(siblingRows, dailySeed(parentId)) : [];
  if (!parent) {
    return { siblings, backHref: "/learn", backLabel: "מסלול הלימוד" };
  }

  const slugOrId = config.byId ? parent.id : (parent as { slug: string }).slug;
  return {
    siblings,
    backHref: `${config.hrefPrefix}/${slugOrId}`,
    backLabel: (parent as { name_he?: string; title_he?: string }).name_he ?? (parent as { title_he: string }).title_he,
  };
}

export default async function PracticePage({ params, searchParams }: PageProps) {
  const { exerciseId } = await params;
  const retry = (await searchParams).retry === "1";
  const supabase = await createClient();

  const { data: exercise } = await supabase
    .from("exercises")
    .select("*")
    .eq("id", exerciseId)
    .eq("status", "published")
    .maybeSingle();

  if (!exercise) notFound();

  // The word the exercise is about, when it's tied to one — shown on the
  // word card after answering (audio, IPA, example sentence).
  // A word question's other options are words from the same topic. Their
  // meanings come along with the page, so a wrong pick can say right away
  // what the chosen word means ("skirt = חצאית") — no waiting, no AI.
  const mcqOptions =
    exercise.type === "mcq" && exercise.vocabulary_item_id && exercise.topic_id
      ? ((exercise.content as { options?: unknown }).options as string[] | undefined)?.filter((o) => typeof o === "string")
      : undefined;

  const [{ siblings, backHref, backLabel }, { data: word }, { data: optionWords }, { data: clip }] = await Promise.all([
    resolveParent(supabase, exercise),
    exercise.vocabulary_item_id
      ? supabase
          .from("vocabulary_items")
          .select("headword, translation_he, example_en, ipa, part_of_speech")
          .eq("id", exercise.vocabulary_item_id)
          .maybeSingle()
      : Promise.resolve({ data: null }),
    mcqOptions?.length
      ? supabase
          .from("vocabulary_items")
          .select("headword, translation_he")
          .eq("topic_id", exercise.topic_id as string)
          .in("headword", mcqOptions)
      : Promise.resolve({ data: [] as { headword: string; translation_he: string }[] }),
    // A listening clip's questions keep the clip one tap away (2026-12-08:
    // before, hearing it again meant leaving the questions).
    exercise.listening_clip_id
      ? supabase.from("listening_clips").select("transcript_en, style").eq("id", exercise.listening_clip_id).maybeSingle()
      : Promise.resolve({ data: null }),
  ]);
  const optionMeanings = Object.fromEntries((optionWords ?? []).map((w) => [w.headword, w.translation_he]));

  const currentIndex = siblings.findIndex((s) => s.id === exercise.id);
  const nextHref =
    currentIndex >= 0 && currentIndex < siblings.length - 1 ? `/practice/${siblings[currentIndex + 1].id}` : null;
  const progress = currentIndex >= 0 && siblings.length > 1 ? { current: currentIndex + 1, total: siblings.length } : null;

  return (
    <>
      {/* The way back to the course unit, when this set is one of its steps. */}
      <CourseReturnBar stepPath={backHref} />
      <ExercisePlayer
        // Going over the mistakes can start on the very question that is on
        // the screen (the last one): a new key asks it again instead of
        // keeping its answer.
        key={`${exercise.id}:${retry}`}
        exercise={exercise}
        nextHref={nextHref}
        backHref={backHref}
        backLabel={backLabel}
        progress={progress}
        retry={retry}
        optionMeanings={optionMeanings}
        listening={clip ? { transcriptEn: clip.transcript_en, slow: clip.style === "natural_speech" } : null}
        word={
          word
            ? {
                headword: word.headword,
                translationHe: word.translation_he,
                exampleEn: word.example_en,
                ipa: word.ipa,
                partOfSpeech: word.part_of_speech,
              }
            : null
        }
      />
    </>
  );
}
