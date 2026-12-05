import { describe, expect, it } from "vitest";
import {
  KIDS_STATIONS,
  LISTEN_OPTIONS,
  READ_OPTIONS,
  buildKidsQuestions,
  mergeKidsProgress,
  nextKidsStation,
  parseKidsProgress,
  starsFor,
  totalKidsStars,
} from "./stations";
import { KIDS_PICTURE_NAMES } from "@/components/kids/pictureNames";

const keepOrder = <T,>(items: T[]) => [...items];
const reverse = <T,>(items: T[]) => [...items].reverse();

describe("kids stations content", () => {
  it("has six words per station and no word twice anywhere", () => {
    const all = KIDS_STATIONS.flatMap((s) => s.words.map((w) => w.en));
    for (const station of KIDS_STATIONS) expect(station.words).toHaveLength(6);
    expect(new Set(all).size).toBe(all.length);
  });

  it("has a drawn picture for every word and every cover", () => {
    for (const station of KIDS_STATIONS) {
      expect(KIDS_PICTURE_NAMES).toContain(station.cover);
      for (const word of station.words) expect(KIDS_PICTURE_NAMES).toContain(word.en);
    }
  });

  it("uses unique slugs", () => {
    const slugs = KIDS_STATIONS.map((s) => s.slug);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});

describe("buildKidsQuestions", () => {
  for (const shuffle of [keepOrder, reverse]) {
    it(`asks every word once per round, with the answer among the options (${shuffle.name})`, () => {
      for (const station of KIDS_STATIONS) {
        const questions = buildKidsQuestions(station, shuffle);
        expect(questions).toHaveLength(12);
        const listen = questions.slice(0, 6);
        const read = questions.slice(6);
        expect(listen.every((q) => q.kind === "listen" && q.options.length === LISTEN_OPTIONS)).toBe(true);
        expect(read.every((q) => q.kind === "read" && q.options.length === READ_OPTIONS)).toBe(true);
        for (const round of [listen, read]) {
          expect(new Set(round.map((q) => q.word.en)).size).toBe(6);
        }
        for (const q of questions) {
          const names = q.options.map((o) => o.en);
          expect(names).toContain(q.word.en);
          expect(new Set(names).size).toBe(names.length);
        }
      }
    });
  }
});

describe("stars and progress", () => {
  it("always gives at least one star and three for at most one slip", () => {
    expect(starsFor(0)).toBe(3);
    expect(starsFor(1)).toBe(3);
    expect(starsFor(2)).toBe(2);
    expect(starsFor(4)).toBe(2);
    expect(starsFor(5)).toBe(1);
    expect(starsFor(40)).toBe(1);
  });

  it("keeps the best stars when merging", () => {
    expect(mergeKidsProgress({ animals: 2, food: 3 }, { animals: 3, food: 1, home: 1 })).toEqual({
      animals: 3,
      food: 3,
      home: 1,
    });
  });

  it("drops unknown stations and bad values when parsing", () => {
    expect(parseKidsProgress({ animals: 3, food: 7, nope: 2, home: "3" })).toEqual({ animals: 3 });
    expect(parseKidsProgress(null)).toEqual({});
    expect(parseKidsProgress("x")).toEqual({});
  });

  it("points to the first unplayed station, then to none", () => {
    expect(nextKidsStation({})?.slug).toBe("animals");
    expect(nextKidsStation({ animals: 1 })?.slug).toBe("food");
    const all = Object.fromEntries(KIDS_STATIONS.map((s) => [s.slug, 3])) as Record<string, 3>;
    expect(nextKidsStation(all)).toBeNull();
    expect(totalKidsStars(all)).toBe(18);
  });
});
