import type { ExerciseType } from "@/types/database";
import type {
  McqContent,
  FillBlankContent,
  MatchContent,
  ReorderContent,
  DictationContent,
  McqResponse,
  FillBlankResponse,
  MatchResponse,
  ReorderResponse,
  DictationResponse,
} from "@/types/exercises";

export function gradeExercise(
  type: ExerciseType,
  content: Record<string, unknown>,
  response: Record<string, unknown>
): boolean {
  switch (type) {
    case "mcq": {
      const c = content as unknown as McqContent;
      const r = response as unknown as McqResponse;
      return r.selectedIndex === c.correctIndex;
    }
    case "fill_blank": {
      const c = content as unknown as FillBlankContent;
      const r = response as unknown as FillBlankResponse;
      const given = normalize(r.text);
      return [c.correctAnswer, ...(c.acceptedAnswers ?? [])].some((a) => normalize(a) === given);
    }
    case "match": {
      const c = content as unknown as MatchContent;
      const r = response as unknown as MatchResponse;
      if (r.pairs.length !== c.pairs.length) return false;
      return c.pairs.every((pair) =>
        r.pairs.some((rp) => rp.left === pair.left && rp.right === pair.right)
      );
    }
    case "reorder": {
      const c = content as unknown as ReorderContent;
      const r = response as unknown as ReorderResponse;
      // Compared as words, not token positions: in "Had I known, I would
      // have come" the two "I" tiles are interchangeable, and picking the
      // second one first is not a mistake.
      if (r.order.length !== c.tokens.length || new Set(r.order).size !== r.order.length) return false;
      if (r.order.some((i) => c.tokens[i] === undefined)) return false;
      // Exact, case included: "the chef" in the middle is not "The chef".
      const given = r.order.map((i) => c.tokens[i]).join(" ");
      const right = [c.correctOrder.map((i) => c.tokens[i]).join(" "), ...(c.acceptedSentences ?? [])];
      return right.includes(given);
    }
    case "dictation": {
      const c = content as unknown as DictationContent;
      const r = response as unknown as DictationResponse;
      return normalize(r.text) === normalize(c.correctAnswer);
    }
  }
}

// Typed answers are compared after normalizing both sides the same way, so
// that only the English counts, not how it was keyed in:
// - curly apostrophes and quotes (the iPhone keyboard's default) count as
//   straight ones: "isn’t" is "isn't";
// - short and long forms are equal: "isn't" = "is not", "can't" = "cannot",
//   "there's" = "there is", "I'm" = "I am";
// - punctuation is ignored: in a dictation "Can I have a coffee please" is
//   right even without the comma and the question mark.
// - a negation without its apostrophe ("isnt", "dont") is the short form;
// 's after a name ("Noa's") and 'd (had or would?) are left alone.
export function normalizeAnswer(text: string): string {
  return text
    .normalize("NFKC")
    .toLowerCase()
    .replace(/[‘’ʼ`´]/g, "'")
    .replace(/[“”]/g, '"')
    // A phone keyboard makes the apostrophe the hardest key, so a negation
    // typed without it ("isnt", "dont") is the short form. Only spellings
    // that are no other English word: not "were", "its", "well" or "cant".
    .replace(/\b(is|are|was|were|do|does|did|has|have|had|could|would|should|must|need)nt\b/g, "$1n't")
    .replace(/\bwont\b/g, "won't")
    .replace(/\bim\b/g, "i'm")
    .replace(/\bive\b/g, "i've")
    .replace(/\b(you|they)re\b/g, "$1're")
    .replace(/\bwon't\b/g, "will not")
    .replace(/\bcan't\b/g, "can not")
    .replace(/\bcannot\b/g, "can not")
    .replace(/\bshan't\b/g, "shall not")
    .replace(/n't\b/g, " not")
    .replace(/'re\b/g, " are")
    .replace(/'ve\b/g, " have")
    .replace(/'ll\b/g, " will")
    .replace(/\bi'm\b/g, "i am")
    .replace(/\b(it|that|there|here|he|she|what|where|who|how)'s\b/g, "$1 is")
    .replace(/[.,!?;:"()]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const normalize = normalizeAnswer;
