"use client";

import { Volume2 } from "lucide-react";
import { speak } from "@/lib/speech/browserTts";

interface SpeakButtonProps {
  text: string;
  className?: string;
}

// The speaker stands in for IPA (hidden from learners), so it has to be easy
// to see and to hit: a full 44px square with a visible edge, the same as the
// games' speaker, not a bare 16px icon a child or a shaky hand keeps missing.
export default function SpeakButton({ text, className = "" }: SpeakButtonProps) {
  return (
    <button
      type="button"
      onClick={() => speak(text)}
      aria-label={`השמעת ${text}`}
      className={`inline-flex shrink-0 items-center justify-center w-11 h-11 rounded-lg border border-card-border text-primary hover:border-primary/50 hover:bg-primary/5 transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${className}`}
    >
      <Volume2 size={18} aria-hidden="true" />
    </button>
  );
}
