// Throwaway check: real phone-sized Chrome over the built site.
import { spawn } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
const label = process.argv[2];
mkdirSync("out", { recursive: true });
const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--hide-scrollbars", "--remote-debugging-port=9333", "--user-data-dir=/tmp/cr", "about:blank"], { stdio: "ignore" });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
let version;
for (let i = 0; i < 60 && !version; i++) { await sleep(500); version = await fetch("http://127.0.0.1:9333/json/version").then((r) => r.json()).catch(() => null); }
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0; const wait = new Map();
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } };
const send = (method, params = {}, sessionId) => new Promise((r) => { const id = ++n; wait.set(id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); });
const report = [];
const MEASURE = `(() => {
  const r = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); return { top: Math.round(b.top), bottom: Math.round(b.bottom), left: Math.round(b.left), right: Math.round(b.right) }; };
  const input = document.querySelector(".first-minute input");
  const send = document.querySelector('.first-minute button[type=submit]');
  const btn = [...document.querySelectorAll(".first-minute button")].find((b) => b.textContent.includes("הבנתי, תנו"));
  const notice = document.querySelector(".cookie-notice");
  const free = (e) => { if (!e) return null; const b = e.getBoundingClientRect(); const pts = [0.05, 0.25, 0.5, 0.75, 0.95].map((f) => document.elementFromPoint(b.left + b.width * f, b.top + b.height / 2)); return pts.map((p) => !!p && (p === e || e.contains(p))); };
  return { vh: innerHeight, vw: innerWidth, scrollW: document.documentElement.scrollWidth, pageH: document.documentElement.scrollHeight, input: r(input), inputFree: free(input), sendFree: free(send), next: r(btn), nextFree: free(btn), notice: r(notice), noticePos: notice && getComputedStyle(notice).position };
})()`;
for (const [name, width, height, theme, path] of [
  ["390x664", 390, 664, "dark", "/try"], ["375x553", 375, 553, "dark", "/try"], ["360x640", 360, 640, "dark", "/try"], ["390x664-light", 390, 664, "light", "/try"], ["412x780", 412, 780, "dark", "/try"], ["768x1024", 768, 1024, "dark", "/try"],
  ["desktop", 1280, 800, "dark", "/try"], ["390x664-grammar", 390, 664, "dark", "/english-grammar"], ["desktop-grammar", 1280, 800, "dark", "/english-grammar"], ["390x664-signup", 390, 664, "dark", "/signup"],
]) {
  const mobile = width < 600;
  const ctx = (await send("Target.createBrowserContext")).result.browserContextId;
  const target = (await send("Target.createTarget", { url: "about:blank", browserContextId: ctx })).result.targetId;
  const s = (await send("Target.attachToTarget", { targetId: target, flatten: true })).result.sessionId;
  await send("Page.enable", {}, s); await send("Runtime.enable", {}, s);
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile }, s);
  if (mobile) await send("Emulation.setTouchEmulationEnabled", { enabled: true }, s);
  if (theme === "light") await send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("theme","light")` }, s);
  const ev = async (e) => (await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true }, s)).result.result?.value;
  const shot = async (suffix) => { const d = await send("Page.captureScreenshot", { format: "jpeg", quality: 85 }, s); writeFileSync(`out/${label}-${name}-${suffix}.jpg`, Buffer.from(d.result.data, "base64")); };
  // A tagged link skips the logo intro, as for a visitor from a social post.
  await send("Page.navigate", { url: `http://localhost:3000${path}?utm_source=check` }, s);
  await sleep(3000);
  report.push({ label, name, step: "arrive", ...(await ev(MEASURE)) }); await shot("1-arrive");
  if (path === "/try") {
    await ev(`[...document.querySelectorAll(".first-minute button")].find((b) => b.textContent.includes("saw")).click()`);
    await sleep(1200);
    report.push({ label, name, step: "answered", ...(await ev(MEASURE)) }); await shot("2-answered");
    const next = await ev(`(async () => { const q = (t) => [...document.querySelectorAll(".first-minute button")].find((b) => b.textContent.trim() === t); const w = () => new Promise((r) => setTimeout(r, 500)); q("הבנתי, תנו לי לנסות").click(); await w(); const o = q("went").getBoundingClientRect(); const ob = Math.round(o.bottom); q("went").click(); await w(); const miss = document.querySelector(".fm-error")?.textContent; q("go").click(); await w(); const a = document.querySelector('.first-minute a[href="/signup"]'); const b = a?.getBoundingClientRect(); const hit = b && [0.05, 0.5, 0.95].map((f) => a.contains(document.elementFromPoint(b.left + b.width * f, b.top + b.height / 2))); return { vh: innerHeight, optionsBottom: ob, signupFree: hit, miss, signup: a?.textContent, signupTop: b && Math.round(b.top), signupBottom: b && Math.round(b.bottom) }; })()`);
    report.push({ label, name, step: "played", ...next }); await shot("2b-won");
    await ev(`window.scrollTo(0, document.documentElement.scrollHeight)`); await sleep(600);
    report.push({ label, name, step: "end", ...(await ev(MEASURE)) }); await shot("3-end");
    await ev(`[...document.querySelectorAll(".cookie-notice button")][0].click()`); await sleep(400);
    report.push({ label, name, step: "dismissed", noticeGone: await ev(`!document.querySelector(".cookie-notice")`), remembered: await ev(`localStorage.getItem("saylo-cookie-notice-ack")`) });
  }
  await send("Target.disposeBrowserContext", { browserContextId: ctx });
}
writeFileSync(`out/${label}-report.json`, JSON.stringify(report, null, 1));
chrome.kill(); process.exit(0);
