import { describe, expect, it } from "vitest";
import { filledSentence } from "./spokenSentence";

describe("filledSentence", () => {
  it("fills the blank and drops the base-form cue", () => {
    expect(filledSentence({ sentence: "My mother ___ up at six every day. (get)", correctAnswer: "gets" })).toBe(
      "My mother gets up at six every day.",
    );
  });
  it("keeps a sentence without a cue as is", () => {
    expect(filledSentence({ sentence: "This is my brother, and this is ___ wife.", correctAnswer: "his" })).toBe(
      "This is my brother, and this is his wife.",
    );
  });
});
