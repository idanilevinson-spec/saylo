// What a screen reader hears when the AI teacher's reply has finished
// arriving in the text chat. The chat list itself is not a live region (the
// reply streams in word by word, which would be read in fragments), so the
// page puts this text, once, into a hidden polite live region.
//
// Pure, so it is tested on its own; the page decides WHEN to announce.

import type { ConversationMessage } from "@/types/database";

export function teacherReplyAnnouncement(message: Pick<ConversationMessage, "role" | "content" | "correction">): string {
  if (message.role !== "assistant") return "";
  const reply = message.content.trim();
  if (!reply) return "";
  const better = message.correction?.better?.trim();
  // The correction card sits under the learner's own message, before the
  // reply, so it is read first, the way it appears on screen.
  return better ? `תיקון: עדיף לכתוב ${better}. המורה: ${reply}` : `המורה: ${reply}`;
}

// Which new reply, if any, to announce. `seenId` is the id of the last
// teacher reply already present (announced, or there when the page loaded);
// a streaming bubble (id "stream-…") is never announced, only the stored
// reply that replaces it.
export function replyToAnnounce(
  messages: ConversationMessage[],
  seenId: string | null
): ConversationMessage | null {
  const last = messages[messages.length - 1];
  if (!last || last.role !== "assistant") return null;
  if (last.id.startsWith("stream-")) return null;
  if (last.id === seenId) return null;
  return last;
}
