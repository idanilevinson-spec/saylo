// Where a visitor was heading when they pressed "create an account", kept for
// this tab only. Signing up passes through several screens (Google, the last
// details, a parent's approval) and every one of them ends on the dashboard,
// so someone who came to practise the oral exam had to look for it there.
//
// Only paths from this list are kept or followed, never free text.
const GOALS = ["/bagrut/oral"] as const;
export type SignupGoal = (typeof GOALS)[number];

const KEY = "saylo-signup-goal";

export function rememberGoal(goal: SignupGoal) {
  try {
    sessionStorage.setItem(KEY, goal);
  } catch {
    // Storage switched off: they land on the dashboard, as before.
  }
}

export function signupGoal(): SignupGoal | null {
  try {
    const value = sessionStorage.getItem(KEY);
    return GOALS.find((g) => g === value) ?? null;
  } catch {
    return null;
  }
}

// Called on the goal page itself, so later entries go to the dashboard again.
export function clearGoal() {
  try {
    sessionStorage.removeItem(KEY);
  } catch {
    // Nothing to clear.
  }
}
