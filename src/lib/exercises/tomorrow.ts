// "Tomorrow" at the end of a practice set: what is really waiting the next
// day, so there is a reason to come back. Only facts the app keeps: a wrong
// word is due again after one day in smart review (sm2: interval 1), every
// mistake sits in the mistake notebook. (The way on in a course unit is the
// summary's main button, so it isn't repeated here.)

export interface TomorrowLine {
  text: string;
  href: string;
}

export function tomorrowLines({
  missedWords,
  missedOther,
}: {
  missedWords: number;
  missedOther: number;
}): TomorrowLine[] {
  const lines: TomorrowLine[] = [];
  if (missedWords > 0) {
    lines.push({
      text: missedWords === 1 ? "מילה אחת שטעיתם בה חוזרת לחזרה החכמה" : `${missedWords} מילים שטעיתם בהן חוזרות לחזרה החכמה`,
      href: "/review",
    });
  }
  if (missedOther > 0) {
    lines.push({
      text: missedOther === 1 ? "הטעות מהיום מחכה במחברת הטעויות" : `${missedOther} הטעויות מהיום מחכות במחברת הטעויות`,
      href: "/mistakes",
    });
  }
  return lines;
}
