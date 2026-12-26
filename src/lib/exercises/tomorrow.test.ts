import { describe, expect, it } from "vitest";
import { sm2, SM2_INITIAL_STATE } from "@/lib/srs/sm2";
import { tomorrowLines } from "./tomorrow";

describe("tomorrowLines", () => {
  it("says nothing when nothing is waiting", () => {
    expect(tomorrowLines({ missedWords: 0, missedGrammar: false })).toEqual([]);
  });

  it("lists words, then the grammar topic", () => {
    const lines = tomorrowLines({ missedWords: 3, missedGrammar: true });
    expect(lines.map((l) => l.href)).toEqual(["/review", "/mistakes"]);
    expect(lines[0].text).toBe("3 מילים שטעיתם בהן חוזרות לחזרה החכמה");
    expect(lines[1].text).toBe("נושא הדקדוק הזה מחכה לחזרה במחברת הטעויות");
  });

  it("only promises what smart review does: a wrong word is due after one day", () => {
    expect(sm2(SM2_INITIAL_STATE, false).intervalDays).toBe(1);
  });
});
