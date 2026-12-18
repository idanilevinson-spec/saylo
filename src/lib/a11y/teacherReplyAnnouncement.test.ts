import { describe, expect, it } from "vitest";
import type { ConversationMessage } from "@/types/database";
import { replyToAnnounce, teacherReplyAnnouncement } from "./teacherReplyAnnouncement";

const msg = (id: string, role: "user" | "assistant", content: string, correction: ConversationMessage["correction"] = null): ConversationMessage => ({
  id,
  conversation_id: "c",
  role,
  content,
  created_at: "2026-12-18T00:00:00Z",
  correction,
});

describe("teacherReplyAnnouncement", () => {
  it("reads the teacher's reply", () => {
    expect(teacherReplyAnnouncement(msg("a", "assistant", " Great! Where do you live? "))).toBe("המורה: Great! Where do you live?");
  });

  it("reads the correction first, as it appears on screen", () => {
    const m = msg("a", "assistant", "Nice.", { original: "I goed", better: "I went", why: "past" });
    expect(teacherReplyAnnouncement(m)).toBe("תיקון: עדיף לכתוב I went. המורה: Nice.");
  });

  it("says nothing for the learner's own message or an empty reply", () => {
    expect(teacherReplyAnnouncement(msg("u", "user", "hi"))).toBe("");
    expect(teacherReplyAnnouncement(msg("a", "assistant", "  "))).toBe("");
  });
});

describe("replyToAnnounce", () => {
  const history = [msg("1", "assistant", "Hi"), msg("2", "user", "hello")];

  it("announces a new stored teacher reply", () => {
    const next = [...history, msg("3", "assistant", "How are you?")];
    expect(replyToAnnounce(next, "1")?.id).toBe("3");
  });

  it("skips the streaming bubble, the reply already seen, and a learner message last", () => {
    expect(replyToAnnounce([...history, msg("stream-9", "assistant", "How")], "1")).toBeNull();
    expect(replyToAnnounce([...history, msg("3", "assistant", "x")], "3")).toBeNull();
    expect(replyToAnnounce(history, "1")).toBeNull();
    expect(replyToAnnounce([], null)).toBeNull();
  });
});
