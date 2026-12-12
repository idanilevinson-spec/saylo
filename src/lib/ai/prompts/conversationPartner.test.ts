import { describe, expect, it } from "vitest";
import { buildConversationSystemPrompt } from "./conversationPartner";

describe("buildConversationSystemPrompt corrections", () => {
  it("in the typed chat, leaves the reason to the correction card", () => {
    const prompt = buildConversationSystemPrompt(null, "A2", true);
    expect(prompt).toContain("your reply itself doesn't mention the mistake at all");
  });

  it("on a call, keeps the spoken reason", () => {
    const prompt = buildConversationSystemPrompt(null, "A2", false);
    expect(prompt).not.toContain("your reply itself doesn't mention the mistake at all");
    expect(prompt).toContain("names the right form and a plain reason");
  });

  it("keeps the Hebrew comparison to mistakes that come from Hebrew", () => {
    expect(buildConversationSystemPrompt(null, "A2", true)).toContain("never make up a Hebrew word");
  });
});
