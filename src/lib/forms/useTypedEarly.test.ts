import { describe, expect, it, vi } from "vitest";
import { readTypedEarly } from "./useTypedEarly";

describe("readTypedEarly", () => {
  it("passes on text and ticks that were there before the page's code", () => {
    const boxes: Record<string, object> = { email: { value: "a@b.co" }, password: { value: "" }, terms: { value: "on", checked: true } };
    const email = vi.fn();
    const password = vi.fn();
    const ticked = vi.fn();
    const missing = vi.fn();
    readTypedEarly({ email, password, missing, terms: { ticked } }, (id) => boxes[id] ?? null);
    expect(email).toHaveBeenCalledWith("a@b.co");
    expect(ticked).toHaveBeenCalledWith(true);
    // An empty box stays the form's own business.
    expect(password).not.toHaveBeenCalled();
    expect(missing).not.toHaveBeenCalled();
  });

  it("never ticks a box the visitor left empty", () => {
    const ticked = vi.fn();
    readTypedEarly({ terms: { ticked } }, () => ({ value: "on", checked: false }));
    expect(ticked).not.toHaveBeenCalled();
  });
});
