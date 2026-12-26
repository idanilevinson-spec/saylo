// Stands in for the AI so the walk needs no key and can make it fail.
import http from "node:http";
let mode = "ok";
const SCORE = JSON.stringify({ fluencyScore: 72, grammarScore: 64, vocabularyScore: 70, overallScore: 69, grammarMistakes: [], overusedWords: [], suggestedVocabulary: [], generalSuggestionsHe: "דיברתם ברור. כדאי לתרגל עבר פשוט.", usefulPhrases: [] });
http.createServer((req, res) => {
  let b = ""; req.on("data", (c) => (b += c)); req.on("end", () => {
    if (req.url.startsWith("/mode/")) { mode = req.url.slice(6); return res.end(mode); }
    const body = b ? JSON.parse(b) : {};
    console.log(mode, body.stream ? "stream" : "json", body.max_tokens, JSON.stringify(body.messages ?? []).slice(0, 80));
    if (mode === "fail") { res.writeHead(400, { "content-type": "application/json" }); return res.end(JSON.stringify({ type: "error", error: { type: "invalid_request_error", message: "stub" } })); }
    const text = mode === "garbage" ? "sorry, no json" : body.max_tokens === 2048 ? SCORE : "That sounds great! What did you like most about it?";
    const msg = { id: "msg_1", type: "message", role: "assistant", model: "stub", content: [{ type: "text", text }], stop_reason: "end_turn", stop_sequence: null, usage: { input_tokens: 10, output_tokens: 10 } };
    if (!body.stream) { res.writeHead(200, { "content-type": "application/json" }); return res.end(JSON.stringify(msg)); }
    res.writeHead(200, { "content-type": "text/event-stream" });
    const ev = (t, d) => res.write(`event: ${t}\ndata: ${JSON.stringify({ type: t, ...d })}\n\n`);
    ev("message_start", { message: { ...msg, content: [], stop_reason: null } });
    ev("content_block_start", { index: 0, content_block: { type: "text", text: "" } });
    for (const w of text.split(/(?<= )/)) ev("content_block_delta", { index: 0, delta: { type: "text_delta", text: w } });
    ev("content_block_stop", { index: 0 }); ev("message_delta", { delta: { stop_reason: "end_turn", stop_sequence: null }, usage: { output_tokens: 10 } }); ev("message_stop", {}); res.end();
  });
}).listen(4010);
