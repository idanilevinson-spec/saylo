"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ArrowLeft, RotateCcw, Volume2, X } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import { playCompleteSound, playCorrectSound, playIncorrectSound } from "@/lib/sound/effects";
import { speak } from "@/lib/speech/browserTts";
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
import { Star } from "./KidsMap";

// One station, start to finish, in three short acts:
//   1. meet   — each word once: its picture, how it sounds, how it's written.
//   2. listen — hear a word, tap its picture (no reading needed).
//   3. read   — see a picture, tap its written word.
// A wrong tap never ends anything: that choice fades, Bip tilts its head,
// and the child tries again. Right/wrong is decided here from the station's
// own content, so the answer is felt the instant the finger lands; saving
// (XP, review queue, stars) happens afterwards through the callbacks.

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
  // A word's last question was answered: `clean` = never tapped wrong on it.
  onWordSettled?: (word: KidsWord, clean: boolean) => void;
  onFinish?: (result: KidsStationResult) => void;
  onReplay: () => void;
  mapHref?: string;
  nextStation?: { href: string; nameHe: string } | null;
}

export default function KidsStationGame({
  station,
  onWordSettled,
  onFinish,
  onReplay,
  mapHref = "/games/kids",
  nextStation,
}: KidsStationGameProps) {
  const [phase, setPhase] = useState<Phase>("meet");
  const [meetIndex, setMeetIndex] = useState(0);
  // Built after mount: the order is random, and random must not run while
  // the server renders the same component.
  const [questions, setQuestions] = useState<KidsQuestion[] | null>(null);
  const [index, setIndex] = useState(0);
  const [wrongPicks, setWrongPicks] = useState<string[]>([]);
  const [solved, setSolved] = useState(false);
  const [mood, setMood] = useState<BipMood>("idle");
  const [beat, setBeat] = useState(0);
  const [announcement, setAnnouncement] = useState("");
  const [result, setResult] = useState<KidsStationResult | null>(null);

  const wrongTaps = useRef(0);
  const missed = useRef(new Set<string>());
  const firstTry = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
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
    };
  }, [station]);

  const say = useCallback((word: string) => speak(word, SPEECH_RATE), []);

  const question = phase === "play" && questions ? questions[index] : null;
  const meetWord = station.words[meetIndex];

  // Each new word is said aloud as it appears. On the very first card some
  // browsers stay silent until the child has tapped something; the big
  // listen button is right there for that.
  useEffect(() => {
    if (phase === "meet") say(meetWord.en);
  }, [phase, meetWord, say]);
  useEffect(() => {
    if (question?.kind === "listen") say(question.word.en);
  }, [question, say]);

  function startPlay() {
    setPhase("play");
    setMood("idle");
  }

  function choose(option: KidsWord) {
    if (!question || !questions || solved || wrongPicks.includes(option.en)) return;

    if (option.en !== question.word.en) {
      wrongTaps.current += 1;
      missed.current.add(question.word.en);
      setWrongPicks((picks) => [...picks, option.en]);
      setMood("oops");
      setBeat((b) => b + 1);
      setAnnouncement("לא זה. נסו שוב");
      playIncorrectSound();
      if (question.kind === "listen") {
        timer.current = setTimeout(() => say(question.word.en), 450);
      }
      return;
    }

    const cleanTap = wrongPicks.length === 0;
    if (cleanTap) firstTry.current += 1;
    setSolved(true);
    setMood("happy");
    setBeat((b) => b + 1);
    setAnnouncement(`נכון! ${question.word.en}, ${question.word.he}`);
    playCorrectSound();
    if (question.kind === "read") {
      say(question.word.en);
      // The reading round is each word's last question.
      callbacks.current.onWordSettled?.(question.word, !missed.current.has(question.word.en));
    }

    const isLast = index === questions.length - 1;
    timer.current = setTimeout(() => {
      if (isLast) {
        const final: KidsStationResult = {
          stars: starsFor(wrongTaps.current),
          total: questions.length,
          firstTry: firstTry.current,
        };
        setResult(final);
        setPhase("done");
        setMood("cheer");
        playCompleteSound();
        callbacks.current.onFinish?.(final);
      } else {
        setIndex((i) => i + 1);
        setWrongPicks([]);
        setSolved(false);
        setMood("idle");
      }
    }, NEXT_DELAY);
  }

  // Keys 1–4 pick an answer, for a class sitting at computers.
  const chooseRef = useRef(choose);
  useEffect(() => {
    chooseRef.current = choose;
  });
  useEffect(() => {
    if (!question) return;
    function onKey(e: KeyboardEvent) {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      const n = Number(e.key);
      if (question && Number.isInteger(n) && n >= 1 && n <= question.options.length) {
        e.preventDefault();
        chooseRef.current(question.options[n - 1]);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [question]);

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
                data-break={i === questions.length / 2}
              />
            ))}
          </div>
        )}
      </div>
    </header>
  );

  // ---------- 1. Meet the words ----------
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
          <KidsPicture name={meetWord.en} className="w-40 h-40 sm:w-48 sm:h-48" />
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

  // ---------- 3. Finished ----------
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
          <h2 className="mt-3 text-2xl font-bold">התחנה משדרת!</h2>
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

        <h3 className="mt-8 font-bold">המילים של התחנה</h3>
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
            <button type="button" className="kids-button" data-tone="quiet" onClick={onReplay}>
              <RotateCcw size={18} aria-hidden="true" />
              שוב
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

  // ---------- 2. Play ----------
  if (!question) {
    return <div className="kids-world max-w-xl mx-auto px-4 py-24 text-center text-muted">טוען...</div>;
  }

  const listening = question.kind === "listen";
  const stateOf = (option: KidsWord) =>
    solved ? (option.en === question.word.en ? "right" : "idle-locked") : wrongPicks.includes(option.en) ? "wrong" : "idle";

  return (
    <div className="kids-world max-w-xl mx-auto px-4 pt-6 pb-12">
      <p role="status" className="sr-only">
        {announcement}
      </p>
      {top}

      <div key={`${question.kind}-${question.word.en}`} className="kids-enter">
        <div className="mt-6 flex items-center justify-between gap-4">
          {/* Tall enough for the answer line, so nothing below jumps when it appears. */}
          <div className="flex-1 min-w-0 min-h-[4.25rem]">
            <h2 className="text-xl font-bold leading-snug">{listening ? "מקשיבים ובוחרים תמונה" : "איזו מילה מתאימה לתמונה?"}</h2>
            {solved && (
              <p className="mt-1 text-lg">
                <EnglishText className="font-bold">{question.word.en}</EnglishText>
                <span className="text-muted"> · {question.word.he}</span>
              </p>
            )}
          </div>
          <Bip mood={mood} beat={beat} className="w-20 shrink-0" />
        </div>

        {listening ? (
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
        ) : (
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
      </div>
    </div>
  );
}
