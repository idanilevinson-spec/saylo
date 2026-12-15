"use client";

import { Volume2 } from "lucide-react";
import { speak } from "@/lib/speech/browserTts";

// A small "hear it" button after an English example line in a lesson, for a
// learner who reads English slowly or learns by ear. The browser's own
// voice: free, and an example line is short.
export default function SpeakLine({ text }: { text: string }) {
  return (
    <button
      type="button"
      onClick={() => speak(text, 0.9)}
      // It sits inside an English line (lang="en"); its label is Hebrew.
      lang="he"
      aria-label={`השמעה: ${text}`}
      className="not-prose ms-1.5 inline-flex size-8 translate-y-1 items-center justify-center rounded-full text-primary align-baseline hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-1"
    >
      <Volume2 size={16} aria-hidden="true" />
    </button>
  );
}
