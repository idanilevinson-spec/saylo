// Finds a word from a text in the vocabulary bank even when the text uses
// another form of it: "baked" is "bake", "clouds" is "cloud", "taught" is
// "teach". The bank holds base forms, so without this a past-tense story
// matches almost none of its verbs.
//
// Trimmed endings are checked against the base's part of speech, so they
// don't invent matches: "-ed"/"-ing" only lead to a verb ("evening" is not
// "even"), and "-s" only to a noun or a verb ("news" is not "new").

// Common irregular forms whose base can't be reached by trimming an ending.
const IRREGULAR: Record<string, string> = {
  was: "be", were: "be", been: "be",
  had: "have", has: "have", did: "do", done: "do", does: "do",
  went: "go", gone: "go", goes: "go", saw: "see", seen: "see",
  ate: "eat", eaten: "eat", made: "make", took: "take", taken: "take",
  got: "get", came: "come", gave: "give", given: "give",
  built: "build", taught: "teach", thought: "think", bought: "buy",
  brought: "bring", caught: "catch", felt: "feel", left: "leave",
  found: "find", told: "tell", said: "say", knew: "know", known: "know",
  wrote: "write", written: "write", spent: "spend", began: "begin",
  ran: "run", sat: "sit", met: "meet", slept: "sleep",
  kept: "keep", lost: "lose", won: "win", drank: "drink", swam: "swim",
  flew: "fly", drove: "drive", rode: "ride", broke: "break",
  broken: "break", chose: "choose", forgot: "forget", heard: "hear",
  understood: "understand", stood: "stand", sold: "sell", paid: "pay",
  sent: "send", spoke: "speak", spoken: "speak", wore: "wear",
  grew: "grow", fell: "fall", held: "hold", meant: "mean", sang: "sing",
  became: "become", children: "child", people: "person", men: "man",
  women: "woman", feet: "foot", teeth: "tooth", mice: "mouse",
  better: "good", best: "good", worse: "bad", worst: "bad",
};

type Kind = "irregular" | "verb" | "plural";
const VERB = /(^|\s)verb\b/; // "verb", "phrasal verb", "verb phrase", not "adverb"
const fits = (kind: Kind, pos: string | null | undefined) =>
  kind === "irregular" || (kind === "verb" ? VERB.test(pos ?? "") : pos === "noun" || VERB.test(pos ?? ""));

const undouble = (stem: string) => (/([b-df-hj-np-tv-z])\1$/.test(stem) ? stem.slice(0, -1) : null);

// The base forms a word could come from, most likely first.
export function baseFormCandidates(word: string): { base: string; kind: Kind }[] {
  const w = word.toLowerCase();
  const out: { base: string; kind: Kind }[] = [];
  const add = (base: string | null, kind: Kind) => {
    if (base && base.length >= 2 && base !== w && !out.some((c) => c.base === base)) out.push({ base, kind });
  };
  if (IRREGULAR[w]) add(IRREGULAR[w], "irregular");
  if (w.length > 4 && w.endsWith("ied")) add(w.slice(0, -3) + "y", "verb"); // studied → study
  if (w.length > 4 && w.endsWith("ies")) add(w.slice(0, -3) + "y", "plural"); // stories → story
  for (const ending of ["ed", "ing"]) {
    if (w.length > ending.length + 2 && w.endsWith(ending)) {
      const stem = w.slice(0, -ending.length);
      add(stem, "verb"); // played → play
      add(stem + "e", "verb"); // baked → bake, making → make
      add(undouble(stem), "verb"); // stopped → stop, running → run
    }
  }
  if (w.length > 3 && /(s|x|z|ch|sh|o)es$/.test(w)) add(w.slice(0, -2), "plural"); // boxes → box
  if (w.length > 2 && w.endsWith("s") && !w.endsWith("ss")) add(w.slice(0, -1), "plural"); // clouds → cloud
  return out;
}

// The bank entry for a word as it appears in a text, and the headword it
// was found under (the same word, or its base form).
export function findWordInBank<T extends { part_of_speech?: string | null }>(
  word: string,
  bank: Record<string, T>,
): { headword: string; entry: T } | null {
  const w = word.toLowerCase();
  if (bank[w]) return { headword: w, entry: bank[w] };
  for (const { base, kind } of baseFormCandidates(w)) {
    const entry = bank[base];
    if (entry && fits(kind, entry.part_of_speech)) return { headword: base, entry };
  }
  return null;
}
