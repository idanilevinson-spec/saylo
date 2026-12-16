// Part of speech in Hebrew, for every word card, game result and word
// lookup. One table: the three copies there used to be disagreed
// ("תואר" / "שם תואר") and each missed some of the values in the catalog,
// so a Hebrew learner saw "number" or "verb phrase" in English.
const POS_HE: Record<string, string> = {
  noun: "שם עצם",
  verb: "פועל",
  adjective: "שם תואר",
  adverb: "תואר הפועל",
  preposition: "מילת יחס",
  pronoun: "כינוי גוף",
  conjunction: "מילת חיבור",
  determiner: "מילת יידוע",
  phrase: "צירוף",
  expression: "ביטוי",
  idiom: "ניב",
  "verb phrase": "צירוף פועלי",
  "phrasal verb": "פועל צירופי",
  "modal verb": "פועל מודאלי",
  number: "מספר",
  interjection: "מילת קריאה",
  exclamation: "מילת קריאה",
};

// The Hebrew name, or null when there is none: an unknown value is left
// out rather than shown in English.
export function partOfSpeechHe(pos: string | null | undefined): string | null {
  if (!pos) return null;
  return POS_HE[pos.trim().toLowerCase()] ?? null;
}
