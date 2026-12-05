// Bip: the kids' world guide. A Saylo speech bubble that grew legs and an
// antenna — the brand's own mark, alive, rather than a borrowed animal
// mascot. Bip never talks in text; it reacts: blinks while waiting, jumps
// and sends out signal arcs on a right answer, tilts its head on a wrong
// one, and dances when a station is finished. All motion is CSS (kids.css)
// keyed off data-mood, so a mood change costs no re-render of the drawing.

import type { CSSProperties } from "react";

export type BipMood = "idle" | "happy" | "oops" | "cheer";

interface BipProps {
  mood?: BipMood;
  className?: string;
  style?: CSSProperties;
  // Changing this restarts the reaction even when the mood stays the same
  // (two right answers in a row should both get a jump).
  beat?: number | string;
  "data-walking"?: boolean;
}

export default function Bip({ mood = "idle", className = "", style, beat, "data-walking": walking }: BipProps) {
  return (
    <svg
      key={beat}
      viewBox="0 0 120 132"
      className={`bip ${className}`}
      data-mood={mood}
      style={style}
      data-walking={walking}
      aria-hidden="true"
      focusable="false"
    >
      {/* Signal arcs: only seen while happy / cheering. */}
      <g className="bip-signal" fill="none" strokeWidth="4" strokeLinecap="round">
        <path d="M43 13a18 18 0 0 1 0-16" />
        <path d="M77 13a18 18 0 0 0 0-16" />
        <path d="M33 19a30 30 0 0 1 0-28" />
        <path d="M87 19a30 30 0 0 0 0-28" />
      </g>

      <ellipse className="bip-shadow" cx="60" cy="126" rx="30" ry="5" />

      <g className="bip-body">
        <g className="bip-antenna">
          <path d="M60 30V13" strokeWidth="5" strokeLinecap="round" className="bip-stroke" />
          <circle cx="60" cy="9" r="7" className="bip-bulb" />
        </g>

        <rect x="38" y="106" width="15" height="17" rx="7" className="bip-fill-dark" />
        <rect x="67" y="106" width="15" height="17" rx="7" className="bip-fill-dark" />

        {/* The bubble, with its tail toward the reading start (right in RTL). */}
        <path d="M86 96 104 112 96 86Z" className="bip-fill" />
        <rect x="16" y="28" width="88" height="80" rx="30" className="bip-fill" />
        <path d="M30 44q8-9 20-9" fill="none" strokeWidth="5" strokeLinecap="round" className="bip-shine" />

        <g className="bip-eyes">
          <ellipse cx="44" cy="64" rx="10" ry="11.500" fill="#fff" />
          <ellipse cx="76" cy="64" rx="10" ry="11.500" fill="#fff" />
          <g className="bip-pupils">
            <circle cx="45" cy="65" r="5" className="bip-ink" />
            <circle cx="77" cy="65" r="5" className="bip-ink" />
            <circle cx="46.800" cy="63" r="1.700" fill="#fff" />
            <circle cx="78.800" cy="63" r="1.700" fill="#fff" />
          </g>
        </g>

        <circle cx="30" cy="80" r="5.500" className="bip-cheek" />
        <circle cx="90" cy="80" r="5.500" className="bip-cheek" />

        <path d="M50 84q10 9 20 0" fill="none" strokeWidth="4.500" strokeLinecap="round" className="bip-mouth bip-mouth-smile" />
        <path d="M48 82q12 18 24 0Z" className="bip-mouth bip-mouth-open" />
        <path d="M52 88q8-6 16 0" fill="none" strokeWidth="4.500" strokeLinecap="round" className="bip-mouth bip-mouth-oops" />
      </g>
    </svg>
  );
}
