import { describe, expect, it } from "vitest";
import type Anthropic from "@anthropic-ai/sdk";
import { replyTexts } from "./replyText";

type Block = Anthropic.Message["content"][number];
const text = (t: string) => ({ type: "text", text: t, citations: null }) as Anthropic.TextBlock;
const search = { type: "server_tool_use", id: "s", name: "web_search", input: {} } as unknown as Block;
const result = { type: "web_search_tool_result", tool_use_id: "s", content: [] } as unknown as Block;
const code = { type: "code_execution_tool_result", tool_use_id: "c", content: {} } as unknown as Block;

describe("replyTexts", () => {
  it("shows only what comes after the last search", () => {
    const content = [text("Let me check that for you."), search, result, text("That one is old. Let me search again."), search, result, code, text("Yes, they won! Do you watch on TV?")];
    expect(replyTexts({ content }).visible).toBe("Yes, they won! Do you watch on TV?");
  });

  it("joins the pieces of a cited sentence without breaking it", () => {
    const content = [search, result, text("Their last game was the derby,"), text(" on 5 December, a 2-2 draw"), text(". So they didn't win!")];
    expect(replyTexts({ content }).visible).toBe("Their last game was the derby, on 5 December, a 2-2 draw. So they didn't win!");
  });

  it("keeps a machine line written before the search in all the text", () => {
    const content = [text("Let me check.\nGOALS: 1,2"), search, result, text("They won.")];
    const { visible, all } = replyTexts({ content });
    expect(visible).toBe("They won.");
    expect(all).toContain("GOALS: 1,2");
  });

  it("is all the text when there was no search", () => {
    expect(replyTexts({ content: [text("Hi. "), text("How are you?")] }).visible).toBe("Hi. How are you?");
  });

  it("falls back to all the text when nothing follows the last search", () => {
    expect(replyTexts({ content: [text("They won 89-83."), search, result] }).visible).toBe("They won 89-83.");
  });
});
