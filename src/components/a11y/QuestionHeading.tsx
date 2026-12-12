"use client";

import { useEffect, useRef } from "react";

// Moving to the next question used to say nothing to a screen reader: the
// page title is the same for every question, and the button that had focus
// ("next") disappears with the old question, so focus fell to the top of
// the page. This invisible heading takes focus whenever a new question
// mounts (give it a key per question), so the screen reader reads
// "שאלה 3 מתוך 12" and continues from there into the question itself.
// Sighted users see nothing: it has no visible box and no scroll.
export default function QuestionHeading({ label }: { label: string }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    // Leave focus alone if the learner is already somewhere inside the page
    // content on purpose (typing, or on a control they reached themselves).
    const active = document.activeElement;
    if (active && active !== document.body && document.querySelector("main")?.contains(active)) return;
    ref.current?.focus({ preventScroll: true });
  }, []);
  return (
    <h2 ref={ref} tabIndex={-1} className="sr-only">
      {label}
    </h2>
  );
}
