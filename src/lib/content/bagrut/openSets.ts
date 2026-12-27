import type { BagrutModuleCode } from "./moduleFormats";
import { getPublishableSampleUnit, getPublishableSampleUnits, type BagrutSampleUnit } from "./sampleUnits";

// One practice set per questionnaire that is open to everyone, on its public
// page, with no account. Someone who searches for a questionnaire by name
// wants to practise it now; every other set stays in the app.
//
// Only the questionnaires that school students sit as a written exam and
// whose sets follow the exam's structure (not A, whose texts are longer than
// the exam's). The last set of each, so whoever signs up afterwards starts
// the app's first set fresh.
const OPEN_SETS: Partial<Record<BagrutModuleCode, string>> = { C: "3", E: "6", G: "6" };

export const OPEN_SET_CODES = Object.keys(OPEN_SETS) as BagrutModuleCode[];

export interface OpenSet {
  unit: BagrutSampleUnit;
  // How many more sets of this questionnaire wait in the app.
  moreSets: number;
}

export function getOpenSet(code: BagrutModuleCode): OpenSet | null {
  const slug = OPEN_SETS[code];
  const unit = slug ? getPublishableSampleUnit(code, slug) : undefined;
  return unit ? { unit, moreSets: getPublishableSampleUnits(code).length - 1 } : null;
}
