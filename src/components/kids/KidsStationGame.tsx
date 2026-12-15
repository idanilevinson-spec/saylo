"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import QuestionHeading from "@/components/a11y/QuestionHeading";
import { useRevealNext } from "@/lib/a11y/useRevealNext";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Volume2, X } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import { playCompleteSound, playCorrectSound, playIncorrectSound } from "@/lib/sound/effects";
import { hebrewSpeechSupported, speak, speakHebrew } from "@/lib/speech/browserTts";
import { shuffle } from "@/lib/utils/shuffle";
import {
  buildKidsQuestions,
  starsFor,
  type KidsQuestion,
  type KidsStars,
  type KidsStation,
  type KidsWord,
} from "@/lib/kids/stations";
import Bip, { type BipMood } from "./Bip";
import KidsPicture from "./KidsPicture";
import { KIDS_FROM_KEY, Star } from "./KidsMap";

// One station, start to finish:
//   meet   — each word once: its picture, how it sounds, how it's written.
//   listen — hear a word, tap its picture (no reading needed).
//   read   — see a picture, tap its written word.
//   spell  — see a picture, build its word from mixed-up letters.
// A wrong tap never ends anything: Bip tilts its head and the child tries
// again. Right/wrong is decided here from the station's own content, so the
// answer is felt the instant the finger lands; saving (XP, review queue,
// stars) happens afterwards through the callbacks.

const SPEECH_RATE = 0.8;
const NEXT_DELAY = 1150;

type Phase = "meet" | "play" | "done";

export interface KidsStationResult {
  stars: KidsStars;
  total: number;
  firstTry: number;
}

interface KidsStationGameProps {
  station: KidsStation;
  // A word's last question was answered: `clean` = no slip on it anywhere.
  onWordSettled?: (word: KidsWord, clean: boolean) => void;
  onFinish?: (result: KidsStationResult) => void;
  onReplay: () => void;
  mapHref?: string;
  nextStation?: { href: string; nameHe: string } | null;
  // The tower's mixed show starts straight at the questions: its words
  // were all met at their own stations.
  skipMeet?: boolean;
}

// Whether the device has a Hebrew voice. Voices load late in some browsers
// (Chrome fires voiceschanged), so this listens rather than asks once.
function useHebrewVoice(): boolean {
  const [ok, setOk] = useState(false);
  useEffect(() => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    const check = () => setOk(hebrewSpeechSupported());
    check();
    window.speechSynthesis.addEventListener("voiceschanged", check);
    return () => window.speechSynthesis.removeEventListener("voiceschanged", check);
  }, []);
  return ok;
}

const HEADINGS: Record<KidsQuestion["kind"], string> = {
  listen: "מקשיבים ובוחרים תמונה",
  read: "איזו מילה מתאימה לתמונה?",
  spell: "בונים את המילה מהאותיות",
};

