// Checks the email sign-up fields before anything goes to the server, in the
// order they appear on screen, and returns the first problem with a Hebrew
// message that says exactly what to fix. The form sets noValidate, so this
// replaces the browser's own bubbles (shown in the device's language and
// poorly announced by screen readers).

export type SignupField = "name" | "age" | "email" | "password";

export type SignupFieldProblem = { field: SignupField; message: string } | null;

export const SIGNUP_MIN_AGE = 4;
export const SIGNUP_MAX_AGE = 119;
export const SIGNUP_MIN_PASSWORD = 6;

// Deliberately loose: one @, something before it, a dot after it. The
// server is the real judge; this only catches typos like a missing @.
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function checkSignupFields(input: {
  displayName: string;
  age: string;
  email: string;
  password: string;
}): SignupFieldProblem {
  if (!input.displayName.trim()) {
    return { field: "name", message: "כתבו כינוי, כפי שתרצו שנפנה אליכם" };
  }
  const ageText = input.age.trim();
  const ageNum = Number(ageText);
  if (!ageText || !Number.isInteger(ageNum) || ageNum < SIGNUP_MIN_AGE || ageNum > SIGNUP_MAX_AGE) {
    return { field: "age", message: `כתבו גיל במספרים, בין ${SIGNUP_MIN_AGE} ל-${SIGNUP_MAX_AGE}` };
  }
  if (!EMAIL_SHAPE.test(input.email.trim())) {
    return { field: "email", message: "כתבו כתובת אימייל מלאה, למשל name@gmail.com" };
  }
  if (input.password.length < SIGNUP_MIN_PASSWORD) {
    return { field: "password", message: `הסיסמה צריכה להיות באורך ${SIGNUP_MIN_PASSWORD} תווים לפחות` };
  }
  return null;
}
