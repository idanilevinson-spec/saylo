import type Anthropic from "@anthropic-ai/sdk";

type Block = Anthropic.Message["content"][number];
const isText = (b: Block): b is Anthropic.TextBlock => b.type === "text";

// The reply a learner should see when the model searched the web: only the
// text after its last search. What it wrote before or between searches is
// it thinking aloud ("That result is dated Dec 11... let me search again"),
// which the chat used to show (walk, 2026-12-13). With nothing after the
// last search, all the text, so a reply is never lost.
export function extractReplyText(message: Pick<Anthropic.Message, "content">): string {
  const blocks = message.content;
  let start = 0;
  blocks.forEach((b, i) => {
    if (b.type === "server_tool_use" || b.type === "web_search_tool_result") start = i + 1;
  });
  const after = blocks.slice(start).filter(isText);
  const chosen = after.some((b) => b.text.trim()) ? after : blocks.filter(isText);
  return chosen.map((b) => b.text).join("\n\n");
}
