/* eslint-disable */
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
  await send("Page.addScriptToEvaluateOnNewDocument", { source: `localStorage.setItem("theme","${theme}");localStorage.setItem("saylo-cookie-notice-ack","1");sessionStorage.setItem("saylo-intro-seen","1");window.__sent=[];const f=window.fetch;window.fetch=(u,o)=>{if(String(u).includes("/api/funnel"))window.__sent.push(JSON.parse(o.body));return f(u,o)}` }, s);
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
      const d = await send("Page.captureScreenshot", { format: "jpeg", quality: 45, captureBeyondViewport: full, ...(clip ? { clip } : {}) }, s);
      const b = d.result.data; for (let i = 0; i * 6000 < b.length; i++) console.log(`IMG ${name} ${i} ${b.slice(i * 6000, (i + 1) * 6000)}`);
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
const Q = JSON.parse(process.env.QUESTIONS);
const steps = (p) => p.ev("JSON.stringify(window.__sent.filter(x=>x.step!=='visit').map(x=>x.step+':'+x.detail))");
const card = `document.querySelector('section[aria-labelledby="level-question"]')`;
const fits = (p) => p.ev("document.documentElement.scrollWidth<=innerWidth");
// Answers the shown question right, wrong or not at all.
async function levelAnswer(p, how) {
  const opts = JSON.parse(await p.ev(`JSON.stringify([...${card}.querySelectorAll("[lang=en] button, div[dir=ltr] button")].map(b=>b.innerText.trim()))`));
  const q = Q.find((x) => x.options.length === opts.length && x.options.every((o, i) => o === opts[i]));
  if (!q) throw new Error("unknown question: " + opts.join("|"));
  const pick = how(q);
  if (pick === null) await p.click(`[...${card}.querySelectorAll("button")].find(b=>b.innerText.includes("לדלג"))`);
  else await p.click(`[...${card}.querySelectorAll("button")].find(b=>b.innerText.trim()===${JSON.stringify(q.options[pick])})`);
  await sleep(450);
  return q;
}
async function levelRun(p, how) {
  let asked = 0;
  while (await p.ev(`!!${card}`)) { await levelAnswer(p, how); if (++asked > 20) throw new Error("never ends"); }
  await sleep(300);
  return { asked, level: await p.ev(`document.querySelector("#level-result .chyron").innerText.trim()`) };
}

