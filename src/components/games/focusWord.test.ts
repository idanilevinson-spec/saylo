import { describe, expect, it } from "vitest";
import { focusWordOf } from "./GameKit";

describe("focusWordOf", () => {
  it("pulls the quoted word out of a word question", () => {
    expect(focusWordOf('מה המילה באנגלית עבור "סוס"?')).toEqual({ lead: "מה המילה באנגלית עבור", word: "סוס" });
    expect(focusWordOf('What does "nuance" mean?')).toBeNull(); // text after the quote: not a headline question
    expect(focusWordOf('מה המשמעות של "take off"?')).toEqual({ lead: "מה המשמעות של", word: "take off" });
  });

  it("leaves ordinary questions alone", () => {
    expect(focusWordOf("What did the writer buy that evening?")).toBeNull();
    expect(focusWordOf('He said "hi" and "bye"?')).toBeNull();
  });
});
