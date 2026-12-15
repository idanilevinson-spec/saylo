// Joins a Hebrew prefix letter (ב, ל, מ) to a content title. A title that
// starts with the definite article ה can't take the prefix directly
// ("בהמפתחות שנעלמו" is wrong Hebrew), so it is quoted, the way Hebrew
// writes a prefix before a name: ב"המפתחות שנעלמו". A title that starts
// with anything but a Hebrew letter (most grammar titles: "a / an / the",
// "used to") takes a maqaf-style hyphen, as Hebrew writes a prefix before a
// foreign word or a number: ל-a / an / the, not לa / an / the.
export function withPrefix(prefix: string, title: string): string {
  const t = title.trim();
  if (t.startsWith("ה")) return `${prefix}"${t}"`;
  if (!/^[א-ת]/.test(t)) return `${prefix}-${t}`;
  return `${prefix}${t}`;
}
