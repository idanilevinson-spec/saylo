import { describe, expect, it } from "vitest";
import {
  KIDS_STATIONS,
  LISTEN_OPTIONS,
  READ_OPTIONS,
  buildKidsQuestions,
  buildKidsTower,
  mixLetters,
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
    it(`asks every word once per round, with the answer always reachable (${shuffle.name})`, () => {
      for (const station of [...KIDS_STATIONS, buildKidsTower(shuffle)]) {
        const questions = buildKidsQuestions(station, shuffle);
        expect(questions).toHaveLength(18);
        const listen = questions.slice(0, 6);
        const read = questions.slice(6, 12);
        const spell = questions.slice(12);
        expect(listen.every((q) => q.kind === "listen" && q.options.length === LISTEN_OPTIONS)).toBe(true);
        expect(read.every((q) => q.kind === "read" && q.options.length === READ_OPTIONS)).toBe(true);
        expect(spell.every((q) => q.kind === "spell")).toBe(true);
        for (const round of [listen, read, spell]) {
          expect(new Set(round.map((q) => q.word.en)).size).toBe(6);
        }
        for (const q of [...listen, ...read]) {
          const names = q.options.map((o) => o.en);
          expect(names).toContain(q.word.en);
          expect(new Set(names).size).toBe(names.length);
        }
        for (const q of spell) {
          expect([...q.letters].sort().join("")).toBe(q.word.en.split("").sort().join(""));
          expect(q.letters.join("")).not.toBe(q.word.en);
        }
      }
    });
  }

  it("never hands over a word already in order", () => {
    expect(mixLetters("cat", keepOrder).join("")).toBe("tac");
    expect(mixLetters("egg", keepOrder).join("")).toBe("gge");
    expect(mixLetters("bed", reverse).join("")).toBe("deb");
  });

  it("builds the tower from one word of each station", () => {
    const tower = buildKidsTower(keepOrder);
    expect(tower.words).toHaveLength(KIDS_STATIONS.length);
    tower.words.forEach((word, i) => expect(KIDS_STATIONS[i].words).toContainEqual(word));
  });
});

describe("stars and progress", () => {
  it("always gives at least one star and three for about one slip in ten", () => {
    expect(starsFor(0, 18)).toBe(3);
    expect(starsFor(2, 18)).toBe(3);
    expect(starsFor(3, 18)).toBe(2);
    expect(starsFor(6, 18)).toBe(2);
    expect(starsFor(7, 18)).toBe(1);
    expect(starsFor(18, 18)).toBe(1);
    expect(starsFor(0, 0)).toBe(3);
  });

  it("keeps the best stars when merging", () => {
    expect(mergeKidsProgress({ animals: 2, food: 3 }, { animals: 3, food: 1, home: 1 })).toEqual({
      animals: 3,
      food: 3,
      home: 1,
    });
  });

  it("drops unknown stations and bad values when parsing", () => {
    expect(parseKidsProgress({ animals: 3, food: 7, nope: 2, home: "3", tower: 2 })).toEqual({ animals: 3, tower: 2 });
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
