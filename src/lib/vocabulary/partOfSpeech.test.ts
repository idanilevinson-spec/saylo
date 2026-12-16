import { describe, expect, it } from "vitest";
import { partOfSpeechHe } from "./partOfSpeech";

describe("partOfSpeechHe", () => {
  // Every value in vocabulary_items.part_of_speech on 2026-12-16.
  const CATALOG = ["noun", "adjective", "verb", "number", "phrase", "expression", "verb phrase", "adverb", "phrasal verb", "conjunction", "exclamation", "preposition"];

  it("names every part of speech in the catalog in Hebrew", () => {
    for (const pos of CATALOG) expect(partOfSpeechHe(pos), pos).toMatch(/^[֐-׿ ]+$/);
  });

  it("ignores case and spaces", () => {
    expect(partOfSpeechHe(" Noun ")).toBe("שם עצם");
  });

  it("returns null rather than English for an unknown or empty value", () => {
    expect(partOfSpeechHe("gerund")).toBeNull();
    expect(partOfSpeechHe(null)).toBeNull();
    expect(partOfSpeechHe("")).toBeNull();
  });
});
