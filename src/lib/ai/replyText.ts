import type Anthropic from "@anthropic-ai/sdk";

type Block = Pick<Anthropic.Message, "content">["content"][number];

// A reply's text in runs: text blocks that follow each other directly are
// one run (a cited sentence comes in pieces: "...the city derby," / "on 5
// December" / ". So they didn't win", and a blank line between the pieces
// broke it up on screen); a search between two runs separates them.
function runs(blocks: Block[]): string[] {
  const out: string[] = [];
  let current: string | null = null;
  for (const b of blocks) {
    if (b.type === "text") current = (current ?? "") + b.text;
    else if (current !== null) {
      out.push(current);
      current = null;
    }
  }
  if (current !== null) out.push(current);
  return out;
}

// What the learner sees, and all the text, of a reply that may have
// searched the web.
// - visible: only the text after the last search. What the model wrote
//   before or between searches is it thinking aloud ("That result is dated
//   Dec 11... let me search again"), which the chat used to show (walk,
//   2026-12-13). With nothing after the last search, all the text, so a
//   reply is never lost.
// - all: every run, for the machine lines (correction, missions), which the
//   model may have written before a search.
export function replyTexts(message: Pick<Anthropic.Message, "content">): { visible: string; all: string } {
  const blocks = message.content;
  let start = 0;
  blocks.forEach((b, i) => {
    if (b.type !== "text") start = i + 1;
  });
  const all = runs(blocks).join("\n\n");
  const visible = runs(blocks.slice(start)).join("\n\n");
  return { visible: visible.trim() ? visible : all, all };
}
