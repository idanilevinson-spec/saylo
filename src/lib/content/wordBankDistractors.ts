// Extra tiles for a fill-in's word bank. Without them the bank holds exactly
// the words of the answer ("is" + "reading"), so the learner only puts two
// tiles in order and the grammar is never tested. Each extra tile is the
// mistake the exercise is about: the other form of "be", the verb without
// "-ing", the "-ing" form where the infinitive belongs.

const SWAP: Record<string, string> = {
  is: "are",
  are: "is",
  am: "is",
  was: "were",
  were: "was",
  have: "has",
  has: "have",
  "didn't": "don't",
  "don't": "didn't",
  "doesn't": "don't",
  been: "being",
  used: "use",
  going: "go",
  there: "it",
  will: "would",
};

const VOWEL = /[aeiou]/;

// "reading" → "read", "running" → "run". Null when the stem can't be told
// without a dictionary ("making" could be "mak" or "make"): no tile then.
function withoutIng(word: string): string | null {
  if (!/^[a-z]{3,}ing$/.test(word)) return null;
  const stem = word.slice(0, -3);
  const [a, b, c] = stem.slice(-3);
  if (b === c && !VOWEL.test(c) && c !== "s" && c !== "l") return stem.slice(0, -1);
  // consonant-vowel-consonant at the end: "mak(e)", "us(e)", "hop(e)".
  if (!VOWEL.test(a ?? "") && VOWEL.test(b) && !VOWEL.test(c)) return null;
  return stem;
}

// "buy" → "buying", "become" → "becoming", "run" → "running".
function withIng(word: string): string | null {
  if (!/^[a-z]{2,}$/.test(word)) return null;
  if (word.endsWith("ie")) return `${word.slice(0, -2)}ying`;
  if (word.endsWith("e") && !word.endsWith("ee")) return `${word.slice(0, -1)}ing`;
  if (/^[^aeiou][aeiou][^aeiouwxy]$/.test(word)) return `${word}${word.at(-1)}ing`;
  return `${word}ing`;
}

const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export function wordBankDistractors(words: string[], max = 2): string[] {
  const lower = words.map((w) => w.toLowerCase());
  const out: string[] = [];
  const add = (tile: string | null, like: string) => {
    if (!tile) return;
    const t = /^[A-Z]/.test(like) ? capitalize(tile) : tile;
    if (lower.includes(t.toLowerCase()) || out.some((o) => o.toLowerCase() === t.toLowerCase())) return;
    out.push(t);
  };
  lower.forEach((w, i) => {
    // An infinitive's verb: offer its "-ing" form (gerund vs infinitive).
    if (i > 0 && lower[i - 1] === "to") add(withIng(w), words[i]);
    else add(SWAP[w] ?? withoutIng(w), words[i]);
  });
  return out.slice(0, max);
}
