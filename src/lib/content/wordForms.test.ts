import { describe, expect, it } from "vitest";
import { findWordInBank } from "./wordForms";

const bank = {
  bake: { part_of_speech: "verb" },
  stop: { part_of_speech: "verb" },
  study: { part_of_speech: "verb" },
  teach: { part_of_speech: "verb" },
  play: { part_of_speech: "verb" },
  cloud: { part_of_speech: "noun" },
  box: { part_of_speech: "noun" },
  child: { part_of_speech: "noun" },
  new: { part_of_speech: "adjective" },
  even: { part_of_speech: "adverb" },
  us: { part_of_speech: "pronoun" },
  disappointed: { part_of_speech: "adjective" },
};
const head = (w: string) => findWordInBank(w, bank)?.headword ?? null;

describe("findWordInBank", () => {
  it("finds the word itself first", () => {
    expect(head("disappointed")).toBe("disappointed");
    expect(head("Cloud")).toBe("cloud");
  });

  it("finds a verb's base form from -ed and -ing", () => {
    expect(head("baked")).toBe("bake");
    expect(head("stopped")).toBe("stop");
    expect(head("studied")).toBe("study");
    expect(head("playing")).toBe("play");
    expect(head("baking")).toBe("bake");
  });

  it("finds irregular forms", () => {
    expect(head("taught")).toBe("teach");
    expect(head("children")).toBe("child");
  });

  it("finds plurals", () => {
    expect(head("clouds")).toBe("cloud");
    expect(head("boxes")).toBe("box");
  });

  it("doesn't match an ending to a word of the wrong kind", () => {
    expect(head("news")).toBeNull(); // not "new"
    expect(head("evening")).toBeNull(); // not "even"
    expect(head("uses")).toBeNull(); // not "us"
  });
});
