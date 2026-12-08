import { NextResponse } from "next/server";
import { z } from "zod";
import { anthropic, CLAUDE_MODEL, extractText, parseJsonResponse } from "@/lib/ai/claudeClient";
import {
  FIRST_SENTENCE_MAX_LENGTH,
  buildFirstSentencePrompt,
  cleanFirstSentence,
  normalizeFirstSentence,
} from "@/lib/ai/prompts/firstSentence";
import { clientIp, supportHash } from "@/lib/support/identity";
import { consumeRateLimit } from "@/lib/support/rateLimit";

// The teacher's answer to the one sentence a visitor writes on /try, before
// any account exists. Open to everyone, so it is one short AI call behind a
// daily limit per IP (counted with the support chat's limiter, under its own
// key), and nothing is stored: not the sentence, not the answer.
export const maxDuration = 30;

// A curious visitor tries a handful of sentences; a script gets no further.
const SENTENCES_PER_IP_PER_DAY = 12;

const Body = z.object({
  sentence: z.string().max(FIRST_SENTENCE_MAX_LENGTH * 2),
  // The page shows the notice about AI next to the box; sending is agreeing.
  consent: z.literal(true),
});

export async function POST(request: Request) {
  const parsed = Body.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return NextResponse.json({ error: "invalid_request" }, { status: 400 });
  const sentence = normalizeFirstSentence(parsed.data.sentence);
  if (!sentence) return NextResponse.json({ error: "unclear" }, { status: 422 });

  const allowed = await consumeRateLimit(
    [{ hash: supportHash("ip", `first-sentence:${clientIp(request)}`), limit: SENTENCES_PER_IP_PER_DAY }],
    "message",
  );
  if (!allowed) return NextResponse.json({ error: "rate_limited" }, { status: 429 });

  try {
    const message = await anthropic.messages.create(
      {
        model: CLAUDE_MODEL,
        max_tokens: 400,
        thinking: { type: "disabled" },
        messages: [{ role: "user", content: buildFirstSentencePrompt(sentence) }],
      },
      { signal: request.signal },
    );
    const result = cleanFirstSentence(parseJsonResponse(extractText(message)), sentence);
    if (result === "unclear") return NextResponse.json({ error: "unclear" }, { status: 422 });
    if (!result) return NextResponse.json({ error: "failed" }, { status: 502 });
    return NextResponse.json(result, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    if (request.signal.aborted) return new Response(null, { status: 499 });
    console.error("first sentence failed", error);
    return NextResponse.json({ error: "failed" }, { status: 502 });
  }
}
