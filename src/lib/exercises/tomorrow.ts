// "Tomorrow" at the end of a practice set: what is really waiting the next
// day, so there is a reason to come back. Only facts the app keeps: a wrong
// word is due again after one day in smart review (sm2: interval 1), every
// grammar topic answered wrong comes back in the mistake notebook (one
// question per topic, so no number is promised). Listening and reading
// mistakes are not kept anywhere, so nothing is said about them. (The way on
// in a course unit is the summary's main button, so it isn't repeated here.)

export interface TomorrowLine {
  text: string;
  href: string;
}

export function tomorrowLines({
  missedWords,
  missedGrammar,
}: {
  missedWords: number;
  missedGrammar: boolean;
}): TomorrowLine[] {
  const lines: TomorrowLine[] = [];
  if (missedWords > 0) {
    lines.push({
      text: missedWords === 1 ? "מילה אחת שטעיתם בה חוזרת לחזרה החכמה" : `${missedWords} מילים שטעיתם בהן חוזרות לחזרה החכמה`,
      href: "/review",
    });
  }
  if (missedGrammar) {
    lines.push({
      text: "נושא הדקדוק הזה מחכה לחזרה במחברת הטעויות",
      href: "/mistakes",
    });
  }
  return lines;
}
