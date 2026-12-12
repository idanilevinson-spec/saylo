// Marks the words that differ between what the learner wrote and the
// improved version, so they don't have to compare two paragraphs by eye.
// Runs in the browser on text already on screen: no extra AI call.

export interface DiffWord {
  // The word as written, punctuation included.
  text: string;
  // True when the word isn't in the other version at this point.
  changed: boolean;
}

// Compared without case or surrounding punctuation, so "Movie." and "movie"
// count as the same word.
function key(word: string): string {
  return word.toLowerCase().replace(/^[^\p{L}\p{N}']+|[^\p{L}\p{N}']+$/gu, "");
}

function words(text: string): string[] {
  return text.split(/\s+/).filter(Boolean);
}

// Longest common subsequence over words. Essays are short (a few hundred
// words), so the table stays small.
export function wordDiff(before: string, after: string): { before: DiffWord[]; after: DiffWord[] } {
  const a = words(before);
  const b = words(after);
  const ka = a.map(key);
  const kb = b.map(key);
  const lcs: number[][] = Array.from({ length: a.length + 1 }, () => new Array<number>(b.length + 1).fill(0));
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      lcs[i][j] = ka[i] === kb[j] ? lcs[i + 1][j + 1] + 1 : Math.max(lcs[i + 1][j], lcs[i][j + 1]);
    }
  }
  const keptA = new Set<number>();
  const keptB = new Set<number>();
  let i = 0;
  let j = 0;
  while (i < a.length && j < b.length) {
    if (ka[i] === kb[j]) {
      keptA.add(i++);
      keptB.add(j++);
    } else if (lcs[i + 1][j] >= lcs[i][j + 1]) {
      i++;
    } else {
      j++;
    }
  }
  return {
    before: a.map((text, n) => ({ text, changed: !keptA.has(n) })),
    after: b.map((text, n) => ({ text, changed: !keptB.has(n) })),
  };
}
