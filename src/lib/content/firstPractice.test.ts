import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase/browserClient", () => ({ supabase: {} }));

import { COURSE_UNITS } from "./course";
import { stepHref, summarizeUnit, type CourseProgress, type ResolvedStep, type StepStatus } from "./courseProgress";
import { FIRST_PRACTICE_LEVELS, firstPracticeOptions, hasStartedCourse } from "./firstPractice";
import { dailyLessonPool } from "./topicMastery";

function course(statusOf: (unitId: string, index: number) => StepStatus = () => "todo", withSteps = true): CourseProgress {
  const units = COURSE_UNITS.map((unit) => {
    const steps: ResolvedStep[] = withSteps
      ? unit.steps.map((step, i) => ({
          ...step,
          contentId: step.ref,
          titleHe: step.ref,
          titleEn: null,
          href: stepHref(step.kind, { id: step.ref, key: step.ref }),
          minutes: 5,
          status: statusOf(unit.id, i),
        }))
      : [];
    return summarizeUnit(unit, steps, false);
  });
  return { level: null, units, current: units[0] };
}

describe("firstPracticeOptions", () => {
  it("opens the first step of each level's first unit, straight into its first question", () => {
    const options = firstPracticeOptions(course());
    expect(options.map((o) => o.level)).toEqual(FIRST_PRACTICE_LEVELS.map((l) => l.level));
    for (const o of options) {
      expect(o.unit.unit).toBe(COURSE_UNITS.find((u) => u.level === o.level));
      // ?start=1 skips the topic page (vocabulary/[topicSlug]/page.tsx).
      expect(o.href).toMatch(/^\/vocabulary\/[a-z-]+\?start=1$/);
    }
  });

  it("leaves out a level with nothing to open instead of linking nowhere", () => {
    expect(firstPracticeOptions(course(undefined, false))).toEqual([]);
  });
});

describe("hasStartedCourse", () => {
  it("turns on with the first answer in any unit", () => {
    expect(hasStartedCourse(course())).toBe(false);
    expect(hasStartedCourse(course((id, i) => (id === "b1-1" && i === 0 ? "started" : "todo")))).toBe(true);
  });
});

describe("dailyLessonPool", () => {
  const topics = [{ cefr_level: "C2" as const }, { cefr_level: "A2" as const }, { cefr_level: "B1" as const }];

  it("uses the learner's level when there is one", () => {
    expect(dailyLessonPool(topics, [topics[2]])).toEqual([topics[2]]);
  });

  it("gives someone without a level the easiest topics left", () => {
    expect(dailyLessonPool(topics, [])).toEqual([topics[1]]);
  });
});
