// The line under "word N of M" on the review page. The dashboard says how
// many words are due; the round tops them up with new words, so the page
// says which is which instead of showing a different number unexplained.
export function reviewCountLine(items: { isNew: boolean }[]): string | null {
  const fresh = items.filter((i) => i.isNew).length;
  const due = items.length - fresh;
  if (fresh === 0 || due === 0) return null;
  const dueText = due === 1 ? "מילה אחת לחזרה" : `${due} לחזרה`;
  const newText = fresh === 1 ? "מילה חדשה אחת" : `${fresh} חדשות`;
  return `${dueText}, ${newText}`;
}
