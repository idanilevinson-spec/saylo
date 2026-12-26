import { nextInUnit, type CourseProgress, type UnitProgress } from "./courseProgress";
import type { CefrLevel } from "@/types/database";

// What a learner without a level-test result can start with: one unit per
// level, opened at its first step. The learner says roughly where they are
// and practises at once; the test stays available and refines the choice.

// C1 and C2 are left out: that far up, the test (or the course map) is a
// better way in than a guess, and four choices fit a phone screen.
export const FIRST_PRACTICE_LEVELS: { level: CefrLevel; he: string }[] = [
  { level: "A1", he: "מילים ומשפטים ראשונים" },
  { level: "A2", he: "מבינים משפטים פשוטים" },
  { level: "B1", he: "מסתדרים בשיחה, עם טעויות" },
  { level: "B2", he: "קוראים ומדברים די בחופשיות" },
];

export interface FirstPracticeOption {
  level: CefrLevel;
  he: string;
  unit: UnitProgress;
  href: string;
}

export function firstPracticeOptions(course: CourseProgress): FirstPracticeOption[] {
  return FIRST_PRACTICE_LEVELS.flatMap(({ level, he }) => {
    const unit = course.units.find((u) => u.unit.level === level);
    const step = unit ? nextInUnit(unit) : null;
    // No unit, or one whose content is all unpublished: nothing to open.
    if (!unit || !step || step === "check") return [];
    return [{ level, he, unit, href: step.href }];
  });
}

// Once a unit was practised the course itself says what comes next.
export function hasStartedCourse(course: CourseProgress): boolean {
  return course.units.some((u) => u.status !== "todo");
}
