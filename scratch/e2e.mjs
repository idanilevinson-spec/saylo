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
  log("== A. new code, database as it is today (the minutes between deploy and migration)");
  let p = await phone();
  let e = await signup(p, "before-migration", 25);
  check(await p.path() === "/dashboard", "a new adult lands on the dashboard, not the test", await p.path());
  check((await p.text()).includes(LEAD), "and sees the first practice");
  check(trial(e) === "72", "trial is dated from sign-up, as today", trial(e));
  await p.close();
  sqlFile("supabase/migrations/087_trial_starts_with_first_practice.sql");
  check(trial(e) === "null", "the migration gives this unpractised trial its days back", trial(e));

  log("== B. new adult, after the migration");
  p = await phone();
  e = await signup(p, "adult", 25);
  check(await p.path() === "/dashboard", "lands on the dashboard", await p.path());
  let t = await p.text();
  check(t.includes(LEAD) && t.includes(INVITE) && t.includes("מתכוננים לבגרות"), "first practice, Bagrut and the optional test are there");
  check(t.includes(WAITING), "told that the 3 days start with the first practice");
  check(!t.includes("הסתיימה"), "nothing says the trial ended");
  check(trial(e) === "null", "trial has not started", trial(e));
  check(await p.ev("document.documentElement.scrollWidth<=innerWidth"), "no sideways scroll");
  await p.shot("1-new-signup-phone"); await p.shot("1-new-signup-full", true);
  { const tall = await p.ev("Math.round(document.querySelector(\"#first-practice-title\").getBoundingClientRect().top)"); log("     lead starts at " + tall + "px of 664"); }
  for (const path of ["/placement", "/course", "/vocabulary", "/reading", "/games", "/speaking", "/writing", "/learn/today", "/bagrut", "/progress", "/profile", "/mistakes", "/review", "/listening", "/grammar", "/idioms"]) {
    await p.go(path, 1500);
    const tt = await p.text();
    check(await p.path() === path && !/Application error|השתבש/.test(tt), `opens ${path} without a level`, await p.path());
    if (path === "/learn/today") log("     today's lesson: " + tt.split("\n").filter((l) => /^(A|B|C)[12]$/.test(l.trim())).join(","));
    if (path === "/profile") check(tt.includes("מתחילים בתרגול הראשון"), "profile says the trial has not started");
  }
  check(trial(e) === "null", "browsing alone does not start the trial", trial(e));
  await p.go("/dashboard");
  await p.click(`[...document.querySelectorAll("a")].find(a=>a.innerText.includes("בסיסי"))`);
  await p.waitPath(/^\/practice\//); await p.settle();
  check(/^\/practice\//.test(await p.path()), "one tap on a level opens a question", await p.path());
  await p.shot("2-first-question-phone");
  check(await answerOne(p, "celebrations"), "answers it");
  await p.shot("3-answered-phone");
  check(sql(`select count(*) from exercise_attempts where profile_id='${idOf(e)}'`) === "1", "the answer is saved");
  check(trial(e) === "72", "the first answer starts 3 full days", trial(e));
  await p.go("/dashboard");
  t = await p.text();
  check(!t.includes(LEAD) && t.includes("מה עשיתם בסוף השבוע") && t.includes("להמשיך"), "dashboard now continues the unit they started");
  check(t.includes(INVITE), "the test is still offered");
  check(/נשארו לכם\s*3\s*ימים/.test(t), "banner counts 3 days");
  await p.shot("4-after-practice-phone"); await p.shot("4-after-practice-full", true);
  await p.go("/reading"); check(await p.path() === "/reading", "keeps practising elsewhere");

  log("== C. the same person, when the 3 days are over, test never done");
  sql(`update subscriptions set trial_ends_at=now()-interval '1 minute' where profile_id='${idOf(e)}'`);
  for (const path of ["/dashboard", "/practice/" + sql("select id from exercises where type='mcq' limit 1"), "/games", "/placement", "/bagrut", "/speaking"]) { await p.go(path, 1200); check(await p.path() === "/upgrade", `${path.split("/").slice(0, 2).join("/")} goes to the payment screen`, await p.path()); }
  await p.shot("5-trial-over-phone");
  await p.go("/dashboard?upgraded=1");
  t = await p.text();
  check(await p.path() === "/dashboard" && t.includes("מחכים לאישור התשלום") && !t.includes("הסתיימה"), "back from checkout before the confirmation: told to wait, not that the trial ended", await p.path());
  await p.shot("5b-waiting-for-payment-phone", true);
  sql(`update subscriptions set status='active',billing_provider='payplus',current_period_end=now()+interval '30 days' where profile_id='${idOf(e)}'`);
  await sleep(7000); await p.settle(500);
  check(!(await p.ev("location.search")) && !(await p.text()).includes("מחכים לאישור"), "opens by itself once the payment is confirmed");
  await p.click(`[...document.querySelectorAll("main a, a")].find(a=>a.innerText.trim()==="להמשיך")`);
  await sleep(4000); check(/^\/practice\//.test(await p.path()), "and the next exercise opens, not the payment screen", await p.path());
  sql(`update subscriptions set status='expired' where profile_id='${idOf(e)}'`);
  await p.go("/dashboard"); check(await p.path() === "/upgrade", "expired again: payment screen");
  await sleep(1500); sql(`update subscriptions set status='active' where profile_id='${idOf(e)}'`);
  await p.click(`[...document.querySelectorAll("button")].find(b=>b.innerText.includes("לבדוק שוב"))`);
  await sleep(4000); check(await p.path() === "/dashboard", "\"check again\" on the payment screen lets a paid learner in", await p.path());
  await p.close();

  log("== D. minor without a parent's consent");
  p = await phone();
  e = await signup(p, "minor", 15);
  check(await p.path() === "/parental-consent", "lands on the consent screen", await p.path());
  await p.shot("6-minor-phone");
  for (const path of ["/dashboard", "/practice/" + sql("select id from exercises where type='mcq' limit 1"), "/vocabulary/greetings", "/bagrut", "/placement", "/speaking", "/course", "/games", "/upgrade"]) { await p.go(path, 1200); check(await p.path() === "/parental-consent", `${path.split("/").slice(0, 2).join("/")} stays closed`, await p.path()); }
  check(trial(e) === "null", "no trial days are lost while waiting for the parent", trial(e));
  sql(`update profiles set parental_consent_status='granted' where id='${idOf(e)}'`);
  await p.click(`[...document.querySelectorAll("button")].find(b=>b.innerText.includes("ההורה כבר אישר"))`);
  await sleep(2500); await p.settle(800); check(await p.path() === "/dashboard" && (await p.text()).includes(LEAD), "after consent, one tap: first practice", await p.path());
  await p.close();

  log("== E. stopped in the middle of the level test");
  p = await phone();
  e = await signup(p, "stopped", 30);
  const uid = idOf(e);
  sql(`with t as (insert into placement_tests(profile_id) values('${uid}') returning id) insert into placement_test_responses(placement_test_id,question_id,selected_index,is_correct) select t.id,q.id,0,true from t,(select id from placement_questions where status='published' order by sort_order limit 5) q`);
  await p.go("/dashboard", 2500); check((await p.text()).includes(LEAD) && await p.path() === "/dashboard", "gets practice, not a forced test", await p.path());
  await p.go("/placement"); t = await p.text();
  check(t.includes("יש לכם מבחן באמצע") && t.includes("עניתם על 5"), "the test waits where they stopped");
  await p.shot("7-stopped-test-phone");
  check(trial(e) === "null", "the test itself does not start the trial", trial(e));
  await p.close();

  log("== F. finished the test earlier, in the middle of a trial (existing learner)");
  p = await phone();
  e = await signup(p, "placed", 30);
  sql(`insert into placement_tests(profile_id,status,result_cefr_overall,completed_at) values('${idOf(e)}','completed','B1',now()); update subscriptions set trial_ends_at=now()+interval '40 hours' where profile_id='${idOf(e)}'`);
  await p.go("/dashboard"); t = await p.text();
  check(!t.includes(LEAD) && !t.includes(INVITE) && t.includes("חוויות"), "sees their B1 course as before");
  check(/נשארו לכם\s*2\s*ימים/.test(t), "their days are unchanged");
  await p.close();

  log("== G. paying learner");
  p = await phone();
  e = await signup(p, "payer", 30);
  sql(`update subscriptions set status='active',current_period_end=now()+interval '30 days' where profile_id='${idOf(e)}'`);
  await p.go("/dashboard"); t = await p.text();
  check(await p.path() === "/dashboard" && !t.includes("ניסיון החינמי"), "no trial banner, everything open");
  await p.close();

  log("== H. Bagrut path");
  p = await phone();
  e = await signup(p, "bagrut", 19);
  await p.click(`[...document.querySelectorAll("a")].find(a=>a.innerText.includes("מתכוננים לבגרות"))`);
  await p.waitPath(/^\/bagrut/); await p.settle();
  check(await p.path() === "/bagrut" && (await p.text()).includes("באיזה מסלול אתם?"), "opens the choice of 3, 4 or 5 units", await p.path());
  await p.shot("8-bagrut-phone");
  await p.go("/bagrut/track/4"); check((await p.text()).length > 200 && await p.path() === "/bagrut/track/4", "track 4 opens");
  await p.go("/bagrut/C/1"); check(await p.path() === "/bagrut/C/1", "a practice set opens", await p.path());
  check(trial(e) === "null", "reading a set does not start the trial", trial(e));
  check(await p.click(`document.querySelector('[id^="q-"] button[dir]')`), "touches one question");
  await sleep(2500); check(trial(e) === "72", "one answer in an unfinished set starts it", trial(e));
  sql(`update subscriptions set trial_ends_at=now()-interval '1 hour' where profile_id='${idOf(e)}'`);
  await p.go("/profile"); check((await p.text()).includes("תקופת הניסיון הסתיימה ב-"), "profile says when the trial ended");
  await p.close();

  log("== I. other screens");
  for (const [name, o] of [["360x640", { width: 360, height: 640 }], ["light", { theme: "light" }], ["desktop", { width: 1280, height: 800 }]]) {
    p = await phone(o); await signup(p, "size-" + name, 22);
    check((await p.text()).includes(LEAD) && await p.ev("document.documentElement.scrollWidth<=innerWidth"), `${name}: fits`);
    await p.shot("9-" + name); await p.close();
  }
} catch (err) { failed++; log("STOPPED: " + (err.stack ?? err)); }
log(`page errors: ${errors.length ? [...new Set(errors)].join(" | ") : "none"}`);
log(failed ? `${failed} FAILED` : "ALL PASSED");
chrome.kill(); process.exit(0);
