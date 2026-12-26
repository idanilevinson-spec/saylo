import { describe, expect, it } from "vitest";
import { googleRefusesBrowser } from "./inAppBrowser";

const IPHONE = "Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko)";

describe("googleRefusesBrowser", () => {
  it("knows the browsers inside social apps", () => {
    for (const ua of [
      `${IPHONE} Mobile/15E148 Instagram 312.0.0.0 (iPhone15,2; iOS 18_7; he_IL)`,
      `${IPHONE} Mobile/15E148 musical_ly_36.1.0 BytedanceWebview/d8a21c6`,
      `${IPHONE} Mobile/22H20 [FBAN/FBIOS;FBAV/480.0.0]`,
      "Mozilla/5.0 (Linux; Android 14; Pixel 8 Build/AP1A; wv) AppleWebKit/537.36 (KHTML, like Gecko) Version/4.0 Chrome/129.0 Mobile Safari/537.36",
    ]) {
      expect(googleRefusesBrowser(ua), ua).toBe(true);
    }
  });

  it("leaves real browsers alone", () => {
    for (const ua of [
      `${IPHONE} Version/18.7 Mobile/15E148 Safari/604.1`,
      `${IPHONE} CriOS/129.0.0.0 Mobile/15E148 Safari/604.1`,
      "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Mobile Safari/537.36",
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/129.0.0.0 Safari/537.36",
      "",
    ]) {
      expect(googleRefusesBrowser(ua), ua).toBe(false);
    }
  });
});
