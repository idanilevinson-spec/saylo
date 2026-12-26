// The sign-up and password forms used to show the auth service's own error
// text, which is English ("User already registered", "Unable to validate
// email address: invalid format"), to Hebrew speakers, many of them
// beginners in English. This turns it into Hebrew that says what to do next.
// Matched loosely on purpose: the service words its messages differently
// between versions. Anything unrecognised gets a general Hebrew line, never
// the English original.
const RULES: [RegExp, string][] = [
  [/already registered|already exists|already been registered/i, "כבר יש חשבון עם האימייל הזה. אפשר להתחבר אליו, ואם שכחתם את הסיסמה, לאפס אותה."],
  [/should be different|same as the old|different from the old/i, "הסיסמה החדשה צריכה להיות שונה מהסיסמה הקודמת."],
  [/password/i, "הסיסמה לא עומדת בדרישות. היא צריכה להיות באורך 6 תווים לפחות."],
  [/session missing|session.*expired|token.*(expired|invalid)|link.*(expired|invalid)|otp.*expired/i, "הקישור פג או שכבר השתמשו בו. בקשו קישור חדש לאיפוס הסיסמה."],
  [/rate limit|too many|only request this after|security purposes/i, "נשלחו יותר מדי בקשות בזמן קצר. חכו דקה ונסו שוב."],
  [/email/i, "כתובת האימייל לא תקינה. בדקו שאין בה רווח או טעות הקלדה."],
  [/failed to fetch|network|load failed|timed? ?out/i, "אין חיבור לשרת כרגע. בדקו את החיבור לאינטרנט ונסו שוב."],
];

export const AUTH_ERROR_FALLBACK_HE = "משהו השתבש, והפעולה לא הושלמה. נסו שוב בעוד רגע.";

export function authErrorHe(message: string | null | undefined): string {
  if (!message) return AUTH_ERROR_FALLBACK_HE;
  for (const [pattern, hebrew] of RULES) if (pattern.test(message)) return hebrew;
  return AUTH_ERROR_FALLBACK_HE;
}

interface SignInError {
  message: string;
  code?: string;
}

export function isEmailNotConfirmed(error: SignInError): boolean {
  return error.code === "email_not_confirmed" || /email not confirmed/i.test(error.message);
}

// The login form's own reading. It used to say "wrong email or password" for
// every failure, so someone with the right password and an address they never
// confirmed, or with no connection, went looking for a typo.
export function loginErrorHe(error: SignInError): string {
  if (isEmailNotConfirmed(error)) return "החשבון עוד לא אושר. לחצו על הקישור במייל ששלחנו בהרשמה, או בקשו קישור חדש.";
  if (error.code === "invalid_credentials" || /invalid login credentials/i.test(error.message)) return "אימייל או סיסמה שגויים";
  return authErrorHe(error.message);
}
