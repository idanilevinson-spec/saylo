import type { ReactNode } from "react";
import type { KidsPictureName } from "./pictureNames";

// The kids' world picture set: one original drawing per word, all on the
// same 64×64 grid and from the same eleven flat colours, so the 36 of them
// read as one set. No outlines and no gradients — flat colour blocks, like
// the rest of the design system. They always sit on the light "flash card"
// tile (.kids-card in kids.css), in both themes, so the colours never have
// to fight a dark surface.

const C = {
  red: "#e5484d",
  orange: "#f2913d",
  yellow: "#f7c948",
  green: "#3fa66b",
  teal: "#2bb3a8",
  blue: "#3b82f6",
  sky: "#bcdcff",
  navy: "#27364f",
  pink: "#f29bb2",
  brown: "#9a6a44",
  tan: "#d9a05b",
  grey: "#a8b3c2",
  white: "#ffffff",
  ink: "#2b2f3a",
} as const;

const eye = (cx: number, cy: number, r = 2.4) => <circle cx={cx} cy={cy} r={r} fill={C.ink} />;

const PICTURES: Record<KidsPictureName, ReactNode> = {
  // ---------- Animals ----------
  cat: (
    <>
      <path d="M14 26 15 8 29 19Z" fill={C.orange} />
      <path d="M50 26 49 8 35 19Z" fill={C.orange} />
      <circle cx="32" cy="36" r="19" fill={C.orange} />
      <path d="M17 22 17.5 13 24 18Z" fill={C.pink} />
      <path d="M47 22 46.5 13 40 18Z" fill={C.pink} />
      {eye(24.5, 33, 2.8)}
      {eye(39.5, 33, 2.8)}
      <path d="M29.5 39.5h5L32 42.5Z" fill={C.pink} />
      <path d="M32 42.5v2.5m0 0q-3 3-6 .5m6-.5q3 3 6 .5" fill="none" stroke={C.ink} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M8 38l9 1.5M8 44l9-1.5M56 38l-9 1.5M56 44l-9-1.5" stroke={C.ink} strokeWidth="1.3" strokeLinecap="round" />
    </>
  ),
  dog: (
    <>
      <rect x="15" y="12" width="34" height="40" rx="16" fill={C.tan} />
      <ellipse cx="13" cy="28" rx="7" ry="14" fill={C.brown} />
      <ellipse cx="51" cy="28" rx="7" ry="14" fill={C.brown} />
      <ellipse cx="32" cy="42" rx="11" ry="9" fill={C.white} />
      <ellipse cx="32" cy="37.5" rx="4.5" ry="3.2" fill={C.ink} />
      {eye(25, 28, 2.8)}
      {eye(39, 28, 2.8)}
      <path d="M32 40.5v3m0 0q-3.5 3.5-7 1m7-1q3.5 3.5 7 1" fill="none" stroke={C.ink} strokeWidth="1.6" strokeLinecap="round" />
      <path d="M29 47.5h6v4a3 3 0 0 1-6 0Z" fill={C.red} />
    </>
  ),
  bird: (
    <>
      <path d="M17 36 4 28 7 43Z" fill={C.navy} />
      <ellipse cx="29" cy="36" rx="17" ry="13" fill={C.blue} />
      <circle cx="44" cy="23" r="10" fill={C.blue} />
      <path d="M52 19.5 62 23 52 27Z" fill={C.orange} />
      <ellipse cx="26" cy="38" rx="10" ry="6.5" fill={C.navy} />
      <circle cx="46" cy="21" r="2.4" fill={C.white} />
      {eye(46.6, 21, 1.3)}
      <path d="M26 49v7m-3 0h6M35 48v8m-3 0h6" stroke={C.orange} strokeWidth="2" strokeLinecap="round" />
    </>
  ),
  fish: (
    <>
      <path d="M44 32 60 19v26Z" fill={C.red} />
      <ellipse cx="28" cy="32" rx="21" ry="14" fill={C.orange} />
      <path d="M24 18q8-8 14 1Z" fill={C.red} />
      <path d="M31 20.5q5 11.500 0 23M39 22q4 10 0 20" fill="none" stroke={C.yellow} strokeWidth="2.6" strokeLinecap="round" />
      <circle cx="17" cy="28" r="4" fill={C.white} />
      {eye(16.2, 28, 2)}
      <path d="M9 36q3 2 6 0" fill="none" stroke={C.ink} strokeWidth="1.5" strokeLinecap="round" />
    </>
  ),
  rabbit: (
    <>
      <ellipse cx="24" cy="18" rx="6" ry="15" fill={C.grey} />
      <ellipse cx="40" cy="18" rx="6" ry="15" fill={C.grey} />
      <ellipse cx="24" cy="19" rx="2.6" ry="10" fill={C.pink} />
      <ellipse cx="40" cy="19" rx="2.6" ry="10" fill={C.pink} />
      <circle cx="32" cy="42" r="16" fill={C.grey} />
      <ellipse cx="32" cy="48" rx="8" ry="6" fill={C.white} />
      {eye(25.500, 39, 2.6)}
      {eye(38.5, 39, 2.6)}
      <path d="M30 44.500h4L32 47Z" fill={C.pink} />
      <rect x="30" y="49" width="4" height="4.500" rx="1" fill={C.white} stroke={C.grey} strokeWidth=".8" />
    </>
  ),
  elephant: (
    <>
      <ellipse cx="11" cy="28" rx="10" ry="14" fill={C.grey} />
      <ellipse cx="53" cy="28" rx="10" ry="14" fill={C.grey} />
      <ellipse cx="11" cy="28" rx="5.500" ry="9" fill={C.pink} />
      <ellipse cx="53" cy="28" rx="5.500" ry="9" fill={C.pink} />
      <circle cx="32" cy="27" r="17" fill={C.grey} />
      <path d="M32 34v14q0 9 9 8" fill="none" stroke={C.grey} strokeWidth="9" strokeLinecap="round" />
      <path d="M28.500 44h7M28.500 49h7" stroke={C.navy} strokeOpacity=".3" strokeWidth="1.3" strokeLinecap="round" />
      {eye(24.500, 25, 2.600)}
      {eye(39.5, 25, 2.600)}
    </>
  ),

  // ---------- Food ----------
  apple: (
    <>
      <path d="M32 22V11" stroke={C.brown} strokeWidth="3" strokeLinecap="round" />
      <ellipse cx="41" cy="14" rx="8" ry="4.200" transform="rotate(-24 41 14)" fill={C.green} />
      <circle cx="24" cy="37" r="15" fill={C.red} />
      <circle cx="40" cy="37" r="15" fill={C.red} />
      <ellipse cx="19" cy="31" rx="3" ry="5.500" transform="rotate(24 19 31)" fill={C.white} fillOpacity=".45" />
    </>
  ),
  bread: (
    <>
      <path d="M7 30a12 12 0 0 1 12-12h26a12 12 0 0 1 12 12v0a6 6 0 0 1-4 5.600V46a4 4 0 0 1-4 4H15a4 4 0 0 1-4-4V35.600A6 6 0 0 1 7 30Z" fill={C.tan} />
      <path d="M15 37h34v9a0 0 0 0 1 0 0H15Z" fill={C.yellow} fillOpacity=".55" />
      <path d="M20 22l4 7M30 21l4 7M40 22l4 7" stroke={C.brown} strokeWidth="2.400" strokeLinecap="round" />
    </>
  ),
  milk: (
    <>
      <rect x="26" y="7" width="12" height="7" rx="2" fill={C.blue} />
      <path d="M25 14h14v6q5 3 5 9v24a4 4 0 0 1-4 4H24a4 4 0 0 1-4-4V29q0-6 5-9Z" fill={C.white} stroke={C.grey} strokeWidth="1.600" />
      <rect x="20.800" y="33" width="22.400" height="13" fill={C.blue} />
      <circle cx="32" cy="39.500" r="3.600" fill={C.white} />
    </>
  ),
  egg: (
    <>
      <path d="M9 36c0-10 8-19 20-19 6 0 8 3 13 4 8 2 14 7 14 15 0 9-8 15-17 14-5-.500-7 2-13 2C16 52 9 45 9 36Z" fill={C.white} stroke={C.grey} strokeWidth="1.600" />
      <circle cx="33" cy="35" r="10" fill={C.yellow} />
      <ellipse cx="29.500" cy="31" rx="2.400" ry="3.400" transform="rotate(30 29.500 31)" fill={C.white} fillOpacity=".7" />
    </>
  ),
  cheese: (
    <>
      <path d="M6 44 46 16l12 12v16Z" fill={C.orange} />
      <path d="M6 44h52v8a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2Z" fill={C.yellow} />
      <path d="M6 44 58 28v16Z" fill={C.yellow} />
      <circle cx="44" cy="37" r="3.600" fill={C.orange} />
      <circle cx="29" cy="40.500" r="2.200" fill={C.orange} />
      <circle cx="18" cy="49" r="2.600" fill={C.orange} />
      <circle cx="40" cy="49.500" r="2" fill={C.orange} />
    </>
  ),
  water: (
    <>
      <path d="M17 10h30l-4 44a3 3 0 0 1-3 2.700H24a3 3 0 0 1-3-2.700Z" fill={C.white} stroke={C.grey} strokeWidth="1.600" />
      <path d="M19.200 25h25.600l-2.600 28.600a2 2 0 0 1-2 1.800H23.800a2 2 0 0 1-2-1.800Z" fill={C.blue} />
      <path d="M19.200 25q6.400-4 12.800 0t12.800 0" fill="none" stroke={C.sky} strokeWidth="2.400" />
      <path d="M26 33v12" stroke={C.white} strokeOpacity=".6" strokeWidth="2.400" strokeLinecap="round" />
    </>
  ),

  // ---------- At home ----------
  door: (
    <>
      <rect x="15" y="6" width="34" height="52" rx="3" fill={C.navy} />
      <rect x="19" y="10" width="26" height="48" rx="1.500" fill={C.brown} />
      <rect x="23" y="14" width="18" height="14" rx="1.500" fill={C.tan} />
      <rect x="23" y="33" width="18" height="20" rx="1.500" fill={C.tan} />
      <circle cx="40.500" cy="31" r="2.600" fill={C.yellow} />
    </>
  ),
  window: (
    <>
      <rect x="9" y="9" width="46" height="42" rx="3" fill={C.brown} />
      <rect x="14" y="14" width="36" height="32" fill={C.sky} />
      <circle cx="41" cy="22" r="4.500" fill={C.yellow} />
      <path d="M14 46V38q6-6 11 0t10-2 7 1 8 2v7Z" fill={C.green} />
      <path d="M32 14v32M14 30h36" stroke={C.brown} strokeWidth="3.200" />
      <rect x="6" y="50" width="52" height="5" rx="2" fill={C.tan} />
    </>
  ),
  bed: (
    <>
      <rect x="5" y="18" width="6" height="36" rx="2" fill={C.brown} />
      <rect x="53" y="30" width="6" height="24" rx="2" fill={C.brown} />
      <rect x="9" y="38" width="46" height="10" fill={C.tan} />
      <rect x="13" y="27" width="16" height="11" rx="4" fill={C.white} stroke={C.grey} strokeWidth="1.400" />
      <path d="M26 32h29v8H26Z" fill={C.blue} />
      <path d="M26 32q3-3 7 0v8h-7Z" fill={C.sky} />
    </>
  ),
  chair: (
    <>
      <rect x="18" y="7" width="5" height="50" rx="2" fill={C.brown} />
      <rect x="41" y="7" width="5" height="28" rx="2" fill={C.brown} />
      <rect x="20" y="10" width="24" height="7" rx="2" fill={C.orange} />
      <rect x="20" y="21" width="24" height="7" rx="2" fill={C.orange} />
      <rect x="15" y="33" width="34" height="7" rx="2.500" fill={C.orange} />
      <rect x="41" y="40" width="5" height="17" rx="2" fill={C.brown} />
    </>
  ),
  table: (
    <>
      <rect x="5" y="21" width="54" height="8" rx="3" fill={C.tan} />
      <rect x="10" y="29" width="6" height="27" rx="2" fill={C.brown} />
      <rect x="48" y="29" width="6" height="27" rx="2" fill={C.brown} />
      <rect x="16" y="33" width="32" height="4" fill={C.brown} fillOpacity=".55" />
      <path d="M27 21v-6a5 5 0 0 1 10 0v6Z" fill={C.teal} />
      <circle cx="32" cy="9" r="3.400" fill={C.red} />
    </>
  ),
  lamp: (
    <>
      <path d="M22 9h20l8 24H14Z" fill={C.yellow} />
      <path d="M22 9h20l1.700 5H20.300Z" fill={C.orange} />
      <rect x="30" y="33" width="4" height="19" fill={C.navy} />
      <rect x="20" y="51" width="24" height="6" rx="3" fill={C.navy} />
      <path d="M40 33v6" stroke={C.navy} strokeWidth="1.600" strokeLinecap="round" />
      <circle cx="40" cy="40.500" r="1.900" fill={C.red} />
    </>
  ),

  // ---------- Clothes ----------
  shirt: (
    <>
      <path d="M22 9q10 8 20 0l15 11-7 10-5-3.500V55H19V26.500L14 30 7 20Z" fill={C.teal} />
      <path d="M22 9q10 8 20 0l-3.400-1.500q-6.600 4.500-13.200 0Z" fill={C.navy} />
      <rect x="35" y="27" width="7" height="7" rx="1.500" fill={C.yellow} />
    </>
  ),
  shoes: (
    <>
      <path d="M6 43V25a3 3 0 0 1 3-3h10q3 0 5 2l10 9q4 3.500 12 5 12 2 12 9v2H6Z" fill={C.red} />
      <rect x="4" y="46" width="56" height="8" rx="4" fill={C.white} stroke={C.grey} strokeWidth="1.400" />
      <path d="M22 28l5-4M27 32.500l5-4M32 37l5-4" stroke={C.white} strokeWidth="2.400" strokeLinecap="round" />
      <path d="M6 31h9" stroke={C.yellow} strokeWidth="3" strokeLinecap="round" />
    </>
  ),
  socks: (
    <>
      <path d="M20 7h18v27l14 9q6 4 3 9t-9 3H32q-12-2-12-14Z" fill={C.green} />
      <rect x="20" y="7" width="18" height="8" fill={C.yellow} />
      <path d="M20 21h18M20 27h18" stroke={C.yellow} strokeWidth="2.400" />
      <path d="M45.500 55q8 1 10-5 1-4-3-7-5 4-7 12Z" fill={C.yellow} />
    </>
  ),
  hat: (
    <>
      <path d="M9 41a21 21 0 0 1 42 0Z" fill={C.blue} />
      <path d="M30 20a21 21 0 0 1 21 21H30Z" fill={C.navy} fillOpacity=".35" />
      <rect x="7" y="40" width="54" height="8" rx="4" fill={C.navy} />
      <circle cx="30" cy="19.500" r="3.400" fill={C.yellow} />
    </>
  ),
  dress: (
    <>
      <path d="M22 7l4 2q6 5 12 0l4-2 5 13-7 5 15 31H9l15-31-7-5Z" fill={C.pink} />
      <rect x="23" y="23" width="18" height="5" rx="1.500" fill={C.red} />
      <circle cx="24" cy="44" r="2.200" fill={C.white} />
      <circle cx="35" cy="38" r="2.200" fill={C.white} />
      <circle cx="42" cy="48" r="2.200" fill={C.white} />
      <circle cx="31" cy="50" r="2.200" fill={C.white} />
    </>
  ),
  coat: (
    <>
      <path d="M21 7l11 6 11-6 15 15-7 9-5-4v31H18V27l-5 4-7-9Z" fill={C.navy} />
      <path d="M21 7l11 6 11-6-3.500 11L32 14l-7.500 4Z" fill={C.tan} />
      <path d="M32 14v44" stroke={C.grey} strokeOpacity=".5" strokeWidth="1.400" />
      <circle cx="36.500" cy="26" r="2.200" fill={C.yellow} />
      <circle cx="36.500" cy="36" r="2.200" fill={C.yellow} />
      <circle cx="36.500" cy="46" r="2.200" fill={C.yellow} />
      <rect x="21" y="41" width="8" height="3" rx="1" fill={C.tan} />
    </>
  ),

  // ---------- Outside ----------
  sun: (
    <>
      <path
        d="M32 5v8M32 51v8M5 32h8M51 32h8M12.900 12.900l5.700 5.700M45.400 45.400l5.700 5.700M12.900 51.100l5.700-5.700M45.400 18.600l5.700-5.700"
        stroke={C.orange}
        strokeWidth="4"
        strokeLinecap="round"
      />
      <circle cx="32" cy="32" r="14" fill={C.yellow} />
      {eye(27, 30, 1.900)}
      {eye(37, 30, 1.900)}
      <path d="M27 36q5 4 10 0" fill="none" stroke={C.ink} strokeWidth="1.700" strokeLinecap="round" />
    </>
  ),
  cloud: (
    <>
      <circle cx="21" cy="36" r="11" fill={C.sky} />
      <circle cx="34" cy="28" r="15" fill={C.sky} />
      <circle cx="47" cy="37" r="10" fill={C.sky} />
      <rect x="21" y="35" width="26" height="12" fill={C.sky} />
      <path d="M17 31a8 8 0 0 1 6-4" fill="none" stroke={C.white} strokeWidth="2.400" strokeLinecap="round" />
    </>
  ),
  rain: (
    <>
      <circle cx="21" cy="25" r="9" fill={C.grey} />
      <circle cx="33" cy="19" r="12" fill={C.grey} />
      <circle cx="45" cy="26" r="8" fill={C.grey} />
      <rect x="21" y="23" width="24" height="11" fill={C.grey} />
      <path d="M21 41l-3 8M32 41l-3 8M43 41l-3 8M26.500 50l-2.500 7M37.500 50l-2.500 7" stroke={C.blue} strokeWidth="3.200" strokeLinecap="round" />
    </>
  ),
  snow: (
    <>
      <g stroke={C.blue} strokeWidth="3.400" strokeLinecap="round">
        <path d="M32 7v50M10.300 19.500l43.400 25M10.300 44.500l43.400-25" />
        <path d="M26 11l6 5 6-5M26 53l6-5 6 5" fill="none" strokeWidth="2.600" />
        <path d="M10.900 27.200l7.300-2.700-1.300-7.700M53.100 36.800l-7.300 2.700 1.300 7.700M10.900 36.800l7.300 2.700-1.300 7.700M53.100 27.200l-7.300-2.700 1.300-7.700" fill="none" strokeWidth="2.600" />
      </g>
      <circle cx="32" cy="32" r="4.500" fill={C.sky} />
    </>
  ),
  rainbow: (
    <>
      <g fill="none" strokeWidth="5.200">
        <path d="M6 48a26 26 0 0 1 52 0" stroke={C.red} />
        <path d="M11.200 48a20.800 20.800 0 0 1 41.600 0" stroke={C.orange} />
        <path d="M16.400 48a15.600 15.600 0 0 1 31.200 0" stroke={C.yellow} />
        <path d="M21.600 48a10.400 10.400 0 0 1 20.800 0" stroke={C.green} />
        <path d="M26.800 48a5.200 5.200 0 0 1 10.400 0" stroke={C.blue} />
      </g>
      <circle cx="9" cy="49" r="6" fill={C.sky} />
      <circle cx="17" cy="51" r="5" fill={C.sky} />
      <circle cx="55" cy="49" r="6" fill={C.sky} />
      <circle cx="47" cy="51" r="5" fill={C.sky} />
    </>
  ),
  flower: (
    <>
      <path d="M32 34v25" stroke={C.green} strokeWidth="3.400" strokeLinecap="round" />
      <ellipse cx="41" cy="47" rx="8" ry="4" transform="rotate(-28 41 47)" fill={C.green} />
      <ellipse cx="24" cy="52" rx="7" ry="3.500" transform="rotate(28 24 52)" fill={C.green} />
      <circle cx="32" cy="11" r="8" fill={C.pink} />
      <circle cx="44.400" cy="20" r="8" fill={C.pink} />
      <circle cx="39.700" cy="34.500" r="8" fill={C.pink} />
      <circle cx="24.300" cy="34.500" r="8" fill={C.pink} />
      <circle cx="19.600" cy="20" r="8" fill={C.pink} />
      <circle cx="32" cy="24" r="7" fill={C.yellow} />
    </>
  ),

  // ---------- To school ----------
  bus: (
    <>
      <rect x="4" y="13" width="56" height="34" rx="7" fill={C.yellow} />
      <rect x="4" y="34" width="56" height="5" fill={C.orange} />
      <rect x="9" y="19" width="10" height="11" rx="2" fill={C.sky} />
      <rect x="22" y="19" width="10" height="11" rx="2" fill={C.sky} />
      <rect x="35" y="19" width="10" height="11" rx="2" fill={C.sky} />
      <path d="M48 19h7a1 1 0 0 1 1 1v10h-8Z" fill={C.sky} />
      <circle cx="17" cy="48" r="6.500" fill={C.ink} />
      <circle cx="46" cy="48" r="6.500" fill={C.ink} />
      <circle cx="17" cy="48" r="2.400" fill={C.grey} />
      <circle cx="46" cy="48" r="2.400" fill={C.grey} />
    </>
  ),
  car: (
    <>
      <path d="M15 31l6-12a4 4 0 0 1 3.600-2.200h14.800A4 4 0 0 1 43 19l6 12Z" fill={C.red} />
      <path d="M20.500 30l4.300-8.600h6V30ZM34 21.400h5.200l4.300 8.600H34Z" fill={C.sky} />
      <rect x="4" y="29" width="56" height="17" rx="7" fill={C.red} />
      <rect x="53" y="33" width="5" height="4" rx="1.500" fill={C.yellow} />
      <circle cx="18" cy="47" r="7" fill={C.ink} />
      <circle cx="46" cy="47" r="7" fill={C.ink} />
      <circle cx="18" cy="47" r="2.600" fill={C.grey} />
      <circle cx="46" cy="47" r="2.600" fill={C.grey} />
    </>
  ),
  train: (
    <>
      <rect x="15" y="9" width="8" height="12" rx="1.500" fill={C.navy} />
      <rect x="12" y="6" width="14" height="5" rx="2" fill={C.navy} />
      <rect x="8" y="20" width="30" height="26" rx="5" fill={C.green} />
      <rect x="34" y="9" width="22" height="37" rx="4" fill={C.teal} />
      <rect x="39" y="15" width="12" height="11" rx="2" fill={C.sky} />
      <rect x="8" y="30" width="30" height="4" fill={C.yellow} />
      <rect x="4" y="44" width="56" height="5" rx="2.500" fill={C.navy} />
      <circle cx="16" cy="50" r="6" fill={C.red} />
      <circle cx="31" cy="50" r="6" fill={C.red} />
      <circle cx="48" cy="50" r="6" fill={C.red} />
      <circle cx="16" cy="50" r="2" fill={C.white} />
      <circle cx="31" cy="50" r="2" fill={C.white} />
      <circle cx="48" cy="50" r="2" fill={C.white} />
    </>
  ),
  bag: (
    <>
      <path d="M24 15v-3a8 8 0 0 1 16 0v3" fill="none" stroke={C.navy} strokeWidth="3.600" />
      <rect x="13" y="13" width="38" height="44" rx="12" fill={C.blue} />
      <rect x="13" y="24" width="38" height="4" fill={C.navy} fillOpacity=".4" />
      <rect x="20" y="35" width="24" height="16" rx="5" fill={C.navy} />
      <rect x="29" y="33" width="6" height="7" rx="2" fill={C.yellow} />
    </>
  ),
  book: (
    <>
      <rect x="11" y="8" width="42" height="48" rx="4" fill={C.red} />
      <rect x="11" y="8" width="8" height="48" rx="3" fill={C.navy} fillOpacity=".45" />
      <path d="M19 50h34v2a4 4 0 0 1-4 4H19Z" fill={C.white} />
      <rect x="25" y="16" width="22" height="13" rx="2.500" fill={C.yellow} />
      <path d="M29 20.500h14M29 24.500h9" stroke={C.navy} strokeWidth="1.700" strokeLinecap="round" />
    </>
  ),
  pencil: (
    <g transform="rotate(-38 32 32)">
      <rect x="3" y="26" width="8" height="12" rx="2.500" fill={C.pink} />
      <rect x="10" y="26" width="5" height="12" fill={C.grey} />
      <rect x="15" y="26" width="32" height="12" fill={C.yellow} />
      <rect x="15" y="30" width="32" height="4" fill={C.orange} />
      <path d="M47 26 61 32 47 38Z" fill={C.tan} />
      <path d="M55.500 29.600 61 32l-5.500 2.400Z" fill={C.ink} />
    </g>
  ),
};

interface KidsPictureProps {
  name: KidsPictureName | string;
  className?: string;
  // Pictures are decoration next to a spoken/written word by default; pass
  // a title when the picture is the only thing naming the word.
  title?: string;
}

export default function KidsPicture({ name, className = "", title }: KidsPictureProps) {
  const drawing = PICTURES[name as KidsPictureName];
  if (!drawing) return null;
  return (
    <svg
      viewBox="0 0 64 64"
      className={className}
      role={title ? "img" : undefined}
      aria-label={title}
      aria-hidden={title ? undefined : true}
      focusable="false"
    >
      {drawing}
    </svg>
  );
}
