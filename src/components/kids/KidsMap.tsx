"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import { KIDS_STATIONS, KIDS_TOWER_SLUG, nextKidsStation, totalKidsStars, type KidsProgress } from "@/lib/kids/stations";
import Bip from "./Bip";
import KidsPicture from "./KidsPicture";

// The map: one road, six stations, and the broadcast tower at its end.
// Everything a child needs is in the picture — which station is next (it
// pulses and Bip stands beside it), how many stars each one has — so the
// Hebrew on screen is a title and a station name, nothing to read through.

const STEP = 168; // px between stations along the road
const TOP = 96; // first station's centre
const TOWER = 276; // room for the tower after the last station
const LEFT = 29; // station centres, in % of the scene's width
const RIGHT = 71;

const stationX = (i: number) => (i % 2 === 0 ? RIGHT : LEFT);
const stationY = (i: number) => TOP + i * STEP;

// Set by the game when a station is finished, read once by the map so Bip
// can be seen walking on from there instead of just appearing further along.
export const KIDS_FROM_KEY = "saylo-kids-from";

export function Star({ on, size = 18, className = "" }: { on: boolean; size?: number; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" width={size} height={size} className={`kids-star ${className}`} data-on={on} aria-hidden="true">
      <path d="M12 2.2l2.9 6.200 6.800.800-5 4.700 1.300 6.700L12 17.300l-6 3.300 1.300-6.700-5-4.700 6.800-.800Z" />
    </svg>
  );
}

interface KidsMapProps {
  progress: KidsProgress;
  // Where each station opens; the fixture and the real page differ only here.
  stationHref?: (slug: string) => string;
  exitHref?: string;
}

