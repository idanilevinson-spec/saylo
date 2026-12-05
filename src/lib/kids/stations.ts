// The kids' world ("מסע התחנות"): six stations of six everyday words each.
// Every word has a drawn picture (src/components/kids/KidsPicture.tsx) and
// is spoken by the browser, so a child who can't read English yet can still
// play. The content lives in code on purpose: no network is needed to show
// a question or to say whether an answer was right.
//
// Every headword here also exists in vocabulary_items (checked 2026-12-05),
// which is how a finished station feeds the same review queue and XP as the
// rest of the app.

export interface KidsWord {
  // The English word, lowercase — also the picture's name.
  en: string;
  he: string;
}

export interface KidsStation {
  slug: string;
  nameHe: string;
  nameEn: string;
  // The word whose picture stands for the whole station on the map.
  cover: string;
  words: KidsWord[];
}

export const KIDS_STATIONS: KidsStation[] = [
  {
    slug: "animals",
    nameHe: "חיות",
    nameEn: "Animals",
    cover: "cat",
    words: [
      { en: "cat", he: "חתול" },
      { en: "dog", he: "כלב" },
      { en: "bird", he: "ציפור" },
      { en: "fish", he: "דג" },
      { en: "rabbit", he: "ארנב" },
      { en: "elephant", he: "פיל" },
    ],
  },
  {
    slug: "food",
    nameHe: "אוכל",
    nameEn: "Food",
    cover: "apple",
    words: [
      { en: "apple", he: "תפוח" },
      { en: "bread", he: "לחם" },
      { en: "milk", he: "חלב" },
      { en: "egg", he: "ביצה" },
      { en: "cheese", he: "גבינה" },
      { en: "water", he: "מים" },
    ],
  },
  {
    slug: "home",
    nameHe: "בבית",
    nameEn: "At home",
    cover: "lamp",
    words: [
      { en: "door", he: "דלת" },
      { en: "window", he: "חלון" },
      { en: "bed", he: "מיטה" },
      { en: "chair", he: "כיסא" },
      { en: "table", he: "שולחן" },
      { en: "lamp", he: "מנורה" },
    ],
  },
  {
    slug: "clothes",
    nameHe: "בגדים",
    nameEn: "Clothes",
    cover: "hat",
    words: [
      { en: "shirt", he: "חולצה" },
      { en: "shoes", he: "נעליים" },
      { en: "socks", he: "גרביים" },
      { en: "hat", he: "כובע" },
      { en: "dress", he: "שמלה" },
      { en: "coat", he: "מעיל" },
    ],
  },
  {
    slug: "outside",
    nameHe: "בחוץ",
    nameEn: "Outside",
    cover: "sun",
    words: [
      { en: "sun", he: "שמש" },
      { en: "cloud", he: "ענן" },
      { en: "rain", he: "גשם" },
      { en: "snow", he: "שלג" },
      { en: "rainbow", he: "קשת בענן" },
      { en: "flower", he: "פרח" },
    ],
  },
  {
    slug: "school",
    nameHe: "בדרך לבית הספר",
    nameEn: "To school",
    cover: "bus",
    words: [
      { en: "bus", he: "אוטובוס" },
      { en: "car", he: "מכונית" },
      { en: "train", he: "רכבת" },
      { en: "bag", he: "תיק" },
      { en: "book", he: "ספר" },
      { en: "pencil", he: "עיפרון" },
    ],
  },
];

export function getKidsStation(slug: string): KidsStation | undefined {
  return KIDS_STATIONS.find((s) => s.slug === slug);
}

// ---------- Building one play-through ----------

export type KidsQuestionKind = "listen" | "read";

export interface KidsQuestion {
  kind: KidsQuestionKind;
  // The word being asked about.
  word: KidsWord;
  // listen: four pictures to choose from. read: three written words.
  options: KidsWord[];
}

export const LISTEN_OPTIONS = 4;
export const READ_OPTIONS = 3;

type Shuffle = <T>(items: T[]) => T[];

// Two rounds over the same six words: first "hear it, tap the picture"
// (no reading at all), then "see the picture, tap the written word". The
// distractors come from the same station, so the choice is always between
// words the child has just met. `shuffle` is passed in so the order can be
// fixed in tests and so nothing random runs during server rendering.
export function buildKidsQuestions(station: KidsStation, shuffle: Shuffle): KidsQuestion[] {
  const make = (kind: KidsQuestionKind, optionCount: number): KidsQuestion[] =>
    shuffle(station.words).map((word) => {
      const others = shuffle(station.words.filter((w) => w.en !== word.en)).slice(0, optionCount - 1);
      return { kind, word, options: shuffle([word, ...others]) };
    });
  return [...make("listen", LISTEN_OPTIONS), ...make("read", READ_OPTIONS)];
}

// ---------- Stars ----------

export type KidsStars = 1 | 2 | 3;

// Finishing always earns a star: a child is never sent away with nothing.
// Three stars allow one slip across the twelve questions.
export function starsFor(wrongTaps: number): KidsStars {
  if (wrongTaps <= 1) return 3;
  if (wrongTaps <= 4) return 2;
  return 1;
}

// Best stars per station, by slug. Kept on the device (so the map fills in
// at once) and, once migration 050 has run, in vocabulary_game_sessions.
export type KidsProgress = Record<string, KidsStars>;

export function mergeKidsProgress(a: KidsProgress, b: KidsProgress): KidsProgress {
  const out: KidsProgress = { ...a };
  for (const [slug, stars] of Object.entries(b)) {
    if (!out[slug] || stars > out[slug]) out[slug] = stars;
  }
  return out;
}

// Anything read back from storage or the database is checked before it is
// trusted: unknown stations and out-of-range numbers are dropped.
export function parseKidsProgress(raw: unknown): KidsProgress {
  if (!raw || typeof raw !== "object") return {};
  const out: KidsProgress = {};
  for (const station of KIDS_STATIONS) {
    const value = (raw as Record<string, unknown>)[station.slug];
    if (value === 1 || value === 2 || value === 3) out[station.slug] = value;
  }
  return out;
}

// The station the map points the child to: the first one with no stars yet,
// or none when every station has been played.
export function nextKidsStation(progress: KidsProgress): KidsStation | null {
  return KIDS_STATIONS.find((s) => !progress[s.slug]) ?? null;
}

export function totalKidsStars(progress: KidsProgress): number {
  return KIDS_STATIONS.reduce((n, s) => n + (progress[s.slug] ?? 0), 0);
}
