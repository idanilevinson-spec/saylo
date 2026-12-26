// The browsers built into TikTok, Instagram and Facebook, by user agent.
// Shared with the logo intro (lib/intro/appIntroScript.ts), which inlines
// the pattern into a script, so it stays a plain string.
export const IN_APP_BROWSER_UA = "musical_ly|bytedancewebview|tiktok|instagram|fban|fbav|fb_iab";

// Google refuses to sign anyone in from inside another app's browser: its
// page says "disallowed_useragent" and offers no way on. "; wv)" is Android's
// own mark for a page shown inside an app. Saylo's iPhone app never gets here:
// it signs in through the system browser (lib/auth/nativeOAuth.ts).
export function googleRefusesBrowser(userAgent: string): boolean {
  return new RegExp(`${IN_APP_BROWSER_UA}|; wv\\)`, "i").test(userAgent);
}
