import { describe, expect, it } from "vitest";
import { wordDiff } from "./wordDiff";

const changed = (ws: { text: string; changed: boolean }[]) => ws.filter((w) => w.changed).map((w) => w.text);

describe("wordDiff", () => {
  it("marks the corrected words on both sides", () => {
    const d = wordDiff(
      "Last weekend I go to the beach with my freinds. We eated pizza.",
      "Last weekend I went to the beach with my friends. We ate pizza.",
    );
    expect(changed(d.before)).toEqual(["go", "freinds.", "eated"]);
    expect(changed(d.after)).toEqual(["went", "friends.", "ate"]);
  });

  it("ignores case and punctuation around a word", () => {
    const d = wordDiff("we saw a Movie", "We saw a movie.");
    expect(changed(d.before)).toEqual([]);
    expect(changed(d.after)).toEqual([]);
  });

  it("marks added and dropped words", () => {
    const d = wordDiff("I like very pizza", "I really like pizza");
    expect(changed(d.before)).toEqual(["very"]);
    expect(changed(d.after)).toEqual(["really"]);
  });

  it("keeps every word, in order", () => {
    const d = wordDiff("a b c", "a x c");
    expect(d.before.map((w) => w.text).join(" ")).toBe("a b c");
    expect(d.after.map((w) => w.text).join(" ")).toBe("a x c");
  });
});
