import { describe, expect, it } from "vitest";
import { lessonLineDir, speakableEnglish, markEnglishRuns } from "./GrammarLessonContent";

// Real lines from published grammar lessons.
describe("lessonLineDir", () => {
  it("runs an English term with its Hebrew explanation right to left", () => {
    for (const line of [
      'I am: עם "אני" (לרוב מתקצר ל-I\'m)',
      "must: חובה חזקה / הכרח:",
      "have to + בסיס = חייבים, בדרך כלל בגלל חוק, כלל או נסיבות.",
      "my brother's room = החדר של אח שלי",
      "stop → stopped (תנועה קצרה + עיצור אחד: מכפילים את העיצור)",
      "maybe היא מילה, לא פועל, והיא באה בתחילת המשפט: Maybe she's busy. = She might be busy.",
    ]) {
      expect(lessonLineDir(line).dir, line).toBe("rtl");
    }
  });

  it("keeps an English sentence followed by a Hebrew gloss left to right", () => {
    for (const line of [
      "I wish I had studied harder. (לא למדתי מספיק)",
      "You mustn't smoke here. = אסור.",
      "Who is that woman? (מי)",
      "I've read three chapters. (כמות, ולכן הווה מושלם רגיל)",
    ]) {
      expect(lessonLineDir(line).dir, line).toBe("ltr");
    }
  });

  it("runs pure English left to right and leaves symbol-only lines alone", () => {
    expect(lessonLineDir("She is happy.")).toEqual({ dir: "ltr", endMark: false });
    expect(lessonLineDir("→ 3")).toEqual({ dir: undefined, endMark: false });
  });

  it("marks a right-to-left line that ends inside English punctuation", () => {
    expect(lessonLineDir("any: בשאלות ובשלילה: Do you have any milk? I don't have any money.")).toEqual({
      dir: "rtl",
      endMark: true,
    });
    expect(lessonLineDir("must: חובה חזקה / הכרח:").endMark).toBe(false);
    expect(lessonLineDir("there is + יחיד או בלתי ספיר: There is a cat in the garden").endMark).toBe(false);
  });
});

describe("speakableEnglish", () => {
  it("reads an all-English example line", () => {
    expect(speakableEnglish("I have a dog. The dog is very friendly.")).toBe("I have a dog. The dog is very friendly.");
  });
  it("reads only the English sentence before a Hebrew gloss", () => {
    expect(speakableEnglish("I wish I had studied harder. (לא למדתי מספיק)")).toBe("I wish I had studied harder.");
  });
  it("never reads a Hebrew line, so a 'not correct' example is never heard as a model", () => {
    expect(speakableEnglish("לא נכון: I am teacher.")).toBeNull();
    expect(speakableEnglish("a לפני עיצור: a dog, a book, a car")).toBeNull();
    expect(speakableEnglish("טעויות נפוצות")).toBeNull();
  });
});

describe("markEnglishRuns", () => {
  type N = { type: string; value?: string; tagName?: string; properties?: Record<string, unknown>; children?: N[] };
  const text = (value: string): N => ({ type: "text", value });
  const el = (tagName: string, ...children: N[]): N => ({ type: "element", tagName, properties: {}, children });
  const spans = (n: N): string[] =>
    (n.children ?? []).flatMap((c) => (c.tagName === "span" ? [`${c.properties?.lang}:${c.children?.[0]?.value}`] : spans(c)));

  it("marks English inside a Hebrew line", () => {
    const root = el("root", el("p", text("לא נכון: I am teacher.")));
    markEnglishRuns(root);
    expect(spans(root)).toEqual(["en:I am teacher."]);
  });

  it("marks English alone in bold inside a Hebrew line", () => {
    const root = el("root", el("p", text("משתמשים ב-"), el("strong", text("the")), text(" לפני דבר מסוים")));
    markEnglishRuns(root);
    expect(spans(root)).toEqual(["en:the"]);
  });

  it("marks the Hebrew gloss inside an English line", () => {
    const root = el("root", el("p", text("I wish I had studied harder. (לא למדתי מספיק)")));
    markEnglishRuns(root);
    expect(spans(root)).toEqual(["he: (לא למדתי מספיק)"]);
  });

  it("leaves an all-English line and plain Hebrew alone", () => {
    const root = el("root", el("p", text("She has a cat.")), el("p", text("רק עברית כאן")));
    markEnglishRuns(root);
    expect(spans(root)).toEqual([]);
  });

  it("keeps the line's text unchanged", () => {
    const line = "לפני תנועה (a, e, i, o, u בהגייה): an apple, an hour";
    const root = el("root", el("p", text(line)));
    markEnglishRuns(root);
    const flat = (n: N): string => (n.type === "text" ? n.value ?? "" : (n.children ?? []).map(flat).join(""));
    expect(flat(root)).toBe(line);
  });
});