export default function KidsMap({ progress, stationHref = (slug) => `/games/kids/${slug}`, exitHref = "/games" }: KidsMapProps) {
  const next = nextKidsStation(progress);
  const stars = totalKidsStars(progress);
  const maxStars = KIDS_STATIONS.length * 3;
  const allDone = next === null;
  const lastY = stationY(KIDS_STATIONS.length - 1);
  // The open tower carries a label with stars, which needs more ground.
  const height = lastY + TOWER + (allDone ? 120 : 40);
  const towerY = lastY + TOWER - 36;

  // The road: a smooth S through every station, then on to the tower.
  const points = [...KIDS_STATIONS.map((_, i) => [stationX(i), stationY(i)] as const), [50, towerY + 20] as const];
  const road = points
    .map(([x, y], i) => {
      if (i === 0) return `M${x} ${y - 60} L${x} ${y}`;
      const [px, py] = points[i - 1];
      const mid = (y - py) / 2;
      return `C${px} ${py + mid} ${x} ${y - mid} ${x} ${y}`;
    })
    .join(" ");

  const nextIndex = next ? KIDS_STATIONS.indexOf(next) : -1;

  // Where Bip stands: beside the next station, or beside the tower once
  // every station is on air.
  const beside = (i: number) => ({ left: `${stationX(i) === RIGHT ? RIGHT - 37 : LEFT + 37}%`, top: stationY(i) - 4 });
  const home = nextIndex >= 0 ? beside(nextIndex) : { left: "24%", top: towerY - 34 };
  const [walkFrom, setWalkFrom] = useState<number | null>(null);
  const [walking, setWalking] = useState(false);
  // Read once and kept: an effect can run twice (React's strict mode), and
  // the second run must still know where Bip is walking from.
  const cameFrom = useRef<string | null | undefined>(undefined);
  useEffect(() => {
    if (cameFrom.current === undefined) {
      cameFrom.current = null;
      try {
        cameFrom.current = window.sessionStorage.getItem(KIDS_FROM_KEY);
        window.sessionStorage.removeItem(KIDS_FROM_KEY);
      } catch {
        // No storage: Bip simply stands at the next station.
      }
    }
    const from = KIDS_STATIONS.findIndex((s) => s.slug === cameFrom.current);
    if (from < 0 || from === nextIndex) return;
    // Start where the child just was, then walk on.
     
    setWalkFrom(from);
    const go = setTimeout(() => {
      setWalkFrom(null);
      setWalking(true);
    }, 450);
    const stop = setTimeout(() => setWalking(false), 450 + 1150);
    return () => {
      clearTimeout(go);
      clearTimeout(stop);
    };
    // Read once, when the map opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const bipSpot = walkFrom !== null ? beside(walkFrom) : home;
  const towerStars = progress[KIDS_TOWER_SLUG] ?? 0;

  return (
    <div className="kids-world max-w-xl mx-auto px-4 pt-6 pb-12">
      <header className="flex items-center gap-3">
        <Link
          href={exitHref}
          aria-label="חזרה לכל המשחקים"
          className="game-press shrink-0 inline-flex w-11 h-11 items-center justify-center rounded-xl text-muted hover:text-foreground hover:bg-background-2 transition-colors focus-visible:outline-2 focus-visible:outline-primary"
        >
          <X size={22} aria-hidden="true" />
        </Link>
        <div className="flex-1 min-w-0">
          <h1 className="text-2xl font-bold leading-tight">מסע התחנות</h1>
          <p className="text-sm text-muted">שש תחנות, שש מילים בכל אחת. מקשיבים, רואים ובוחרים.</p>
        </div>
        <p className="shrink-0 flex items-center gap-1.5">
          {/* A label on a plain <p> isn't read; the count is said as text instead. */}
          <span className="sr-only">{`${stars} כוכבים מתוך ${maxStars}`}</span>
          <Star on size={26} />
          <span aria-hidden="true" className="chyron text-3xl tabular-nums leading-none pt-1">
            {stars}
            <span className="text-muted text-xl">/{maxStars}</span>
          </span>
        </p>
      </header>

      <nav aria-label="תחנות המסע" className="kids-scene mt-5" style={{ height }}>
        <svg className="kids-scene-art" viewBox={`0 0 100 ${height}`} preserveAspectRatio="none" aria-hidden="true">
          <ellipse className="kids-hill-far" cx="14" cy={height * 0.3} rx="46" ry="150" />
          <ellipse className="kids-hill-far" cx="92" cy={height * 0.62} rx="48" ry="170" />
          <ellipse className="kids-hill-near" cx="50" cy={height + 30} rx="90" ry="210" />
          <ellipse className="kids-hill-near" cx="100" cy={height * 0.16} rx="30" ry="80" />
          <ellipse className="kids-hill-near" cx="0" cy={height * 0.56} rx="26" ry="96" />
          <path className="kids-road-bed" d={road} />
          <path className="kids-road-line" d={road} />
        </svg>

        <svg viewBox="0 0 44 44" className="kids-sky-light kids-sun" aria-hidden="true">
          <circle cx="22" cy="22" r="13" fill="#f7c948" />
        </svg>
        <svg viewBox="0 0 44 44" className="kids-sky-light kids-moon" aria-hidden="true">
          <path d="M30 34a15 15 0 1 1-6-27 12 12 0 0 0 6 27Z" fill="#f4e7b8" />
          <circle cx="36" cy="10" r="1.6" fill="#f4e7b8" />
          <circle cx="8" cy="36" r="1.2" fill="#f4e7b8" />
        </svg>

        <ol className="contents">
          {KIDS_STATIONS.map((station, i) => {
            const got = progress[station.slug] ?? 0;
            const isNext = next?.slug === station.slug;
            return (
              <li key={station.slug} className="contents">
                <Link
                  href={stationHref(station.slug)}
                  className="kids-station"
                  data-next={isNext}
                  style={{ left: `${stationX(i)}%`, top: stationY(i) + 26 }}
                  aria-label={`תחנה ${i + 1}: ${station.nameHe}. ${got ? `${got} כוכבים מתוך 3` : "עוד לא שיחקתם"}${isNext ? ". התחנה הבאה" : ""}`}
                >
                  <span className="kids-card kids-station-disc relative">
                    <KidsPicture name={station.cover} className="w-16 h-16" />
                  </span>
                  <span className="kids-station-label" aria-hidden="true">
                    <span className="block font-bold text-[0.95rem]">{station.nameHe}</span>
                    <EnglishText className="block text-xs text-muted">{station.nameEn}</EnglishText>
                    <span className="mt-1 flex justify-center gap-0.5" dir="ltr">
                      {[1, 2, 3].map((n) => (
                        <Star key={n} on={got >= n} size={17} />
                      ))}
                    </span>
                  </span>
                </Link>
              </li>
            );
          })}
        </ol>

        <Bip
          mood={allDone && walkFrom === null && !walking ? "cheer" : "idle"}
          className="kids-map-bip"
          style={bipSpot}
          {...{ "data-walking": walking }}
        />

        {allDone ? (
          <Link
            href={stationHref(KIDS_TOWER_SLUG)}
            className="kids-tower kids-tower-link absolute -translate-x-1/2 flex flex-col items-center"
            data-on="true"
            style={{ left: "50%", top: towerY - 74 }}
            aria-label={`השידור הגדול: כל המילים יחד. ${towerStars ? `${towerStars} כוכבים מתוך 3` : "עוד לא שיחקתם"}`}
          >
            <TowerArt />
            <span className="kids-station-label !mt-1" aria-hidden="true">
              <span className="block font-bold text-[0.95rem]">השידור הגדול</span>
              <span className="block text-xs text-muted whitespace-nowrap">מילה מכל תחנה</span>
              <span className="mt-1 flex justify-center gap-0.5" dir="ltr">
                {[1, 2, 3].map((n) => (
                  <Star key={n} on={towerStars >= n} size={17} />
                ))}
              </span>
            </span>
          </Link>
        ) : (
          <div
            className="kids-tower absolute -translate-x-1/2 flex flex-col items-center"
            data-on="false"
            style={{ left: "50%", top: towerY - 74 }}
          >
            <TowerArt />
            <p className="mt-1 text-xs font-bold text-center w-44">כשכל התחנות ישדרו, המגדל ייפתח</p>
          </div>
        )}
      </nav>
    </div>
  );
}

function TowerArt() {
  return (
    <svg viewBox="0 0 80 96" width="80" height="96" aria-hidden="true">
      <path className="kids-tower-wave" d="M26 20a16 16 0 0 1 0-18M54 20a16 16 0 0 0 0-18" />
      <path className="kids-tower-wave" d="M16 26a28 28 0 0 1 0-30M64 26a28 28 0 0 0 0-30" style={{ animationDelay: "0.25s" }} />
      <circle className="kids-tower-lamp" cx="40" cy="11" r="7" />
      <path className="kids-tower-frame" d="M40 20 22 92M40 20l18 72M30 58h20M26 76h28M34 40h12M30 58l24 18M50 58 26 76M34 40l16 18M46 40 30 58" />
    </svg>
  );
}
