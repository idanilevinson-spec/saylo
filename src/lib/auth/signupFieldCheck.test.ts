import { describe, expect, it } from "vitest";
import { checkSignupFields } from "./signupFieldCheck";

const ok = { displayName: "נועה", age: "16", email: "noa@example.com", password: "secret1" };

describe("checkSignupFields", () => {
  it("passes valid input", () => {
    expect(checkSignupFields(ok)).toBeNull();
  });

  it("flags only the name when the name is blank", () => {
    expect(checkSignupFields({ ...ok, displayName: "   " })?.field).toBe("name");
  });

  it("flags only the age when the age is out of range, not a whole number, or empty", () => {
    for (const age of ["3", "120", "15.5", "", "abc"]) {
      expect(checkSignupFields({ ...ok, age })?.field).toBe("age");
    }
    expect(checkSignupFields({ ...ok, age: "4" })).toBeNull();
    expect(checkSignupFields({ ...ok, age: "119" })).toBeNull();
  });

  it("flags an email without @ or domain", () => {
    for (const email of ["noa", "noa@", "noa@gmail", "no a@gmail.com"]) {
      expect(checkSignupFields({ ...ok, email })?.field).toBe("email");
    }
  });

  it("flags a password shorter than 6", () => {
    expect(checkSignupFields({ ...ok, password: "12345" })?.field).toBe("password");
  });

  it("reports fields in screen order", () => {
    expect(checkSignupFields({ displayName: "", age: "1", email: "x", password: "" })?.field).toBe("name");
    expect(checkSignupFields({ ...ok, age: "1", email: "x", password: "" })?.field).toBe("age");
  });

  it("speaks gender-neutral Hebrew (plural address)", () => {
    const msgs = [
      checkSignupFields({ ...ok, displayName: "" }),
      checkSignupFields({ ...ok, age: "" }),
      checkSignupFields({ ...ok, email: "x" }),
    ].map((p) => p?.message ?? "");
    for (const m of msgs) expect(m).toMatch(/^כתבו/);
  });
});

describe("isEmailShaped", () => {
  it("accepts a normal address with spaces around it and rejects partial ones", async () => {
    const { isEmailShaped } = await import("./signupFieldCheck");
    expect(isEmailShaped(" noa@example.com ")).toBe(true);
    for (const e of ["", "noa", "noa@", "@example.com", "noa@example"]) expect(isEmailShaped(e)).toBe(false);
  });
});
