import { describe, expect, it } from "vitest";
import { nextOpenStep } from "./nextStep";

const steps = [
  { href: "/vocabulary/house?start=1", status: "done" },
  { href: "/grammar/prepositions", status: "in_progress" },
  { href: "/reading/r1", status: "done" },
  { href: "/listening/l1", status: "not_started" },
  { href: "/speaking?scenario=neighbor", status: "not_started" },
];

describe("nextOpenStep", () => {
  it("is the first unfinished step without a step just left", () => {
    expect(nextOpenStep(steps)?.href).toBe("/grammar/prepositions");
  });

  it("moves on past an unfinished step the learner just left", () => {
    expect(nextOpenStep(steps, "/grammar/prepositions")?.href).toBe("/listening/l1");
  });

  it("goes back to the start of the unit after the last step", () => {
    expect(nextOpenStep(steps, "/speaking")?.href).toBe("/grammar/prepositions");
  });

  it("reads a step's path without its query string", () => {
    expect(nextOpenStep(steps, "/vocabulary/house")?.href).toBe("/grammar/prepositions");
  });

  it("is the step just left when nothing else is open", () => {
    const one = steps.map((s) => ({ ...s, status: s.href.startsWith("/grammar") ? "in_progress" : "done" }));
    expect(nextOpenStep(one, "/grammar/prepositions")?.href).toBe("/grammar/prepositions");
  });

  it("is nothing when every step is done", () => {
    expect(nextOpenStep(steps.map((s) => ({ ...s, status: "done" })), "/reading/r1")).toBeNull();
  });
});
