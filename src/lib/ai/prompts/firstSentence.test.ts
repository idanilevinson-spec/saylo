import { describe, expect, it } from "vitest";
import {
  READY_SENTENCES,
  buildFirstSentencePrompt,
  cleanFirstSentence,
  normalizeFirstSentence,
  sentenceOf,
} from "./firstSentence";
import { HEBREW_GENDER_NEUTRAL_NOTE } from "./hebrewStyle";

const practice = { he: "אתמול אכלתי פיצה", before: "Yesterday I ", after: " pizza.", options: ["eat", "ate"], answer: "ate" };

describe("normalizeFirstSentence", () => {
  it("collapses whitespace and trims", () => {
    expect(normalizeFirstSentence("  I   go\nhome  ")).toBe("I go home");
  });
  it("rejects text with no English word, too short or too long", () => {
    expect(normalizeFirstSentence("שלום לכולם")).toBeNull();
    expect(normalizeFirstSentence("a")).toBeNull();
    expect(normalizeFirstSentence("go ".repeat(80))).toBeNull();
    expect(normalizeFirstSentence(42)).toBeNull();
  });
});

describe("cleanFirstSentence", () => {
  const sentence = "Yesterday I go to school.";

  it("splits the sentence around the corrected words", () => {
    const result = cleanFirstSentence({ kind: "fix", wrong: "go", right: "went", ruleHe: "עבר: went.", practice }, sentence);
    expect(result).toMatchObject({ kind: "fix", before: "Yesterday I ", wrong: "go", right: "went", after: " to school." });
  });

  it("refuses a correction of words the visitor did not write", () => {
    expect(cleanFirstSentence({ kind: "fix", wrong: "goes", right: "went", ruleHe: "עבר.", practice }, sentence)).toBeNull();
  });

  it("keeps a correct sentence whole", () => {
    const result = cleanFirstSentence({ kind: "clean", wrong: "", right: "", ruleHe: "went נכון.", practice }, "I went home.");
    expect(result).toMatchObject({ kind: "clean", before: "I went home.", wrong: "", after: "" });
  });

  it("passes on 'unclear' and rejects a broken practice question", () => {
    expect(cleanFirstSentence({ kind: "unclear" }, sentence)).toBe("unclear");
    const bad = { ...practice, options: ["eat", "eaten"] };
    expect(cleanFirstSentence({ kind: "fix", wrong: "go", right: "went", ruleHe: "עבר.", practice: bad }, sentence)).toBeNull();
    expect(cleanFirstSentence("nope", sentence)).toBeNull();
  });
});

describe("ready sentences", () => {
  it("each has its answer among two different options", () => {
    for (const ready of READY_SENTENCES) {
      expect(ready.practice.options).toContain(ready.practice.answer);
      expect(new Set(ready.practice.options).size).toBe(2);
      expect(sentenceOf(ready)).toContain(ready.wrong);
    }
  });
});

describe("prompt", () => {
  it("carries the gender-neutral Hebrew rule and fences the sentence", () => {
    const prompt = buildFirstSentencePrompt("I go home");
    expect(prompt).toContain(HEBREW_GENDER_NEUTRAL_NOTE);
    expect(prompt).toContain("<sentence>\nI go home\n</sentence>");
  });
});
