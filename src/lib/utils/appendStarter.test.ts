import { describe, expect, it } from "vitest";
import { appendStarter } from "./appendStarter";

describe("appendStarter", () => {
  it("starts an empty box with the opening and a space", () => {
    expect(appendStarter("", "My name is")).toBe("My name is ");
    expect(appendStarter("   ", "My name is")).toBe("My name is ");
  });

  it("closes an open sentence before the next opening", () => {
    expect(appendStarter("My name is Dana", "I am from")).toBe("My name is Dana. I am from ");
  });

  it("keeps punctuation the learner already typed", () => {
    expect(appendStarter("I like pizza!  ", "I don't like")).toBe("I like pizza! I don't like ");
    expect(appendStarter("Hi,", "I'm sorry, but")).toBe("Hi, I'm sorry, but ");
  });
});
