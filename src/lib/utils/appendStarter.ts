/**
 * Adds a sentence opening to what the learner already wrote, ready for them
 * to keep typing: closes the previous sentence with a full stop if it was
 * left open, and leaves a trailing space after the opening.
 */
export function appendStarter(text: string, starter: string): string {
  const before = text.trimEnd();
  const opening = starter.trim();
  if (!before) return `${opening} `;
  const closed = /[.!?,:;]$/.test(before) ? before : `${before}.`;
  return `${closed} ${opening} `;
}
