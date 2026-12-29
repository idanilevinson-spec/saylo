import { signupGoal } from "./signupGoal";

// Goes into the app with a full page load, after something the access gate
// (appAccess.ts, run in proxy.ts) checks has just changed: the profile was
// created, a guardian approved, a purchase went through.
//
// router.push is not enough there. While the learner was still held back,
// Next prefetched the page's links, the gate answered with a redirect to the
// very screen they were on, and the router keeps that answer for minutes. So
// "continue to the dashboard" led back to the same screen: a new sign-up sat
// on "שומר..." until they reloaded (found 2026-12-27).
// With no path it goes where the visitor was heading before signing up, if
// anywhere (signupGoal.ts), else to the dashboard. The gate still decides.
export function enterApp(path?: string) {
  window.location.assign(path ?? signupGoal() ?? "/dashboard");
}