export default function KidsStationGame({
  station,
  onWordSettled,
  onFinish,
  onReplay,
  mapHref = "/games/kids",
  nextStation,
  skipMeet = false,
}: KidsStationGameProps) {
  const [phase, setPhase] = useState<Phase>(skipMeet ? "play" : "meet");
  const [meetIndex, setMeetIndex] = useState(0);
  // Built after mount: the order is random, and random must not run while
  // the server renders the same component.
  const [questions, setQuestions] = useState<KidsQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  // spell: which letter tiles have been placed, in order.
  const [placed, setPlaced] = useState<number[]>([]);
  const [nopeTile, setNopeTile] = useState<number | null>(null);
  const [solved, setSolved] = useState(false);
  const [mood, setMood] = useState<BipMood>("idle");
  const [beat, setBeat] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [result, setResult] = useState<KidsStationResult | null>(null);

  // Questions that took more than one try, and the words they were about.
  const slips = useRef(new Set<number>());
  const missed = useRef(new Set<string>());
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const nopeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const callbacks = useRef({ onWordSettled, onFinish });
  useEffect(() => {
    callbacks.current = { onWordSettled, onFinish };
  });

  useEffect(() => {
    // Client-only by design (see the comment on `questions`).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setQuestions(buildKidsQuestions(station, shuffle));
    return () => {
      if (timer.current) clearTimeout(timer.current);
      if (nopeTimer.current) clearTimeout(nopeTimer.current);
    };
  }, [station]);

  const say = useCallback((word: string) => speak(word, SPEECH_RATE), []);
  const hebrewVoice = useHebrewVoice();

  const question = phase === "play" && questions ? questions[index] : null;
  // The finish screen replaces the last question: move focus to its heading
  // so the station's result is what gets read next.
  const doneRef = useRef<HTMLHeadingElement>(null);
  useRevealNext(phase === "done", doneRef);
  const meetWord = station.words[meetIndex];

  // Each new word is said aloud as it appears. On the very first card some
  // browsers stay silent until the child has tapped something; the big
  // listen button is right there for that.
  useEffect(() => {
    if (phase === "meet") say(meetWord.en);
  }, [phase, meetWord, say]);
  useEffect(() => {
    if (question && question.kind !== "read") say(question.word.en);
  }, [question, say]);

  function startPlay() {
    setPhase("play");
    setMood("idle");
  }

  function slip(q: KidsQuestion, message: string) {
    slips.current.add(index);
    missed.current.add(q.word.en);
    setMood("oops");
    setBeat((b) => b + 1);
    setAnnouncement(message);
    playIncorrectSound();
  }

  function solve(q: KidsQuestion, all: KidsQuestion[]) {
    setSolved(true);
    setMood("happy");
    setBeat((b) => b + 1);
    setAnnouncement(`נכון! ${q.word.en}, ${q.word.he}`);
    playCorrectSound();
    if (q.kind !== "listen") say(q.word.en);
    // The spelling round is each word's last question.
    if (q.kind === "spell") callbacks.current.onWordSettled?.(q.word, !missed.current.has(q.word.en));

    const isLast = index === all.length - 1;
    timer.current = setTimeout(() => {
      if (isLast) {
        const final: KidsStationResult = {
          stars: starsFor(slips.current.size, all.length),
          total: all.length,
          firstTry: all.length - slips.current.size,
        };
        setResult(final);
        setPhase("done");
        setMood("cheer");
        playCompleteSound();
        try {
          window.sessionStorage.setItem(KIDS_FROM_KEY, station.slug);
        } catch {
          // No storage: the map just won't show Bip walking.
        }
        callbacks.current.onFinish?.(final);
      } else {
        setIndex((i) => i + 1);
        setWrongPicks([]);
        setPlaced([]);
        setNopeTile(null);
        setSolved(false);
        setMood("idle");
      }
    }, NEXT_DELAY);
  }

  function choose(option: KidsWord) {
    if (!question || !questions || question.kind === "spell" || solved || wrongPicks.includes(option.en)) return;
    if (option.en !== question.word.en) {
      setWrongPicks((picks) => [...picks, option.en]);
      slip(question, "לא זה. נסו שוב");
      if (question.kind === "listen") timer.current = setTimeout(() => say(question.word.en), 450);
      return;
    }
    solve(question, questions);
  }

  function placeTile(tile: number) {
    if (!question || !questions || question.kind !== "spell" || solved || placed.includes(tile)) return;
    const wanted = question.word.en[placed.length];
    if (question.letters[tile] !== wanted) {
      setNopeTile(tile);
      if (nopeTimer.current) clearTimeout(nopeTimer.current);
      nopeTimer.current = setTimeout(() => setNopeTile(null), 380);
      slip(question, "האות הזאת לא כאן. נסו אות אחרת");
      return;
    }
    const next = [...placed, tile];
    setPlaced(next);
    setMood("idle");
    if (next.length === question.word.en.length) solve(question, questions);
  }

  // The keyboard, for a class sitting at computers: 1–4 pick an answer, and
  // in the spelling round typing a letter places it.
  const actions = useRef({ choose, placeTile });
  useEffect(() => {
    actions.current = { choose, placeTile };
  });
  const placedRef = useRef(placed);
  useEffect(() => {
    placedRef.current = placed;
  }, [placed]);
  useEffect(() => {
    if (!question) return;
    function onKey(e: KeyboardEvent) {
      if (!question || e.metaKey || e.ctrlKey || e.altKey) return;
      if (question.kind === "spell") {
        const key = e.key.toLowerCase();
        if (key.length !== 1 || key < "a" || key > "z") return;
        e.preventDefault();
        const free = question.letters.map((_, i) => i).filter((i) => !placedRef.current.includes(i));
        const tile = free.find((i) => question.letters[i] === key);
        // A letter that isn't on the table at all is ignored, not punished.
        if (tile !== undefined) actions.current.placeTile(tile);
        return;
      }
      const n = Number(e.key);
      if (Number.isInteger(n) && n >= 1 && n <= question.options.length) {
        e.preventDefault();
        actions.current.choose(question.options[n - 1]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question]);

  const roundSize = station.words.length;
  const top = (
    <header className="flex items-center gap-3">
      <Link
        href={mapHref}
        aria-label="חזרה למפה"
        className="game-press shrink-0 inline-flex w-11 h-11 items-center justify-center rounded-xl text-muted hover:text-foreground hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
      >
        <X size={22} aria-hidden="true" />
      </Link>
      <div className="flex-1 min-w-0">
        <h1 className="font-bold leading-tight truncate">
          {station.nameHe} <EnglishText className="text-muted font-medium text-sm">{station.nameEn}</EnglishText>
        </h1>
        {phase === "play" && questions && (
          <div
            className="kids-progress mt-2"
            role="progressbar"
            aria-label="התקדמות בתחנה"
            aria-valuemin={0}
            aria-valuemax={questions.length}
            aria-valuenow={index + (solved ? 1 : 0)}
          >
            {questions.map((q, i) => (
              <span
                key={i}
                data-state={i < index || (i === index && solved) ? "done" : i === index ? "now" : "todo"}
                data-break={i > 0 && i % roundSize === 0}
              />
            ))}
          </div>
        )}
      </div>
    </header>
  );

  // ---------- Meet the words ----------
  if (phase === "meet") {
    const last = meetIndex === station.words.length - 1;
    return (
      <div className="kids-world max-w-xl mx-auto px-4 pt-6 pb-12">
        {top}
        <div className="mt-6 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-xl font-bold">קודם מכירים את המילים</h2>
            <p className="text-sm text-muted" aria-live="polite">
              מילה {meetIndex + 1} מתוך {station.words.length}
            </p>
          </div>
          <Bip mood="idle" className="w-16 shrink-0" />
        </div>

        <div key={meetWord.en} className="kids-card kids-enter mt-4 rounded-3xl px-5 py-7 flex flex-col items-center text-center">
          {/* The picture itself is a button too: tapping what you see is the
              first thing a child tries. */}
          <button
            type="button"
            onClick={() => say(meetWord.en)}
            aria-label={`השמעת המילה ${meetWord.en}`}
            className="kids-wiggle rounded-3xl focus-visible:outline-3 focus-visible:outline-primary focus-visible:outline-offset-4"
          >
            <KidsPicture name={meetWord.en} className="w-40 h-40 sm:w-48 sm:h-48" />
          </button>
          <div className="mt-4 flex items-center gap-4" dir="ltr">
            <button type="button" className="kids-listen" data-size="sm" onClick={() => say(meetWord.en)} aria-label={`השמעת המילה ${meetWord.en}`}>
              <Volume2 size={26} aria-hidden="true" />
            </button>
            <EnglishText className="text-5xl font-bold leading-none">{meetWord.en}</EnglishText>
          </div>
          <p className="mt-3 text-lg font-medium opacity-70">{meetWord.he}</p>
        </div>

        <div className="mt-6 flex flex-col gap-3">
          <button
            type="button"
            className="kids-button w-full"
            onClick={() => (last ? startPlay() : setMeetIndex((i) => i + 1))}
          >
            {last ? "מתחילים לשחק" : "המילה הבאה"}
            <ArrowLeft size={20} aria-hidden="true" />
          </button>
          {!last && (
            <button
              type="button"
              onClick={startPlay}
              className="self-center min-h-11 px-3 text-sm text-muted underline underline-offset-4 hover:text-foreground focus-visible:outline-2 focus-visible:outline-primary rounded-lg"
            >
              מכירים כבר? ישר למשחק
            </button>
          )}
        </div>
      </div>
    );
  }

  // ---------- Finished ----------
  if (phase === "done" && result) {
    return (
      <div className="kids-world max-w-xl mx-auto px-4 pt-6 pb-12">
        {top}
        <div className="mt-6 flex flex-col items-center text-center">
          <Bip mood="cheer" className="w-32" />
          <p className="kids-onair chyron text-xl mt-4" dir="ltr" lang="en">
            <i aria-hidden="true" />
            ON AIR
          </p>
          <h2 ref={doneRef} tabIndex={-1} className="mt-3 text-2xl font-bold focus:outline-none">{skipMeet ? "השידור הגדול עלה לאוויר!" : "התחנה משדרת!"}</h2>
          <p className="mt-3 flex gap-2" dir="ltr" role="img" aria-label={`${result.stars} כוכבים מתוך 3`}>
            {[1, 2, 3].map((n) => (
              <span key={n} className={result.stars >= n ? "kids-star-land" : ""} style={{ animationDelay: `${n * 180}ms` }}>
                <Star on={result.stars >= n} size={52} />
              </span>
            ))}
          </p>
          <p className="mt-2 text-muted">
            {result.firstTry} מתוך {result.total} בניסיון הראשון
          </p>
        </div>

        <h3 className="mt-8 font-bold">המילים של {skipMeet ? "השידור" : "התחנה"}</h3>
        <ul className="mt-3 grid grid-cols-3 gap-2.5">
          {station.words.map((word) => (
            <li key={word.en}>
              <button
                type="button"
                onClick={() => say(word.en)}
                aria-label={`השמעת ${word.en}, ${word.he}`}
                className="kids-card kids-choice w-full px-2 pt-2 pb-2.5 flex flex-col items-center"
              >
                <KidsPicture name={word.en} className="w-14 h-14" />
                <EnglishText className="mt-1 font-bold leading-tight">{word.en}</EnglishText>
                <span className="text-xs opacity-70 leading-tight">{word.he}</span>
              </button>
            </li>
          ))}
        </ul>

        <div className="mt-8 flex flex-col gap-3">
          {nextStation ? (
            <Link href={nextStation.href} className="kids-button w-full">
              לתחנה הבאה: {nextStation.nameHe}
              <ArrowLeft size={20} aria-hidden="true" />
            </Link>
          ) : (
            <Link href={mapHref} className="kids-button w-full">
              חזרה למפה
              <ArrowLeft size={20} aria-hidden="true" />
            </Link>
          )}
          <div className="grid grid-cols-2 gap-3">
            <button type="button" className={`kids-button ${nextStation ? "" : "col-span-2"}`} data-tone="quiet" onClick={onReplay}>
              <RotateCcw size={18} aria-hidden="true" />
              {skipMeet ? "שידור חדש" : "שוב"}
            </button>
            {nextStation && (
              <Link href={mapHref} className="kids-button" data-tone="quiet">
                למפה
              </Link>
            )}
          </div>
        </div>
      </div>
    );
  }

  // ---------- Play ----------
  if (!question) {
    return <div className="kids-world max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  const stateOf = (option: KidsWord) =>
    solved ? (option.en === question.word.en ? "right" : "idle-locked") : wrongPicks.includes(option.en) ? "wrong" : "idle";

  return (
    <div className="kids-world max-w-xl mx-auto px-4 pt-6 pb-12">
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {top}

      <div key={`${question.kind}-${question.word.en}`} className="kids-enter">
        {/* Each question replaces the last one, and the answer that had focus
            goes with it: put focus here so the keyboard and screen reader
            carry on into the new question instead of the top of the page. */}
        <QuestionHeading label={`שאלה ${index + 1} מתוך ${questions?.length ?? 0}`} />
        <div className="mt-6 flex items-center justify-between gap-4">
          {/* Tall enough for the answer line, so nothing below jumps when it appears. */}
          <div className="flex-1 min-w-0 min-h-[4.25rem]">
            <h2 className="flex items-center gap-2 text-xl font-bold leading-snug">
              {HEADINGS[question.kind]}
              {/* A child who doesn't read Hebrew fluently yet can hear what to do. */}
              {hebrewVoice && (
                <button
                  type="button"
                  onClick={() => speakHebrew(HEADINGS[question.kind])}
                  aria-label="להקריא את ההוראה"
                  className="inline-flex size-11 shrink-0 items-center justify-center rounded-full text-primary hover:bg-primary/10 focus-visible:outline-3 focus-visible:outline-primary focus-visible:outline-offset-2"
                >
                  <Volume2 size={22} aria-hidden="true" />
                </button>
              )}
            </h2>
            {solved && (
              <p className="mt-1 text-lg">
                <EnglishText className="font-bold">{question.word.en}</EnglishText>
                <span className="text-muted"> · {question.word.he}</span>
              </p>
            )}
          </div>
          <Bip mood={mood} beat={beat} className="w-20 shrink-0" />
        </div>

        {question.kind === "listen" && (
          <>
            <div className="mt-4 flex justify-center">
              <button type="button" className="kids-listen" onClick={() => say(question.word.en)} aria-label="השמעת המילה שוב">
                <Volume2 size={40} aria-hidden="true" />
              </button>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-3.5 sm:max-w-sm sm:mx-auto" role="group" aria-label="תמונות לבחירה">
              {question.options.map((option) => {
                const state = stateOf(option);
                return (
                  <button
                    key={option.en}
                    type="button"
                    disabled={solved || state === "wrong"}
                    onClick={() => choose(option)}
                    data-state={state}
                    // Named by meaning, not by the English word: the word is
                    // what's being asked.
                    aria-label={`תמונה: ${option.he}`}
                    className="kids-card kids-choice aspect-square grid place-items-center p-3"
                  >
                    <KidsPicture name={option.en} className="w-[72%] h-[72%]" />
                  </button>
                );
              })}
            </div>
          </>
        )}

        {question.kind === "read" && (
          <>
            <div className="kids-card mt-4 mx-auto w-44 h-44 sm:w-52 sm:h-52 rounded-3xl grid place-items-center">
              <KidsPicture name={question.word.en} className="w-[76%] h-[76%]" title={question.word.he} />
            </div>
            <div className="mt-6 flex flex-col gap-3" role="group" aria-label="מילים לבחירה" dir="ltr">
              {question.options.map((option) => {
                const state = stateOf(option);
                return (
                  <button
                    key={option.en}
                    type="button"
                    disabled={solved || state === "wrong"}
                    onClick={() => choose(option)}
                    data-state={state}
                    className="kids-card kids-choice min-h-16 px-5 text-center"
                  >
                    <EnglishText className="text-3xl font-bold">{option.en}</EnglishText>
                  </button>
                );
              })}
            </div>
          </>
        )}

        {question.kind === "spell" && (
          <>
            <div className="mt-4 flex items-center justify-center gap-4">
              <div className="kids-card w-36 h-36 sm:w-44 sm:h-44 rounded-3xl grid place-items-center">
                <KidsPicture name={question.word.en} className="w-[76%] h-[76%]" title={question.word.he} />
              </div>
              <button type="button" className="kids-listen" data-size="sm" onClick={() => say(question.word.en)} aria-label="השמעת המילה שוב">
                <Volume2 size={26} aria-hidden="true" />
              </button>
            </div>

            {/* The word, growing letter by letter. */}
            <p
              className="kids-slots mt-6"
              dir="ltr"
              lang="en"
              data-solved={solved}
              aria-label={`המילה עד עכשיו: ${placed.map((i) => question.letters[i]).join("") || "ריקה"}`}
            >
              {question.word.en.split("").map((letter, i) => (
                <span key={i} data-filled={i < placed.length} aria-hidden="true">
                  {i < placed.length ? letter : ""}
                </span>
              ))}
            </p>

            <div className="mt-6 flex flex-wrap justify-center gap-2.5" role="group" aria-label="אותיות לבחירה" dir="ltr">
              {question.letters.map((letter, i) => {
                const used = placed.includes(i);
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={solved || used}
                    onClick={() => placeTile(i)}
                    data-state={used ? "used" : nopeTile === i ? "nope" : "idle"}
                    aria-label={`האות ${letter}`}
                    className="kids-card kids-choice kids-tile"
                  >
                    <EnglishText>{letter}</EnglishText>
                  </button>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
