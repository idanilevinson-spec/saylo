"use client";

import SpeakButton from "@/components/SpeakButton";
import { useEffect, useState } from "react";
import { Volume2, Play, Pause, Loader2, X } from "lucide-react";
import { speak } from "@/lib/speech/browserTts";
import { useNeuralSpeech, NEURAL_SPEECH_RATES } from "@/lib/speech/useNeuralSpeech";
import EnglishText from "@/components/EnglishText";
import PrintedPage, { DropCap, splitDropCap } from "@/components/PrintedPage";
import type { VocabularyLookupEntry } from "@/lib/content/vocabulary";
import { CEFR_ORDER } from "@/lib/assessment/cefrScoring";
import type { CefrLevel } from "@/types/database";
import { findWordInBank } from "@/lib/content/wordForms";

interface ReadingTextViewerProps {
  bodyEn: string;
  vocabByWord: Record<string, VocabularyLookupEntry>;
  // The text's level: the glossary leaves out words well below it.
  textLevel?: CefrLevel;
  // The printed page's running head.
  label?: string;
  titleEn?: string;
  // The story's title on its opening page; with it the text opens on a drop cap.
  storyTitle?: string;
}

function normalizeWord(word: string): string {
  return word.toLowerCase().replace(/[^a-z']/g, "");
}

interface TappedWord {
  // As it appears in the text ("baked"), and its bank headword ("bake").
  word: string;
  headword: string;
  entry: VocabularyLookupEntry;
}

// Only words at the text's level or one below are marked: underlining
// "employee" and "savings" in a C2 text is noise. Other forms of a bank
// word count too ("baked" is "bake"). Punctuation stays outside the
// button, so "welfare," marks just "welfare".
function tokenizeWords(
  text: string,
  vocabByWord: Record<string, VocabularyLookupEntry>,
  minLevel: number,
  onWordClick: (tapped: TappedWord) => void,
) {
  return text.split(/(\s+)/).map((token, i) => {
    if (/^\s*$/.test(token)) return <span key={i}>{token}</span>;
    const clean = normalizeWord(token);
    const found = findWordInBank(clean, vocabByWord);
    if (!found || CEFR_ORDER.indexOf(found.entry.cefr_level) < minLevel) return <span key={i}>{token}</span>;
    const [, lead, core, trail] = token.match(/^([^A-Za-z']*)(.*?)([^A-Za-z']*)$/) ?? ["", "", token, ""];
    return (
      <span key={i}>
        {lead}
        <button
          onClick={() => {
            onWordClick({ word: clean, ...found });
            speak(clean);
          }}
          className="underline decoration-dotted decoration-primary/50 hover:bg-primary/10 rounded px-0.5 transition-colors"
        >
          {core}
        </button>
        {trail}
      </span>
    );
  });
}

// Real (non-robotic) narration, paragraph by paragraph — Azure's neural
// voice when available, since a monotone browser voice can make English
// harder to understand, not easier; falls back to the free browser voice
// only if Azure is unavailable. Splitting per paragraph (rather than one
// clip for the whole passage) is what makes three things possible at
// once: clicking a specific paragraph to (re)play just that one, genuine
// pause/resume at the exact point playback was at, and adjusting speed
// without losing your place — none of which are achievable once several
// paragraphs are baked into a single audio clip.
export default function ReadingTextViewer({ bodyEn, vocabByWord, textLevel, label, titleEn, storyTitle }: ReadingTextViewerProps) {
  // Blank lines between paragraphs come through as \r\n\r\n when the
  // source SQL was saved/pasted with Windows line endings, not just \n\n
  // — matching (\r\n|\n) as one unit before requiring 2+ of them handles
  // both.
  const paragraphs = bodyEn.split(/(?:\r\n|\n){2,}/).filter((p) => p.trim().length > 0);

  const [popover, setPopover] = useState<TappedWord | null>(null);
  useEffect(() => {
    if (!popover) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setPopover(null);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [popover]);
  // Words in the text are tappable down to one level below the text.
  const textIdx = textLevel ? CEFR_ORDER.indexOf(textLevel) : 0;
  const minLevel = Math.max(0, textIdx - 1);
  // The glossary to skim before or after reading lists only the words at
  // the text's level and up, by headword, in the order they first appear:
  // "mother" and "saturday" in an A2 text are words the reader knows.
  const glossary: { word: string; entry: VocabularyLookupEntry }[] = [];
  const seen = new Set<string>();
  for (const token of bodyEn.split(/\s+/)) {
    const found = findWordInBank(normalizeWord(token), vocabByWord);
    if (found && !seen.has(found.headword) && CEFR_ORDER.indexOf(found.entry.cefr_level) >= textIdx) {
      seen.add(found.headword);
      glossary.push({ word: found.headword, entry: found.entry });
    }
  }
  const { state: playback, activeIndex: activeParagraph, rate, play, togglePlayPause, setRate: handleRateChange } =
    useNeuralSpeech(paragraphs);

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center gap-3">
        <button
          onClick={togglePlayPause}
          // Not disabled while loading (that drops keyboard focus);
          // togglePlayPause already ignores a press while loading.
          aria-disabled={playback === "loading" || undefined}
          className="inline-flex items-center gap-1.5 min-h-11 text-sm text-primary hover:underline aria-disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 rounded"
        >
          {playback === "loading" && <Loader2 size={15} className="animate-spin" />}
          {playback === "playing" && <Pause size={13} />}
          {playback === "paused" && <Play size={13} />}
          {playback === "idle" && <Volume2 size={15} />}
          {playback === "loading"
            ? "טוען הקראה..."
            : playback === "playing"
              ? "השהו"
              : playback === "paused"
                ? "המשיכו"
                : "הקריאו לי את הטקסט"}
        </button>

        <div role="group" aria-label="מהירות ההקראה" className="flex items-center gap-1 text-sm">
          {NEURAL_SPEECH_RATES.map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => handleRateChange(r)}
              aria-pressed={rate === r}
              dir="ltr"
              className={`min-h-11 min-w-11 px-2 rounded-md font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2 ${
                rate === r ? "bg-primary text-primary-ink" : "text-muted hover:bg-background-2"
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
        <span className="text-xs text-muted">מספר פסקה בשוליים מקריא אותה</span>
      </div>

      <PrintedPage label={label} titleEn={titleEn} variant="story" storyTitle={storyTitle}>
        <div className="text-lg leading-loose text-left space-y-4">
          {paragraphs.map((paragraph, pIdx) => {
            const opening = storyTitle && pIdx === 0 ? splitDropCap(paragraph) : null;
            const onWord = (tapped: TappedWord) => setPopover(tapped);
            return (
              <p
                key={pIdx}
                className={`story-para rounded-lg transition-colors ${activeParagraph === pIdx ? "story-para-active" : ""}`}
              >
                {/* The paragraph's number in the margin plays it from there. */}
                <button
                  onClick={() => play(pIdx)}
                  aria-label={`הקראת פסקה ${pIdx + 1}`}
                  title="הקראה מכאן"
                  className="story-para-num"
                >
                  <span className="story-para-num-label">
                    {activeParagraph === pIdx && playback === "loading" ? (
                      <Loader2 size={11} className="animate-spin" aria-hidden="true" />
                    ) : (
                      <Play size={8} fill="currentColor" strokeWidth={0} aria-hidden="true" />
                    )}
                    {pIdx + 1}
                  </span>
                </button>
                {opening ? (
                  <>
                    <DropCap letter={opening[0]} />
                    {opening[1]}
                    {tokenizeWords(opening[2], vocabByWord, minLevel, onWord)}
                  </>
                ) : (
                  tokenizeWords(paragraph, vocabByWord, minLevel, onWord)
                )}
              </p>
            );
          })}
        </div>
      </PrintedPage>

      {glossary.length > 0 && (
        <section aria-labelledby="glossary-title" className="mt-8">
          <h2 id="glossary-title" className="text-sm font-bold text-muted">
            מילים מהטקסט · {glossary.length}
          </h2>
          <ul className="mt-2 grid grid-cols-1 sm:grid-cols-2 gap-1.5">
            {glossary.map(({ word, entry }) => (
              <li key={word}>
                <button
                  type="button"
                  onClick={() => {
                    setPopover({ word, headword: word, entry });
                    speak(word);
                  }}
                  className="game-press flex w-full items-center justify-between gap-3 rounded-lg border border-card-border bg-card px-3 py-2 text-start transition-[border-color,transform] duration-150 hover:border-primary/50 focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  <span className="text-sm">{entry.translation_he}</span>
                  <span dir="ltr" lang="en" className="inline-flex items-center gap-1.5 font-bold text-primary">
                    <Volume2 size={13} aria-hidden="true" className="text-muted" />
                    {word}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {/* Pinned to the bottom of the screen, not the end of the page: on a
          phone the end of the page is screens away from the tapped word.
          Above the floating help and accessibility buttons on phones. */}
      <div aria-live="polite">
      {popover && (
        <div className="fixed inset-x-3 bottom-[calc(env(safe-area-inset-bottom)+4.25rem)] sm:bottom-6 z-50 mx-auto max-w-md p-4 rounded-lg bg-card border border-primary/30 shadow-[0_8px_28px_rgb(0_0_0/0.22)] flex items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2">
              <EnglishText as="span" className="font-bold text-lg">
                {popover.word}
              </EnglishText>
              <SpeakButton text={popover.word} />
            </div>
            <p className="mt-1">{popover.entry.translation_he}</p>
            {popover.headword !== popover.word && (
              <p className="mt-1 text-sm text-muted">
                צורת הבסיס: <EnglishText as="span" className="font-semibold">{popover.headword}</EnglishText>
              </p>
            )}
          </div>
          <button
            onClick={() => setPopover(null)}
            aria-label="סגירה"
            className="-m-2 inline-flex min-h-11 min-w-11 items-center justify-center rounded-lg shrink-0 text-muted hover:text-foreground hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary focus-visible:outline-offset-2"
          >
            <X size={16} />
          </button>
        </div>
      )}
      </div>
    </div>
  );
}
