"use client";

import { useMemo, useState } from "react";
import { Volume2, Play, Pause, Loader2 } from "lucide-react";
import { useNeuralSpeech, NEURAL_SPEECH_RATES } from "@/lib/speech/useNeuralSpeech";
import EnglishText from "@/components/EnglishText";
import { dialogueSsml, parseDialogue } from "@/lib/speech/dialogue";

interface ListeningPlayerProps {
  transcriptEn: string;
  // Natural-speech clips (docs/specs/connected-speech-listening.md) start
  // slower than regular clips — connected/reduced forms are the whole point
  // of that content, and full speed makes them too hard to notice at all.
  defaultRate?: (typeof NEURAL_SPEECH_RATES)[number];
  // Over a listening clip's questions: play and speed only, no transcript
  // (it would hand over the answers), so the learner can hear it again.
  compact?: boolean;
}

export default function ListeningPlayer({ transcriptEn, defaultRate = 1, compact = false }: ListeningPlayerProps) {
  const [showTranscript, setShowTranscript] = useState(false);
  const turns = useMemo(() => parseDialogue(transcriptEn), [transcriptEn]);
  const isDialogue = turns[0].speaker !== null;
  const segments = useMemo(
    () => (isDialogue ? [{ text: turns.map((t) => t.text).join(" "), ssml: dialogueSsml(turns) }] : [transcriptEn]),
    [isDialogue, turns, transcriptEn],
  );
  const { state: playback, rate, togglePlayPause, setRate } = useNeuralSpeech(
    segments,
    defaultRate
  );

  return (
    <div className={`bg-card border border-card-border rounded-lg ${compact ? "p-3" : "p-6 sm:p-8"}`}>
      <div className="flex flex-wrap items-center gap-3">
        <button
          onClick={togglePlayPause}
          // Not disabled while loading (that drops keyboard focus);
          // togglePlayPause already ignores a press while loading.
          aria-disabled={playback === "loading" || undefined}
          className="flex items-center gap-1.5 min-h-11 px-5 py-2.5 rounded-lg bg-primary text-primary-ink font-medium hover:bg-primary-hover transition-colors aria-disabled:opacity-70 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
        >
          {playback === "loading" && <Loader2 size={16} className="animate-spin" />}
          {playback === "playing" && <Pause size={16} />}
          {playback === "paused" && <Play size={16} />}
          {playback === "idle" && <Volume2 size={16} />}
          {playback === "loading"
            ? "טוען השמעה..."
            : playback === "playing"
              ? "השהו"
              : playback === "paused"
                ? "המשיכו"
                : compact
                  ? "להאזין שוב לקטע"
                  : "השמעה"}
        </button>

        <div role="group" aria-label="מהירות ההשמעה" className="flex items-center gap-1 text-sm">
          {NEURAL_SPEECH_RATES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setRate(r)}
              aria-pressed={rate === r}
              dir="ltr"
              className={`min-h-11 min-w-11 px-2 rounded-md font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                rate === r ? "bg-primary/15 text-primary-hover" : "text-muted hover:bg-background-2"
              }`}
            >
              {r}x
            </button>
          ))}
        </div>

        {!compact && (
          <button
            onClick={() => setShowTranscript((s) => !s)}
            aria-expanded={showTranscript}
            className="min-h-11 px-5 py-2.5 rounded-lg border border-card-border font-medium hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            {showTranscript ? "הסתירו תמלול" : "הציגו תמלול"}
          </button>
        )}
      </div>

      {showTranscript && !compact &&
        (isDialogue ? (
          <div dir="ltr" lang="en" className="mt-6 space-y-2 text-lg leading-relaxed text-left font-content">
            {turns.map((t, i) => (
              <p key={i} className="flex gap-3">
                <span className="w-5 shrink-0 text-sm font-bold text-muted pt-1">{t.speaker}</span>
                <span>{t.text}</span>
              </p>
            ))}
          </div>
        ) : (
          <EnglishText as="p" className="mt-6 text-lg leading-loose text-left">
            {transcriptEn}
          </EnglishText>
        ))}
    </div>
  );
}
