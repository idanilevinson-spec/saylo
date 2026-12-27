import { describe, expect, it } from "vitest";
import { BAGRUT_MODULE_FORMATS, getModuleFormat, modulesForUnits } from "./moduleFormats";

describe("BAGRUT_MODULE_FORMATS", () => {
  it("has all seven modules, A through G", () => {
    expect(Object.keys(BAGRUT_MODULE_FORMATS).sort()).toEqual(["A", "B", "C", "D", "E", "F", "G"]);
  });

  it("cites a source for every module, verified or not", () => {
    for (const format of Object.values(BAGRUT_MODULE_FORMATS)) {
      expect(format.sourceNotesHe.trim().length).toBeGreaterThan(0);
    }
  });

  it("gives every verified module at least one section with points", () => {
    for (const format of Object.values(BAGRUT_MODULE_FORMATS)) {
      if (!format.verified) continue;
      expect(format.sections.length).toBeGreaterThan(0);
      for (const section of format.sections) {
        expect(section.points).toBeGreaterThan(0);
      }
    }
  });

  it("leaves unverified modules with no sections, so nothing gets built on unconfirmed structure", () => {
    for (const format of Object.values(BAGRUT_MODULE_FORMATS)) {
      if (format.verified) continue;
      expect(format.sections).toEqual([]);
    }
  });

  it("sums each verified module's section points to 100", () => {
    for (const format of Object.values(BAGRUT_MODULE_FORMATS)) {
      if (!format.verified) continue;
      const total = format.sections.reduce((sum, s) => sum + s.points, 0);
      expect(total).toBe(100);
    }
  });
});

// The Ministry's current structure, so a later edit can't drift back to the
// prep guides' older one (docs/specs/bagrut-track.md §2.3).
describe("the current questionnaires", () => {
  const shape = (code: "A" | "B" | "D" | "F") => {
    const f = getModuleFormat(code);
    return [f.timeMinutes, ...f.sections.map((s) => s.points)];
  };

  it("A is reading only, with no listening", () => {
    expect(shape("A")).toEqual([75, 100]);
    expect(getModuleFormat("A").sections[0].nameHe).toBe("הבנת הנקרא");
  });

  it("B, D and F: 90 minutes for external examinees, a school grade for everyone else", () => {
    expect(shape("B")).toEqual([90, 100]);
    expect(shape("D")).toEqual([90, 70, 30]);
    expect(shape("F")).toEqual([90, 60, 40]);
    for (const f of Object.values(BAGRUT_MODULE_FORMATS)) {
      expect(!!f.schoolGradeHe, f.code).toBe(["B", "D", "F"].includes(f.code));
    }
  });
});

describe("modulesForUnits", () => {
  it("maps 3 יח\"ל to A, B, C", () => {
    expect(modulesForUnits(3).sort()).toEqual(["A", "B", "C"]);
  });

  it("maps 4 יח\"ל to C, D, E", () => {
    expect(modulesForUnits(4).sort()).toEqual(["C", "D", "E"]);
  });

  it("maps 5 יח\"ל to E, F, G", () => {
    expect(modulesForUnits(5).sort()).toEqual(["E", "F", "G"]);
  });
});

describe("getModuleFormat", () => {
  it("returns the requested module's format", () => {
    expect(getModuleFormat("E").timeMinutes).toBe(75);
  });
});
