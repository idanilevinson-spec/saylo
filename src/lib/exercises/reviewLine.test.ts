import { describe, expect, it } from "vitest";
import { reviewLine } from "./reviewLine";

describe("reviewLine", () => {
  it("shows the quoted word of a word question with its answer", () => {
    expect(reviewLine("mcq", { prompt: 'מה המילה באנגלית עבור "סוס"?', options: ["cow", "horse"], correctIndex: 1 })).toEqual({
      asked: "סוס",
      answer: "horse",
    });
  });

  it("keeps a whole question when there is no quoted word", () => {
    expect(reviewLine("mcq", { prompt: "Which one is a pet?", options: ["lion", "cat"], correctIndex: 1 })).toEqual({
      asked: "Which one is a pet?",
      answer: "cat",
    });
  });

  it("shows the sentence of a blank and the word that fills it", () => {
    expect(reviewLine("fill_blank", { sentence: "She ___ a dog.", correctAnswer: "has" })).toEqual({
      asked: "She ___ a dog.",
      answer: "has",
    });
  });

  it("has only the answer for a reorder question", () => {
    expect(reviewLine("reorder", { tokens: ["cats", "I", "like"], correctOrder: [1, 2, 0] })).toEqual({
      asked: null,
      answer: "I like cats",
    });
  });
});
