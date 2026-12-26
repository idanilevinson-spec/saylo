// Throwaway end-to-end check on a throwaway database. All people are made up.
import { spawn, execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync, appendFileSync } from "node:fs";
mkdirSync("out", { recursive: true });
const BASE = "http://localhost:3000";
const DB = process.env.DB;
const sql = (q) => execFileSync("psql", [DB, "-v", "ON_ERROR_STOP=1", "-Atq", "-c", q], { encoding: "utf8" }).trim();
const sqlFile = (f) => execFileSync("psql", [DB, "-v", "ON_ERROR_STOP=1", "-q", "-f", f], { encoding: "utf8" });
const log = (s) => { console.log(s); appendFileSync("out/report.txt", s + "\n"); };
let failed = 0;
const check = (ok, what, extra = "") => { if (!ok) failed++; log(`${ok ? "ok  " : "FAIL"} ${what}${ok || extra === "" ? "" : `  [${extra}]`}`); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const chrome = spawn("google-chrome", ["--headless=new", "--no-sandbox", "--hide-scrollbars", "--lang=he", "--remote-debugging-port=9333", "--user-data-dir=/tmp/cr", "about:blank"], { stdio: "ignore" });
let version;
for (let i = 0; i < 60 && !version; i++) { await sleep(500); version = await fetch("http://127.0.0.1:9333/json/version").then((r) => r.json()).catch(() => null); }
const ws = new WebSocket(version.webSocketDebuggerUrl);
await new Promise((r) => (ws.onopen = r));
let n = 0; const wait = new Map(); const errors = [];
ws.onmessage = (m) => { const d = JSON.parse(m.data); if (d.id && wait.has(d.id)) { wait.get(d.id)(d); wait.delete(d.id); } if (d.method === "Runtime.exceptionThrown") errors.push(d.params.exceptionDetails.exception?.description?.slice(0, 200) ?? d.params.exceptionDetails.text); };
const send = (method, params = {}, sessionId) => new Promise((r) => { const id = ++n; wait.set(id, r); ws.send(JSON.stringify({ id, method, params, sessionId })); });

async function phone({ width = 390, height = 664, theme = "dark" } = {}) {
  const ctx = (await send("Target.createBrowserContext")).result.browserContextId;
  const target = (await send("Target.createTarget", { url: "about:blank", browserContextId: ctx })).result.targetId;
  const s = (await send("Target.attachToTarget", { targetId: target, flatten: true })).result.sessionId;
  await send("Page.enable", {}, s); await send("Runtime.enable", {}, s);
  const mobile = width < 600;
  await send("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor: mobile ? 2 : 1, mobile }, s);
  await send("Emulation.setTimezoneOverride", { timezoneId: "Asia/Jerusalem" }, s);
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("theme","${theme}");localStorage.setItem("saylo-cookie-notice-ack","1");sessionStorage.setItem("saylo-intro-seen","1")` }, s);
  const ev = async (e) => { const r = await send("Runtime.evaluate", { expression: e, returnByValue: true, awaitPromise: true, userGesture: true }, s); return r.result?.result?.value; };
  const p = {
    ev,
    go: async (path, ms = 1200) => { await send("Page.navigate", { url: BASE + path }, s); await p.settle(ms); },
    open: async (url) => { await send("Page.navigate", { url }, s); await sleep(1500); },
    settle: async (ms = 2500) => { await sleep(ms); for (let i = 0; i < 20; i++) { if (await ev(`document.readyState==="complete" && !document.querySelector("main .animate-pulse")`)) break; await sleep(400); } await sleep(500); },
    path: () => ev("location.pathname"),
    text: () => ev("document.body.innerText"),
    shot: async (name, full = false) => {
      let clip; if (full) { const h = await ev("document.documentElement.scrollHeight"); clip = { x: 0, y: 0, width, height: Math.min(h, 3000), scale: 1 }; }
      const d = await send("Page.captureScreenshot", { format: "png", captureBeyondViewport: full, ...(clip ? { clip } : {}) }, s);
      writeFileSync(`out/${name}.png`, Buffer.from(d.result.data, "base64"));
    },
    fill: async (id, v) => { await ev(`document.getElementById("${id}").focus()`); await send("Input.insertText", { text: String(v) }, s); },
    click: (js) => ev(`(()=>{const e=${js}; if(!e) return false; e.click(); return true})()`),
    close: () => send("Target.disposeBrowserContext", { browserContextId: ctx }),
    waitPath: async (re, tries = 40) => { for (let i = 0; i < tries; i++) { const c = await p.path(); if (re.test(c)) return c; await sleep(300); } return p.path(); },
  };
  return p;
}
const PASS = "Check-" + Math.random().toString(36).slice(2) + "9A";
async function signup(p, name, age) {
  const email = `${name}@example.com`;
  await p.go("/signup");
  await p.click(`document.querySelector("input[type=checkbox]")`);
  await p.fill("signup-name", "נועה"); await p.fill("signup-age", age); await p.fill("signup-email", email); await p.fill("signup-password", PASS);
  await p.click(`document.querySelector("form button[type=submit]")`);
  // The confirmation mail, opened in the same browser, then the short setup page.
  let link;
  for (let i = 0; i < 40 && !link; i++) {
    await sleep(300);
    const m = await fetch(`http://127.0.0.1:54324/api/v1/search?query=${encodeURIComponent("to:" + email)}`).then((r) => r.json()).catch(() => null);
    if (m?.messages?.[0]) { const full = await fetch(`http://127.0.0.1:54324/api/v1/message/${m.messages[0].ID}`).then((r) => r.json()); link = full.HTML.match(/href="([^"]+verify[^"]+)"/)?.[1].replace(/&amp;/g, "&"); }
  }
  if (!link) throw new Error("no confirmation mail for " + name + ": " + (await p.text()).slice(0, 300));
  await p.open(link); await p.waitPath(/^\/(dashboard|profile\/setup|parental-consent|placement|upgrade|login)/); await p.settle(800);
  if (await p.path() === "/profile/setup") {
    if (name === "adult") await p.shot("0-setup-phone");
    await p.click(`document.querySelector("form button[type=submit]")`);
    await p.waitPath(/^\/(dashboard|parental-consent|upgrade|placement)/);
  }
  await p.settle(1500);
  return email;
}
const idOf = (email) => sql(`select id from auth.users where email='${email}'`);
const trial = (email) => sql(`select coalesce(round(extract(epoch from trial_ends_at-now())/3600)::text,'null') from subscriptions where profile_id='${idOf(email)}'`);
const answerOne = async (p, slug) => {
  // Whatever kind of question today's shuffle opens, answer a multiple-choice one of the same topic.
  const cur = (await p.path()).split("/").pop();
  let id = cur; let type = sql(`select type from exercises where id='${cur}'`);
  if (type !== "mcq") { id = sql(`select e.id from exercises e join topics t on t.id=e.topic_id where t.slug='${slug}' and e.type='mcq' and e.status='published' limit 1`); await p.go(`/practice/${id}`); }
  const c = JSON.parse(sql(`select content from exercises where id='${id}'`));
  const right = c.options[c.correctIndex];
  const clicked = await p.click(`[...document.querySelectorAll("button")].find(b=>b.innerText.split("\\n").some(t=>t.trim()===${JSON.stringify(right)}))`);
  await sleep(2500);
  return clicked;
};
const LEAD = "מתחילים בתרגול קצר", INVITE = "מבחן רמה, כ-10 דקות", WAITING = "מתחילים בתרגול הראשון";

try {
  log("== the site exactly as it is live today: three people sign up by e-mail");
  for (const [name, age, want] of [["one", 25, "/placement"], ["two", 40, "/placement"], ["kid", 15, "/parental-consent"]]) {
    const p = await phone();
    const e = await signup(p, name, age);
    await sleep(8000);
    check(await p.path() === want, `${name} (${age}) moves on after the details screen`, `${await p.path()} "${(await p.ev("document.querySelector('form button[type=submit]')?.innerText")) ?? ""}"`);
    log("     profile saved: " + sql(`select count(*) from profiles where id='${idOf(e)}'`));
    await p.shot("live-" + name);
    await p.go("/dashboard"); log("     after a reload: " + await p.path());
    await p.close();
  }
} catch (err) { failed++; log("STOPPED: " + (err.stack ?? err)); }
log(`page errors: ${errors.length ? [...new Set(errors)].join(" | ") : "none"}`);
log(failed ? `${failed} FAILED` : "ALL PASSED");
chrome.kill(); process.exit(0);
