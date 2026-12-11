import { describe, expect, it } from "vitest";
import { sm2, SM2_INITIAL_STATE } from "@/lib/srs/sm2";
import { tomorrowLines } from "./tomorrow";

describe("tomorrowLines", () => {
  it("says nothing when nothing is waiting", () => {
    expect(tomorrowLines({ missedWords: 0, missedOther: 0 })).toEqual([]);
  });

  it("lists words, then other mistakes", () => {
    const lines = tomorrowLines({ missedWords: 3, missedOther: 1 });
    expect(lines.map((l) => l.href)).toEqual(["/review", "/mistakes"]);
    expect(lines[0].text).toBe("3 מילים שטעיתם בהן חוזרות לחזרה החכמה");
    expect(lines[1].text).toBe("הטעות מהיום מחכה במחברת הטעויות");
  });

  it("only promises what smart review does: a wrong word is due after one day", () => {
    expect(sm2(SM2_INITIAL_STATE, false).intervalDays).toBe(1);
  });
});
