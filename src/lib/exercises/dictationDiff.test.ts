import { describe, expect, it } from "vitest";
import { dictationDiff } from "./dictationDiff";

const missed = (given: string, right: string) =>
  dictationDiff(given, right)
    .words.filter((w) => !w.ok)
    .map((w) => w.text);

describe("dictationDiff", () => {
  it("marks a misspelled word and keeps the rest right", () => {
    const d = dictationDiff("Take this medicin three times a day", "Take this medicine three times a day.");
    expect(d.correct).toBe(6);
    expect(d.total).toBe(7);
    expect(missed("Take this medicin three times a day", "Take this medicine three times a day.")).toEqual(["medicine"]);
  });

  it("a missing word doesn't push the later words out of line", () => {
    expect(
      missed(
        "I had packed the night before, I checked in online, and I had set two alarms",
        "I had packed the night before, I had checked in online, and I had set two alarms.",
      ),
    ).toEqual(["had"]);
  });

  it("ignores case, punctuation and short vs long forms", () => {
    expect(missed("i'm fine, thanks", "I am fine. Thanks!")).toEqual([]);
    expect(missed("I am fine", "I'm fine.")).toEqual([]);
    expect(missed("I fine", "I'm fine.")).toEqual(["I'm"]);
  });

  it("an extra word typed is not counted against the right words, but is counted", () => {
    expect(missed("I like the the blue jacket", "I like the blue jacket.")).toEqual([]);
    expect(dictationDiff("I like the the blue jacket", "I like the blue jacket.").extra).toBe(1);
    expect(dictationDiff("Take this medicin three times a day", "Take this medicine three times a day.").extra).toBe(1);
  });

  it("an empty answer misses every word", () => {
    expect(dictationDiff("", "I like the blue jacket.").correct).toBe(0);
  });
});
