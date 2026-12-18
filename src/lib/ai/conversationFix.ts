// The teacher marks a correction with one machine-readable line at the end
// of its reply (see CORRECTION_NOTE in prompts/conversationPartner.ts). The
// app shows it as a card under the learner's message, so the fix stays on
// screen after the spoken reply is gone; the line itself is never shown,
// stored in the reply text, or read aloud.

import { GOALS_MARKER } from "@/lib/ai/conversationGoals";

export const FIX_MARKER = "FIX:";

export interface ConversationFix {
  original: string;
  better: string;
  why: string;
}

const LINE = new RegExp(`^\\s*${FIX_MARKER}\\s*(\\{.*\\})\\s*$`);

function asFix(value: unknown): ConversationFix | null {
  if (!value || typeof value !== "object") return null;
  const { original, better, why } = value as Record<string, unknown>;
  if (typeof original !== "string" || typeof better !== "string") return null;
  const o = original.trim();
  const b = better.trim();
  // A "fix" that changes nothing is the invented correction this exists to
  // stop; drop it rather than show it.
  if (!o || !b || o.toLowerCase() === b.toLowerCase()) return null;
  return { original: o, better: b, why: typeof why === "string" ? why.trim() : "" };
}

// Splits a raw model reply into what the learner sees and hears, and the
// correction (if any). Every FIX line is removed from the text, even a
// malformed one, so the marker can never be read aloud.
export function splitConversationReply(raw: string): { reply: string; fix: ConversationFix | null } {
  let fix: ConversationFix | null = null;
  const kept: string[] = [];
  for (const line of raw.split(/\r?\n/)) {
    if (!line.trim().startsWith(FIX_MARKER)) {
      kept.push(line);
      continue;
    }
    const m = line.match(LINE);
    if (m && !fix) {
      try {
        fix = asFix(JSON.parse(m[1]));
      } catch {
        // malformed: dropped from the text, not shown
      }
    }
  }
  return { reply: tidy(kept.join("\n")), fix };
}

// The model sometimes repeats the correction of an EARLIER message on a new
// one (seen 18.12.2026: "I goed to the beach" shown again under "We swim a
// lot."). A fix is kept only when most of its "original" words are in the
// message the learner just sent. Word overlap, not an exact match, so a
// changed capital, apostrophe or full stop never drops a real fix.
function words(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .split(/[^a-z0-9']+/)
    .filter(Boolean);
}

export function fixBelongsToMessage(fix: ConversationFix | null, message: string): ConversationFix | null {
  if (!fix) return null;
  const original = words(fix.original);
  // Nothing English to compare (e.g. a fix quoted in Hebrew): leave it be.
  if (original.length === 0) return fix;
  const sent = new Set(words(message));
  const found = original.filter((w) => sent.has(w)).length;
  return found / original.length >= 0.6 ? fix : null;
}

// Belt and braces for what the prompt already asks: no markdown bold (it
// would show as asterisks and could be read out) and no long dash.
function tidy(text: string): string {
  return text
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\s*—\s*/g, ", ")
    .trim();
}

// Lines meant for the app, never for the learner: the correction card and
// the role-play missions (lib/ai/conversationGoals).
const MACHINE_MARKERS = [FIX_MARKER, GOALS_MARKER];

// While a reply streams in, what may already be sent: everything before a
// machine line, holding back a last line that could still turn into one
// ("F", "GO"...). The cut only ever moves forward, so the streamed text is
// always a prefix of what was sent before plus new text.
export function streamableText(raw: string): string {
  const lines = raw.split("\n");
  const out: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const start = lines[i].trimStart();
    if (MACHINE_MARKERS.some((m) => start.startsWith(m))) break;
    if (i === lines.length - 1 && start && MACHINE_MARKERS.some((m) => m.startsWith(start))) break;
    out.push(lines[i]);
  }
  // Trailing whitespace waits for what follows it, so a sent line break
  // can never be taken back.
  return out.join("\n").trimEnd();
}

// The same clean-up as a finished reply, for text that is still arriving
// (a "**" may not have its pair yet).
export function tidyStreaming(text: string): string {
  return text.replace(/\*\*/g, "").replace(/\s*—\s*/g, ", ").trimEnd();
}