try {
  let p, t;
  log("== Level check");
  p = await phone({ height: 664 });
  await p.go("/english-level-test");
  const bottom = await p.ev(`(()=>{const b=[...${card}.querySelectorAll("div[dir=ltr] button")];return Math.round(b[b.length-1].getBoundingClientRect().bottom)})()`);
  check(bottom <= 600, "all four answers are on the first phone screen, clear of the corner buttons", bottom);
  check(await p.ev("scrollY===0 && document.activeElement===document.body"), "nothing moves on arrival");
  await p.shot("level-1-phone");
  check(await fits(p), "no sideways scroll");
  // A double tap answers once.
  await p.ev(`(()=>{const b=${card}.querySelector("div[dir=ltr] button");b.click();setTimeout(()=>${card}.querySelector("div[dir=ltr] button").click(),60)})()`);
  await sleep(500); check((await p.text()).includes("שאלה 2"), "a double tap counts once");
  const order = ["A1", "A2", "B1", "B2", "C1", "C2"];
  for (const [i, level] of order.entries()) {
    await p.go("/english-level-test", 600);
    const r = await levelRun(p, (q) => (order.indexOf(q.level) <= i ? q.correct : null));
    check(r.level === level && r.asked >= 4 && r.asked <= 12, `someone who knows up to ${level} gets ${level}, after ${r.asked} questions`, JSON.stringify(r));
  }
  await p.go("/english-level-test", 600); for (let k = 0; k < 2; k++) await levelAnswer(p, (q) => q.correct); for (let k = 0; k < 2; k++) await levelAnswer(p, (q) => q.correct); for (let k = 0; k < 2; k++) await levelAnswer(p, (q) => q.correct); await p.shot("level-3-long-phone"); check(await fits(p), "long answers fit");
  await p.go("/english-level-test", 600);
  let r = await levelRun(p, (q) => (q.level === "B1" ? (q.options.indexOf("since") >= 0 || q.options.indexOf("get") >= 0 ? q.correct : (q.correct + 1) % 4) : q.level === "A1" || q.level === "A2" ? q.correct : (q.correct + 1) % 4));
  t = await p.text();
  check(r.level === "B1" && r.asked === 5, "a split level asks a third question", JSON.stringify(r));
  check(t.includes("applied") && t.includes("מה כדאי לזכור"), "the missed answers are listed");
  check(t.includes("לא תעודה"), "it says this is only an estimate");
  check(await p.ev(`document.activeElement.id==="level-result"`), "focus is on the result");
  await p.shot("level-2-result-phone", true);
  check(await fits(p), "result fits");
  const s = await steps(p);
  check(s === '["try_start:level","try_finish:level-b1"]', "two anonymous steps, once each", s);
  await p.ev(`navigator.share=undefined; navigator.clipboard.writeText=async(x)=>{window.__copied=x}`);
  await p.click(`[...document.querySelectorAll("button")].find(b=>b.innerText.includes("לשתף"))`); await sleep(400);
  check((await p.ev("window.__copied"))?.includes("B1") && (await p.ev("window.__copied")).includes("utm_source=share"), "share copies the result with a tagged address", await p.ev("window.__copied"));
  check((await p.text()).includes("הועתק"), "and says so");
  await p.click(`[...document.querySelectorAll("main a, a")].find(a=>a.innerText.includes("ימים חינם") && a.closest("section[aria-labelledby=level-result]"))`);
  check((await p.waitPath(/^\/signup/)) === "/signup", "the button goes to sign-up", await p.path());
  await p.close();
  for (const [name, o] of [["light-360", { width: 360, height: 640, theme: "light" }], ["desktop", { width: 1280, height: 800 }]]) {
    p = await phone(o); await p.go("/english-level-test"); check(await fits(p), `${name}: fits`); await p.shot("level-" + name); await p.close();
  }
  // First visit, before the cookie notice was closed.
  p = await phone(); await p.go("/english-level-test"); await p.ev(`localStorage.removeItem("saylo-cookie-notice-ack")`);
  await p.close();

  log("== Open Bagrut sets");
  for (const c of ["c", "e", "g"]) {
    const html = await fetch(BASE + "/english-bagrut/" + c).then((r) => r.text());
    check(/<title>[^<]*מודול/.test(html) && html.includes("printed-page") && html.includes('id="practice"'), `${c}: text and title are in the page itself`);
    p = await phone(); await p.go("/english-bagrut/" + c);
    check(await fits(p), `${c}: fits`);
    if (c === "e") await p.shot("bagrut-1-top-phone");
    await p.click(`document.querySelector('a[href="#practice"]')`); await sleep(900);
    check(await p.ev(`Math.abs(document.getElementById("practice").getBoundingClientRect().top)<60`), `${c}: the button goes to the set`);
    if (c === "e") await p.shot("bagrut-2-text-phone");
    check(!(await p.text()).includes("(התשובה הנכונה)"), `${c}: nothing given away`);
    const mc = await p.ev(`document.querySelectorAll('[id^="open-"] button[dir]').length>0 && new Set([...document.querySelectorAll('[id^="open-"] button[dir]')].map(b=>b.closest('[id^="open-"]').id)).size`);
    await p.click(`[...document.querySelectorAll('[id^="open-"] button')].find(b=>b.innerText.includes("תשובה לדוגמה"))`); await sleep(300);
    check((await p.text()).includes("איך הלך, בהשוואה"), `${c}: a model answer opens`);
    await p.click(`[...document.querySelectorAll('[id^="open-"] button')].find(b=>b.innerText.includes("חלקית"))`);
    await p.ev(`[...new Set([...document.querySelectorAll('[id^="open-"] button[dir]')].map(b=>b.closest('[id^="open-"]').id))].forEach(id=>document.getElementById(id).querySelector("button[dir]").click())`);
    await sleep(500); t = await p.text();
    check(new RegExp(`\\d מתוך ${mc} נכונות`).test(t), `${c}: ${mc} questions are scored`, t.match(/.{0,30}מתוך.{0,30}/)?.[0]);
    const st = await steps(p);
    check(new RegExp(`^\\["try_start:bagrut-${c}","try_finish:bagrut-${c}-\\dof${mc}"\\]$`).test(st), `${c}: steps carry the questionnaire`, st);
    if (c === "e") await p.shot("bagrut-3-answered-phone", true);
    if (c === "e") { await p.ev(`document.querySelector('a[href="/signup"].mt-5')?.scrollIntoView({block:"center"})`); await sleep(300); await p.shot("bagrut-4-end-phone"); }
    await p.close();
  }
  for (const c of ["a", "b", "d", "f"]) {
    const html = await fetch(BASE + "/english-bagrut/" + c).then((r) => r.text());
    check(!html.includes('id="practice"') && html.includes('href="/signup"'), `${c}: stays as it was`);
  }
  p = await phone({ width: 1280, height: 800 }); await p.go("/english-bagrut/g"); await p.shot("bagrut-5-desktop"); check(await fits(p), "desktop fits"); 
  await p.go("/english-bagrut"); check(await p.ev(`document.querySelectorAll('a[href$="#practice"]').length`) === 3, "the hub links to three open sets"); await p.shot("bagrut-6-hub-desktop"); await p.close();
  p = await phone(); await p.go("/"); check((await p.text()).includes("מה הרמה שלכם באנגלית?"), "home links to the level check"); await p.close();

  log("== The app's own sets, after the card moved");
  p = await phone(); const e = await signup(p, "set", 25);
  await p.go("/bagrut/E/1"); check(trial(e) === "null", "reading a set does not start the trial", trial(e));
  await p.click(`[...document.querySelectorAll('[id^="q-"] button')].find(b=>b.innerText.includes("תשובה לדוגמה"))`);
  await sleep(2500); check(trial(e) === "72", "opening a model answer does", trial(e));
  await p.click(`[...document.querySelectorAll('[id^="q-"] button')].find(b=>b.innerText.trim()==="צדקתי")`);
  await p.ev(`[...new Set([...document.querySelectorAll('[id^="q-"] button[dir]')].map(b=>b.closest('[id^="q-"]').id))].forEach(id=>document.getElementById(id).querySelector("button[dir]").click())`);
  await sleep(2500);
  check(sql(`select count(*) from bagrut_unit_progress where profile_id='${idOf(e)}' and module_code='E' and mc_total=5`) === "1", "the score is saved");
  await p.go("/bagrut/E/1"); check((await p.text()).includes("המשכתם מאיפה שעצרתם"), "the draft comes back");
  await p.go("/english-bagrut/e"); check(await p.ev(`!!document.querySelector('a[href="/bagrut/E"]')`), "signed in, the open set leads to the app");
  await p.close();
} catch (err) { failed++; log("STOPPED: " + (err.stack ?? err)); }
log(`page errors: ${errors.length ? [...new Set(errors)].join(" | ") : "none"}`);
log(failed ? `${failed} FAILED` : "ALL PASSED");
chrome.kill(); process.exit(0);
