// Joins a Hebrew prefix letter (ב, ל, מ) to a content title. A title that
// starts with the definite article ה can't take the prefix directly
// ("בהמפתחות שנעלמו" is wrong Hebrew), so it is quoted, the way Hebrew
// writes a prefix before a name: ב"המפתחות שנעלמו".
export function withPrefix(prefix: string, title: string): string {
  const t = title.trim();
  return t.startsWith("ה") ? `${prefix}"${t}"` : `${prefix}${t}`;
}
