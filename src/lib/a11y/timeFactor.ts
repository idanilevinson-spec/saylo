"use client";

import { createContext, useContext } from "react";

// "Extra time" from the accessibility menu: every time limit in the app
// (games, timed tests) is multiplied by this, the way an exam accommodation
// gives extra time. 1.5 matches the common Israeli extended-time
// accommodation for reading difficulties more closely than doubling would,
// and keeps the speed games a game.
export const EXTRA_TIME_FACTOR = 1.5;

export const TimeFactorContext = createContext(1);

/** The multiplier for time limits: 1, or EXTRA_TIME_FACTOR when the learner asked for extra time. */
export function useTimeFactor(): number {
  return useContext(TimeFactorContext);
}

/** A time limit in whole seconds, stretched by the factor. */
export function withExtraTime(seconds: number, factor: number): number {
  return Math.round(seconds * factor);
}
