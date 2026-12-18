"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { Play } from "lucide-react";
import EnglishText from "@/components/EnglishText";
import LandingNotebook from "@/components/LandingNotebook";
import AppStoreButton from "@/components/AppStoreButton";
import { useAuth } from "@/context/AuthProvider";

// Strong custom ease-out — the built-in framer-motion/CSS easings read as
// weak/default; this is the curve emil-design-eng recommends for anything
// entering the screen.
const EASE_OUT: [number, number, number, number] = [0.23, 1, 0.32, 1];

export default function LandingHero() {
  // A signed-in visitor (e.g. bouncing back to "/" from a bookmark or a
  // share link) lands on /signup uselessly otherwise — /dashboard is always
  // the right target either way, since the proxy-level placement gate sends
  // anyone who hasn't finished the level test there automatically.
  const { session } = useAuth();

  return (
    <section className="relative isolate overflow-hidden bg-background-2 [--horizon-top:58%] [--horizon-width:120rem] lg:[--horizon-top:70%]">
      {/* Pilot (2026-10-24): the opening stands on the same lit horizon as
          the hub headers and the product tour, instead of the flat blue
          field. The headline card and the notebook sit in front of the
          planet's rim; it rises once on load (.hero-horizon). */}
      <span aria-hidden="true" className="horizon hero-horizon" />

      <div className="relative px-4 py-16 sm:py-20">
        <div className="relative max-w-6xl mx-auto">
          {/* The one LIVE flag on the page — never repeated as a HUD
              element threaded through every section (that was the retired
              timecode mistake). */}
          <div className="flex items-center gap-2 mb-8">
            <span aria-hidden="true" className="live-dot w-2 h-2 rounded-full bg-primary" />
            <EnglishText as="span" className="chyron text-xs text-primary-hover tracking-[0.15em]">
              Live
            </EnglishText>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-center">
            <div className="rise-in lit-plate relative rounded-lg p-6 sm:p-9">
              {/* The card's edge, a broadcast-graphic detail. */}
              <span aria-hidden="true" className="absolute inset-y-0 start-0 w-1.5 rounded-s-lg bg-primary" />

              {/* 2026-12-16: the promise in Hebrew first, Bagrut named in
                  it (the one area where Saylo has almost no competition);
                  the English slogan stays, as the line under it. */}
              <h1 className="text-4xl sm:text-6xl font-black tracking-tight leading-[1.1] text-foreground">
                אנגלית לבגרות,
                <br />
                ולכל מה שאחריה<span className="text-primary">.</span>
              </h1>
              <EnglishText as="p" className="chyron mt-3 text-lg sm:text-2xl text-primary-hover">
                The English you always wanted.
              </EnglishText>
              {/* What Saylo is, in three short lines the eye can catch,
                  in the foreground colour (not muted): the lead word of
                  each line in bold. */}
              <ul className="mt-6 max-w-xl space-y-2.5 text-base sm:text-lg leading-relaxed text-foreground">
                <li>
                  <strong className="font-extrabold">מורה פרטי AI, בכתב ובעל פה.</strong> מתכוננים איתו לבגרות, או
                  פשוט משוחחים בחופשיות ומרחיבים את האנגלית.
                </li>
                <li>
                  <strong className="font-extrabold">הכנה לבגרות</strong> לפי מבנה השאלונים (3, 4 ו-5 יח״ל), כולל
                  סימולציה של הבחינה בעל פה.
                </li>
                <li>
                  <strong className="font-extrabold">גם לילדים:</strong> עולם משחקים משלהם, עם תמונות, קול ומשימות
                  קצרות.
                </li>
              </ul>
              <p className="mt-4 max-w-xl text-sm sm:text-base text-muted leading-relaxed">
                מתחילים במשפט אחד: כתבו אותו באנגלית, והמורה יתקן עוד לפני ההרשמה.
              </p>

              <div className="mt-7 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                >
                  {/* A visitor starts with the one-sentence opening on /try,
                      before any account; signing up is the second button. */}
                  <Link
                    href={session ? "/dashboard" : "/try"}
                    className="flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-lg bg-primary text-primary-ink font-bold text-lg hover:bg-primary-hover transition-colors"
                  >
                    <Play size={18} fill="currentColor" strokeWidth={0} />
                    {session ? "המשיכו ללמוד" : "נסו משפט אחד עכשיו"}
                  </Link>
                </motion.div>
                <motion.div
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.16, ease: EASE_OUT }}
                >
                  {/* Someone already signed in gets the plans instead. */}
                  <Link
                    href={session ? "/pricing" : "/signup"}
                    className="block text-center px-7 py-3.5 rounded-lg border border-card-border text-foreground font-medium text-lg hover:bg-background-2 transition-colors"
                  >
                    {session ? "לכל המסלולים" : "הרשמה בחינם"}
                  </Link>
                </motion.div>
              </div>
              <Link
                href={session ? "/bagrut" : "/english-bagrut"}
                className="mt-4 inline-block font-bold text-primary-hover underline-offset-4 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                מתכוננים לבגרות? לכל השאלונים
              </Link>
              <AppStoreButton className="mt-4" />
            </div>

            {/* The signature moment: the mistakes notebook, filling itself
                in. Not a screenshot of the product but its real mechanism
                (a mistake corrected, explained and saved), one page per
                mistake, inside the first viewport on desktop. */}
            <div className="rise-in" style={{ animationDelay: "0.15s" }}>
              <LandingNotebook />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
