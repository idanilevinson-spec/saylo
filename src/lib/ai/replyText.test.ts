import { describe, expect, it } from "vitest";
import type Anthropic from "@anthropic-ai/sdk";
import { extractReplyText } from "./replyText";

const text = (t: string) => ({ type: "text", text: t, citations: null }) as Anthropic.TextBlock;
const search = { type: "server_tool_use", id: "s", name: "web_search", input: {} } as unknown as Anthropic.Message["content"][number];
const result = { type: "web_search_tool_result", tool_use_id: "s", content: [] } as unknown as Anthropic.Message["content"][number];

describe("extractReplyText", () => {
  it("keeps only what comes after the last search", () => {
    const content = [text("Let me check that for you."), search, result, text("That one is old. Let me search again."), search, result, text("Yes, they won!"), text("Do you watch on TV?")];
    expect(extractReplyText({ content })).toBe("Yes, they won!\n\nDo you watch on TV?");
  });

  it("is all the text when there was no search", () => {
    expect(extractReplyText({ content: [text("Hi."), text("How are you?")] })).toBe("Hi.\n\nHow are you?");
  });

  it("falls back to all the text when nothing follows the last search", () => {
    expect(extractReplyText({ content: [text("They won 89-83."), search, result] })).toBe("They won 89-83.");
  });
});
