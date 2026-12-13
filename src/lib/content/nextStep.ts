// Which step of a unit comes next. Without `from`: the first unfinished
// step. With `from` (the path of the step the learner just left): the next
// unfinished step after it, then from the unit's start, and the step just
// left only when nothing else is open. Before (walk, 2026-12-13) a grammar
// practice failed at 2/10 led "to the unit's next step" and opened the
// same grammar topic again.
export function nextOpenStep<T extends { href: string; status: string }>(steps: T[], from?: string | null): T | null {
  const open = (s: T) => s.status !== "done";
  const first = steps.find(open) ?? null;
  if (!from) return first;
  const at = steps.findIndex((s) => s.href.split("?")[0] === from);
  if (at < 0) return first;
  return steps.slice(at + 1).find(open) ?? steps.slice(0, at).find(open) ?? first;
}
