import type { SkillArea } from "@/types/database";

// The level test shown in parts instead of one long count ("שאלה 1 מתוך
// 36"): learners left at question 1 (17.11.2026), 2 (8.10) and 19 (27.9).
// Questions come in sort_order; consecutive questions of the same part
// form one part. Vocabulary and grammar alternate in the bank, so they
// are one part, "מילים ודקדוק". The test's length does not change.
//
// A part is at most MAX_PART_SIZE questions (2026-12-08): the 24 words and
// grammar questions were one part, "שאלה 1 מתוך 24", and the one learner
// who left mid-test left at question 19. Split into eights, each part ends
// within a couple of minutes, and in the live bank the three word parts
// line up with the levels (A1-A2, B1-B2, C1-C2).
export const MAX_PART_SIZE = 8;
export interface PlacementPart {
  label: string;
  start: number; // index of its first question
  size: number;
}

const PART_LABEL: Partial<Record<SkillArea, string>> = {
  vocabulary: "מילים ודקדוק",
  grammar: "מילים ודקדוק",
  reading: "קריאה",
  listening: "האזנה",
};

export function placementParts(skills: SkillArea[]): PlacementPart[] {
  const parts: PlacementPart[] = [];
  skills.forEach((skill, i) => {
    const label = PART_LABEL[skill] ?? skill;
    const last = parts[parts.length - 1];
    if (last && last.label === label && last.size < MAX_PART_SIZE) last.size += 1;
    else parts.push({ label, start: i, size: 1 });
  });
  return parts;
}

export function partAt(parts: PlacementPart[], index: number): { part: PlacementPart; number: number } | null {
  const i = parts.findIndex((p) => index >= p.start && index < p.start + p.size);
  return i === -1 ? null : { part: parts[i], number: i + 1 };
}
