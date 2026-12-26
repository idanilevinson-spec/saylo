import { beforeEach, describe, expect, it, vi } from "vitest";

const insert = vi.fn();
vi.mock("@/lib/supabase/browserClient", () => ({ supabase: { from: () => ({ insert }) } }));

import { ensureTrialRow } from "./startTrial";

describe("ensureTrialRow", () => {
  beforeEach(() => {
    insert.mockReset();
    vi.spyOn(console, "error").mockImplementation(() => {});
  });

  it("writes the row once when it works", async () => {
    insert.mockResolvedValue({ error: null });
    expect(await ensureTrialRow("p1", 0)).toBe(true);
    expect(insert).toHaveBeenCalledTimes(1);
    expect(insert.mock.calls[0][0]).toMatchObject({ profile_id: "p1", status: "trialing" });
  });

  it("counts a row that is already there as done", async () => {
    insert.mockResolvedValue({ error: { code: "23505", message: "duplicate" } });
    expect(await ensureTrialRow("p1", 0)).toBe(true);
    expect(insert).toHaveBeenCalledTimes(1);
  });

  it("tries again after a dropped connection", async () => {
    insert.mockResolvedValueOnce({ error: { code: "", message: "Failed to fetch" } }).mockResolvedValue({ error: null });
    expect(await ensureTrialRow("p1", 0)).toBe(true);
    expect(insert).toHaveBeenCalledTimes(2);
  });

  it("says so when it never works", async () => {
    insert.mockResolvedValue({ error: { code: "", message: "Failed to fetch" } });
    expect(await ensureTrialRow("p1", 0)).toBe(false);
    expect(insert).toHaveBeenCalledTimes(3);
  });
});
