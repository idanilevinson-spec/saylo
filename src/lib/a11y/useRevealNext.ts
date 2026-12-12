"use client";

import { useEffect, type RefObject } from "react";
import { prefersReducedMotion } from "@/lib/motion/reducedMotion";

// After a wrong answer the explanation and the "next" button appear under
// the answers. On a phone that is below the screen: the learner sees the
// colours change and nothing else, and keyboard focus has fallen to the top
// of the page (the answer it sat on is now disabled).
//
// When `active` turns true this scrolls just far enough for the "next"
// button to sit near the bottom of the screen, with the explanation right
// above it, and puts focus on it, so Enter or Space moves on and a screen
// reader lands on the way forward. Jumps instead of gliding when motion is
// reduced.
export function useRevealNext(active: boolean, target: RefObject<HTMLElement | null>) {
  useEffect(() => {
    if (!active) return;
    // One frame, so the entering feedback has its real height.
    const frame = requestAnimationFrame(() => {
      const el = target.current;
      if (!el) return;
      // Clear of the floating help and accessibility buttons in the bottom
      // corners, which would otherwise sit on top of it.
      el.style.scrollMarginBottom = "5.5rem";
      el.scrollIntoView({ block: "nearest", behavior: prefersReducedMotion() ? "auto" : "smooth" });
      el.focus({ preventScroll: true });
    });
    return () => cancelAnimationFrame(frame);
  }, [active, target]);
}
