import { describe, expect, it } from "vitest";
import { fixBelongsToMessage, splitConversationReply, streamableText, tidyStreaming } from "./conversationFix";
import { buildConversationSystemPrompt } from "./prompts/conversationPartner";

describe("splitConversationReply", () => {
  it("takes the FIX line off the reply and parses it", () => {
    const raw = `Oh nice, a beach day! By the way, it's "I went", not "I go", because it was yesterday. Who did you go with?
FIX:{"original":"Yesterday I go to the beach","better":"Yesterday I went to the beach","why":"זה קרה אתמול, אז צריך עבר"}`;
    const { reply, fix } = splitConversationReply(raw);
    expect(reply).toBe(`Oh nice, a beach day! By the way, it's "I went", not "I go", because it was yesterday. Who did you go with?`);
    expect(fix).toEqual({ original: "Yesterday I go to the beach", better: "Yesterday I went to the beach", why: "זה קרה אתמול, אז צריך עבר" });
  });

  it("leaves a reply without a correction untouched", () => {
    expect(splitConversationReply("What did you have for breakfast?")).toEqual({ reply: "What did you have for breakfast?", fix: null });
  });

  it("drops a malformed FIX line instead of reading it aloud", () => {
    const { reply, fix } = splitConversationReply("Sounds good.\nFIX: {not json");
    expect(reply).toBe("Sounds good.");
    expect(fix).toBeNull();
  });

  it("drops a 'fix' that changes nothing", () => {
    const { fix } = splitConversationReply('Fine.\nFIX:{"original":"I wake up","better":"I wake up","why":""}');
    expect(fix).toBeNull();
  });
});

describe("conversation prompt", () => {
  it("lets the teacher use Hebrew as a bridge instead of English only", () => {
    const prompt = buildConversationSystemPrompt(null, "A2");
    expect(prompt).not.toMatch(/Speak only in English/);
    expect(prompt).toMatch(/native Hebrew speaker/);
    expect(prompt).toMatch(/FIX:/);
  });

  it("asks for short spoken replies on a voice call", () => {
    expect(buildConversationSystemPrompt("You are a waiter.", "B1", false)).toMatch(/live voice call/);
  });

  it("ends a call's prompt with the length limit, stricter for beginners, and leaves text chat alone", () => {
    const call = buildConversationSystemPrompt(null, "B1", false);
    expect(call.trimEnd().split(/\n\n/).pop()).toMatch(/^Length on this call.*at most about 30 words/);
    expect(buildConversationSystemPrompt(null, "A2", false)).toMatch(/about 20 words in total/);
    expect(buildConversationSystemPrompt(null, "B1", true)).not.toMatch(/Length on this call/);
  });

  it("caps a beginner's typed replies too, and keeps the climb to one level", () => {
    expect(buildConversationSystemPrompt(null, "A1")).toMatch(/at most about 30 words.*no idioms/);
    expect(buildConversationSystemPrompt(null, "B2")).not.toMatch(/no idioms/);
    expect(buildConversationSystemPrompt(null, "B2")).toMatch(/never write more than one level above/);
  });

  it("gives the date for searched facts and forbids announcing a search", () => {
    const prompt = buildConversationSystemPrompt(null, "A2", true, null, null, null, "13 December 2026");
    expect(prompt).toContain("Today is 13 December 2026");
    expect(prompt).toMatch(/no "let me check"/);
    expect(buildConversationSystemPrompt(null, "A2", false, null, null, null, "13 December 2026")).not.toContain("Today is");
  });

  it("keeps health and legal role-plays general: no doses, real questions go to a professional", () => {
    const prompt = buildConversationSystemPrompt("You are a pharmacist.", "A2");
    expect(prompt).toMatch(/never give doses/);
    expect(prompt).toMatch(/real doctor or pharmacist/);
  });

  it("answers real distress in Hebrew with Israeli help lines, in every mode", () => {
    for (const prompt of [buildConversationSystemPrompt(null, "C1"), buildConversationSystemPrompt("You are a waiter.", "A1", false)]) {
      expect(prompt).toMatch(/simple Hebrew \(not English\)/);
      expect(prompt).toContain("1201");
      expect(prompt).toContain("101");
      expect(prompt).toMatch(/never mention children or teens to an adult/);
      expect(prompt).toMatch(/Everyday exaggeration is not distress/);
    }
  });

  it("keeps a beginner's Hebrew glosses but not an advanced learner's", () => {
    expect(buildConversationSystemPrompt(null, "A1")).toMatch(/short Hebrew gloss is welcome/);
    expect(buildConversationSystemPrompt(null, "C1")).toMatch(/keep your own replies in English/);
  });
});

describe("reply tidying", () => {
  it("drops markdown bold and the long dash", () => {
    expect(splitConversationReply("קבלה זה **receipt**.").reply).toBe("קבלה זה receipt.");
    expect(splitConversationReply("That's a solid routine — coffee helps.").reply).toBe("That's a solid routine, coffee helps.");
  });
});

describe("streamableText", () => {
  it("sends everything before the correction line", () => {
    expect(streamableText('Nice!\nWhat flavour?\nFIX:{"original":"a"')).toBe("Nice!\nWhat flavour?");
  });

  it("holds back a last line that could still become the marker", () => {
    expect(streamableText("Nice!\nF")).toBe("Nice!");
    expect(streamableText("Nice!\nFIX")).toBe("Nice!");
    expect(streamableText("Nice!\nFine")).toBe("Nice!\nFine");
  });

  it("only ever grows as more text arrives", () => {
    const full = 'Great, the beach!\nFun?\nFIX:{"original":"I go","better":"I went","why":"x"}';
    let sent = "";
    for (let i = 1; i <= full.length; i++) {
      const now = streamableText(full.slice(0, i));
      expect(now.startsWith(sent)).toBe(true);
      sent = now;
    }
    expect(sent).toBe("Great, the beach!\nFun?");
  });
});

describe("tidyStreaming", () => {
  it("drops bold marks even without their pair, and the long dash", () => {
    expect(tidyStreaming("That's **great — really")).toBe("That's great, really");
  });
});

describe("streamableText with missions", () => {
  it("never sends the missions line, even half-written", () => {
    expect(streamableText("Coming right up!\nGOALS: 1")).toBe("Coming right up!");
    expect(streamableText("Coming right up!\nGO")).toBe("Coming right up!");
    expect(streamableText("Coming right up!\nGood choice")).toBe("Coming right up!\nGood choice");
  });
});

describe("fixBelongsToMessage", () => {
  const goed = { original: "I goed to the beach", better: "I went to the beach", why: "" };

  it("drops a fix that repeats an earlier message (seen 18.12.2026)", () => {
    expect(fixBelongsToMessage(goed, "We swim a lot.")).toBeNull();
  });

  it("keeps a fix for the message just sent, despite case, punctuation and a missing word", async () => {
    const { fixBelongsToMessage: f } = await import("./conversationFix");
    expect(f(goed, "I goed to the beach yesterday.")).toEqual(goed);
    expect(f(goed, "i GOED to the beach!!")).toEqual(goed);
    expect(f({ original: "I dont like it", better: "I don't like it", why: "" }, "I don’t like it much")).not.toBeNull();
    expect(f({ original: "He go to school by bus every day", better: "He goes", why: "" }, "He go to school every day")).not.toBeNull();
  });

  it("passes null through and leaves a non-English original alone", () => {
    expect(fixBelongsToMessage(null, "hi")).toBeNull();
    const he = { original: "אני הולך", better: "I go", why: "" };
    expect(fixBelongsToMessage(he, "אני הולך לים")).toEqual(he);
  });
});
