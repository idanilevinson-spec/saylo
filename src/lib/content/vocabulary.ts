import { createClient } from "@/lib/supabase/serverClient";
import { fetchAll } from "@/lib/supabase/fetchAll";
import type { Topic, VocabularyItem, CefrLevel } from "@/types/database";

export async function listVocabularyTopics(): Promise<Topic[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("topics")
    .select("*")
    .eq("status", "published")
    .order("sort_order");
  return data ?? [];
}

export async function getVocabularyTopicBySlug(slug: string): Promise<Topic | null> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("topics")
    .select("*")
    .eq("slug", slug)
    .eq("status", "published")
    .maybeSingle();
  return data;
}

export async function listVocabularyItems(topicId: string): Promise<VocabularyItem[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vocabulary_items")
    .select("*")
    .eq("topic_id", topicId)
    .eq("status", "published")
    .order("sort_order");
  return data ?? [];
}

export interface VocabularyLookupEntry {
  translation_he: string;
  ipa: string | null;
  cefr_level: CefrLevel;
  // "noun", "verb"... : a text's "baked" is matched to "bake" only if it's a verb.
  part_of_speech: string | null;
}

// headword -> translation/IPA, for the reading page's click-a-word lookup.
// The whole published set in one go is still small (about 600 words), but
// it's paged with fetchAll so it keeps working past the API's 1000-row cap.
export async function getVocabularyLookupMap(): Promise<Record<string, VocabularyLookupEntry>> {
  const supabase = await createClient();
  const { data } = await fetchAll((from, to) =>
    supabase
      .from("vocabulary_items")
      .select("headword, translation_he, ipa, cefr_level, part_of_speech")
      .eq("status", "published")
      .order("id")
      .range(from, to),
  );

  const map: Record<string, VocabularyLookupEntry> = {};
  for (const item of data ?? []) {
    map[item.headword.toLowerCase()] = {
      translation_he: item.translation_he,
      ipa: item.ipa,
      cefr_level: item.cefr_level,
      part_of_speech: item.part_of_speech ?? null,
    };
  }
  return map;
}
