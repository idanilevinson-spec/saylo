// The concrete next steps under the teacher's recommendation on the
// dashboard: each one a real thing from the learner's own data, one tap
// away. Nothing is shown to fill space; with no data there are no steps.

// A grammar topic counts as weak only while the learner still gets it wrong:
// at least 2 misses among its latest 10 answers, below 80% of them right.
// One old miss is not "a point that keeps coming back" (a learner was told
// that about a single mistake from two months before).
export const WEAK_RECENT_ANSWERS = 10;
const WEAK_MIN_MISSES = 2;
const WEAK_BELOW_PCT = 80;

export interface GrammarAnswer {
  nameHe: string;
  slug: string;
  correct: boolean;
}

// `answers` newest first. Returns the weak topics, most recent misses first.
export function weakGrammarTopics(answers: GrammarAnswer[], max = 2): { nameHe: string; slug: string }[] {
  const latest = new Map<string, { nameHe: string; slug: string; results: boolean[] }>();
  for (const a of answers) {
    const entry = latest.get(a.slug) ?? { nameHe: a.nameHe, slug: a.slug, results: [] };
    if (entry.results.length < WEAK_RECENT_ANSWERS) entry.results.push(a.correct);
    latest.set(a.slug, entry);
  }
  return [...latest.values()]
    .map((t) => ({ ...t, misses: t.results.filter((r) => !r).length }))
    .filter((t) => t.misses >= WEAK_MIN_MISSES && ((t.results.length - t.misses) * 100) / t.results.length < WEAK_BELOW_PCT)
    .sort((a, b) => b.misses - a.misses)
    .slice(0, max)
    .map(({ nameHe, slug }) => ({ nameHe, slug }));
}

export interface TeacherAction {
  kind: "grammar" | "review" | "conversation";
  label: string;
  href: string;
}

export function buildTeacherActions(input: {
  // Grammar topics they still get wrong (weakGrammarTopics), most misses first.
  weakTopics: { nameHe: string; slug: string }[];
  dueWords: number;
  // Days since their last conversation with the teacher; null if never.
  daysSinceConversation: number | null;
}): TeacherAction[] {
  const actions: TeacherAction[] = [];
  const topic = input.weakTopics[0];
  if (topic) actions.push({ kind: "grammar", label: `לחזור על ${topic.nameHe}`, href: `/grammar/${topic.slug}` });
  if (input.dueWords > 0)
    actions.push({
      kind: "review",
      label: input.dueWords === 1 ? "מילה אחת מחכה לחזרה" : `${input.dueWords} מילים מחכות לחזרה`,
      href: "/review",
    });
  if (input.daysSinceConversation === null || input.daysSinceConversation >= 3)
    actions.push({ kind: "conversation", label: "שיחה קצרה עם המורה", href: "/speaking" });
  return actions.slice(0, 3);
}

// The dashboard's lead already sends the learner to their next course
// step; a teacher action to the same page would be a second button for it.
export function withoutLeadStep(actions: TeacherAction[], leadHref: string | null): TeacherAction[] {
  if (!leadHref) return actions;
  const lead = leadHref.split("?")[0];
  return actions.filter((a) => a.href.split("?")[0] !== lead);
}
