import { describe, expect, it } from "vitest";
import { buildTeacherActions, weakGrammarTopics, withoutLeadStep } from "./teacherActions";

describe("buildTeacherActions", () => {
  it("turns real data into one-tap steps", () => {
    expect(
      buildTeacherActions({
        weakTopics: [{ nameHe: "Present Perfect", slug: "present-perfect" }],
        dueWords: 12,
        daysSinceConversation: 5,
      }),
    ).toEqual([
      { kind: "grammar", label: "לחזור על Present Perfect", href: "/grammar/present-perfect" },
      { kind: "review", label: "12 מילים מחכות לחזרה", href: "/review" },
      { kind: "conversation", label: "שיחה קצרה עם המורה", href: "/speaking" },
    ]);
  });

  it("says 'one word' for one word, and skips a conversation they just had", () => {
    expect(buildTeacherActions({ weakTopics: [], dueWords: 1, daysSinceConversation: 0 })).toEqual([
      { kind: "review", label: "מילה אחת מחכה לחזרה", href: "/review" },
    ]);
  });

  it("invents nothing for a quiet account except the first conversation", () => {
    expect(buildTeacherActions({ weakTopics: [], dueWords: 0, daysSinceConversation: 1 })).toEqual([]);
    expect(buildTeacherActions({ weakTopics: [], dueWords: 0, daysSinceConversation: null })).toHaveLength(1);
  });
});

describe("withoutLeadStep", () => {
  const actions = buildTeacherActions({
    weakTopics: [{ nameHe: "Present Perfect", slug: "present-perfect" }],
    dueWords: 7,
    daysSinceConversation: 1,
  });

  it("drops the action that is already the course's next step", () => {
    expect(withoutLeadStep(actions, "/grammar/present-perfect?from=course").map((a) => a.kind)).toEqual(["review"]);
  });

  it("keeps everything when the lead goes elsewhere or is unknown", () => {
    expect(withoutLeadStep(actions, "/vocabulary/food")).toHaveLength(2);
    expect(withoutLeadStep(actions, null)).toHaveLength(2);
  });
});

describe("weakGrammarTopics", () => {
  const ans = (slug: string, correct: boolean) => ({ nameHe: slug, slug, correct });

  it("ignores a single miss", () => {
    expect(weakGrammarTopics([ans("pp", false), ans("pp", true)])).toEqual([]);
  });

  it("names a topic still missed, most misses first", () => {
    const answers = [ans("a", false), ans("b", false), ans("a", false), ans("b", false), ans("a", false), ans("c", true)];
    expect(weakGrammarTopics(answers).map((t) => t.slug)).toEqual(["a", "b"]);
  });

  it("drops a topic once the latest 10 answers are mostly right", () => {
    // Newest first: 9 right, then the old misses fall outside the latest 10.
    const answers = [...Array.from({ length: 9 }, () => ans("a", true)), ans("a", false), ans("a", false), ans("a", false)];
    expect(weakGrammarTopics(answers)).toEqual([]);
    // 2 misses in the latest 10 but 80% right: not weak either.
    expect(weakGrammarTopics([...Array.from({ length: 8 }, () => ans("a", true)), ans("a", false), ans("a", false)])).toEqual([]);
  });
});
