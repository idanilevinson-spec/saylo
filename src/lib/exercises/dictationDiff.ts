import { normalizeAnswer } from "./grade";

// A dictation is graded as a whole sentence, so one slip in a long B2
// sentence marks it wrong. Showing only the right sentence then leaves the
// learner hunting for the mistake. This marks, word by word, which words of
// the right sentence the learner wrote and which they missed or misspelled.
//
// Words are compared after the same normalizing as grading (case,
// punctuation, "I'm" = "I am"), matched in order with a longest common
// subsequence, so one missing word doesn't push every later word out of line.

export interface DictationWord {
  text: string; // the word as it appears in the right sentence
  ok: boolean;
}

export interface DictationDiff {
  words: DictationWord[];
  correct: number;
  total: number;
  // Typed words that match nothing in the right sentence ("the the").
  extra: number;
}

function parts(word: string): string[] {
  const n = normalizeAnswer(word);
  return n ? n.split(" ") : [];
}

export function dictationDiff(given: string, correctSentence: string): DictationDiff {
  const display = correctSentence.trim().split(/\s+/).filter(Boolean);
  // Each display word expands to one or more normalized parts ("I'm" -> i am).
  const owner: number[] = [];
  const right: string[] = [];
  display.forEach((w, i) => {
    for (const p of parts(w)) {
      right.push(p);
      owner.push(i);
    }
  });
  const typed = normalizeAnswer(given).split(" ").filter(Boolean);

  // LCS table over parts.
  const n = right.length;
  const m = typed.length;
  const t: number[][] = Array.from({ length: n + 1 }, () => new Array<number>(m + 1).fill(0));
  for (let i = n - 1; i >= 0; i--) {
    for (let j = m - 1; j >= 0; j--) {
      t[i][j] = right[i] === typed[j] ? t[i + 1][j + 1] + 1 : Math.max(t[i + 1][j], t[i][j + 1]);
    }
  }
  const matched = new Array<boolean>(n).fill(false);
  for (let i = 0, j = 0; i < n && j < m; ) {
    if (right[i] === typed[j]) {
      matched[i] = true;
      i++;
      j++;
    } else if (t[i + 1][j] >= t[i][j + 1]) i++;
    else j++;
  }

  // A display word is right when all its parts were matched. A word that
  // normalizes to nothing (a lone dash) counts as right.
  const ok = display.map(() => true);
  owner.forEach((w, k) => {
    if (!matched[k]) ok[w] = false;
  });
  const words = display.map((text, i) => ({ text, ok: ok[i] }));
  const extra = m - matched.filter(Boolean).length;
  return { words, correct: words.filter((w) => w.ok).length, total: words.length, extra };
}
