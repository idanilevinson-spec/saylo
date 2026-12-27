import { webkit, chromium, devices } from "playwright";
import fs from "node:fs";
import { execFileSync } from "node:child_process";
const B = "http://127.0.0.1:3000", S = "http://127.0.0.1:54321";
const K = process.env.SERVICE_ROLE_KEY, H = { apikey: K, authorization: `Bearer ${K}`, "content-type": "application/json" };
let bad = 0; const out = (s) => console.log(s);
const ok = (n, c, extra = "") => { if (!c) bad++; out(`${c ? "ok   " : "FAIL "}${n}${c ? "" : " " + extra}`); };
const db = async (path, init = {}) => { const r = await fetch(`${S}/rest/v1/${path}`, { ...init, headers: { ...H, prefer: "return=representation", ...(init.headers ?? {}) } }); const t = await r.text(); return t ? JSON.parse(t) : null; };
const mode = (m) => fetch(`http://127.0.0.1:4010/mode/${m}`);
async function user(name, { age = 30, profile = true, confirmed = true, consent = false } = {}) {
  const email = `${name}@example.test`;
  const r = await fetch(`${S}/auth/v1/admin/users`, { method: "POST", headers: H, body: JSON.stringify({ email, password: "secret12", email_confirm: confirmed, user_metadata: { display_name: name, age, terms_accepted_at: new Date().toISOString(), ...(consent ? { ai_consent_at: new Date().toISOString() } : {}) } }) });
  const u = await r.json(); if (!u.id) throw new Error("no user " + JSON.stringify(u));
  if (profile) {
    await db("profiles", { method: "POST", body: JSON.stringify({ id: u.id, display_name: name, age, age_band: age < 13 ? "child" : age < 18 ? "teen" : "adult" }) });
    await db("subscriptions", { method: "POST", body: JSON.stringify({ profile_id: u.id, status: "trialing", trial_ends_at: null }) });
  }
  return { id: u.id, email };
}
const wk = await webkit.launch(), cr = await chromium.launch();
const phone = { ...devices["iPhone 13"], locale: "he-IL", timezoneId: "Asia/Jerusalem" };
const noise = /favicon|_vercel|ResizeObserver|status of 401|preload/;
async function open(browser = wk, opts = {}) {
  const ctx = await browser.newContext({ ...phone, ...opts }); const page = await ctx.newPage();
  await page.addInitScript(() => { try { sessionStorage.setItem("saylo-intro-seen", "1"); } catch {} });
  page.on("pageerror", (e) => /access control checks/.test(String(e)) || out(`  !! page error ${new URL(page.url()).pathname}: ${String(e).slice(0, 200)}`));
  page.on("console", (m) => { if (m.type() === "error" && !noise.test(m.text() + m.location().url)) out(`  !! console ${new URL(page.url()).pathname}: ${m.text().slice(0, 200)} ${m.location().url.slice(0, 120)}`); });
  page.setDefaultTimeout(15000); return page;
}
const quiet = (page) => page.addInitScript(() => { try { localStorage.setItem("saylo-cookie-notice-ack", "1"); } catch {} });
const shot = async (page, n) => { const b = await page.screenshot({ type: "jpeg", quality: 45, scale: "css" }).catch(() => null); if (b) for (const l of b.toString("base64").match(/.{1,3000}/g)) out(`IMG ${n} ${l}`); };
const wide = (page) => page.evaluate(() => { const w = document.documentElement.clientWidth; return document.documentElement.scrollWidth > w + 1 ? [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < -2 || r.right > w + 2); }).slice(0, 3).map((e) => e.tagName + "." + String(e.className).slice(0, 60)).join(" | ") || "yes" : ""; });
async function login(page, email) { await page.goto(`${B}/login`); await page.waitForLoadState("networkidle").catch(() => {}); await page.fill("#login-email", email); await page.fill("#login-password", "secret12"); await page.getByRole("button", { name: "התחברות", exact: true }).click(); await page.waitForURL((u) => !u.pathname.startsWith("/login")); await page.waitForLoadState("networkidle").catch(() => {}); }
const text = (page) => page.evaluate(() => document.querySelector("main").innerText);
async function part(name, fn) { out(`\n## ${name}`); const t0 = Date.now(); try { await Promise.race([fn(), new Promise((_, no) => setTimeout(() => no(new Error('part took over 170 s')), 170000).unref())]); out(`  (${Math.round((Date.now() - t0) / 1000)} s)`); } catch (e) { bad++; out(`FAIL ${name} stopped: ${String(e.message).slice(0, 400)}`); if (globalThis.cur) { await shot(cur, `fail-${name.replace(/\W+/g, "-")}`); out("  at " + cur.url() + "\n  " + (await text(cur).catch(() => "")).replace(/\n+/g, " / ").slice(0, 700)); } } }
const only = process.env.ONLY;



const has = async (page, n, ...t) => { const x = (await text(page)).replace(/\s+/g, " "); for (const k of t) ok(`${n}: ${k}`, x.includes(k)); };
const full = async (page, n) => { const b = await page.screenshot({ type: "jpeg", quality: 40, scale: "css", fullPage: true }).catch(() => null); if (b) for (const l of b.toString("base64").match(/.{1,3000}/g)) out(`IMG ${n} ${l}`); };
const pc = { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 }, isMobile: false, hasTouch: false };
await part("public pages", async () => {
  for (const [name, go, opts] of [["phone", wk, {}], ["pc", cr, pc]]) {
    const page = (globalThis.cur = await open(go, opts)); await quiet(page);
    const at = async (p) => { await page.goto(B + p); await page.waitForTimeout(700); const w = await wide(page); ok(`${name} ${p} fits`, !w, w); };
    await at("/english-bagrut"); await has(page, "hub", "לנבחנים אקסטרניים. לתלמידי בית ספר"); ok("hub promises no identical structure", !(await text(page)).includes("באותו מבנה בדיוק")); if (name === "phone") await full(page, "hub-phone");
    await at("/english-bagrut/a"); await has(page, "A", "100 נק", "אין בשאלון הזה הבנת הנשמע", "180–200 מילים"); if (name === "phone") await full(page, "a-phone"); else await shot(page, "a-pc");
    await at("/english-bagrut/b"); await has(page, "B", "90 דקות", "לתלמידי בית ספר אין בחינה כתובה"); if (name === "phone") await shot(page, "b-phone");
    await at("/english-bagrut/d"); await has(page, "D", "80–100 מילים"); if (name === "phone") await shot(page, "d-phone");
    await at("/english-bagrut/f"); await has(page, "F", "100–120 מילים"); await at("/english-bagrut/g"); await at("/english-bagrut/e"); await at("/english-bagrut/c");
  }
});
await part("signed in", async () => {
  const u = await user("five", { consent: true }); await db(`profiles?id=eq.${u.id}`, { method: "PATCH", body: JSON.stringify({ bagrut_units: 5 }) });
  const page = (globalThis.cur = await open()); await quiet(page); await login(page, u.email);
  for (const p of ["/bagrut", "/bagrut/track/3", "/bagrut/track/4", "/bagrut/track/5", "/bagrut/exam-guide", "/bagrut/skills", "/bagrut/skills/listening", "/bagrut/skills/writing-short", "/bagrut/A", "/bagrut/B", "/bagrut/D", "/bagrut/A/1", "/bagrut/B/1", "/bagrut/D/1", "/bagrut/F/1", "/bagrut/C/1", "/bagrut/oral"]) { await page.goto(B + p); await page.waitForTimeout(900); const w = await wide(page); ok(`${p} opens and fits`, !w && (await text(page)).length > 150, w); }
  await page.goto(`${B}/bagrut/track/3`); await page.waitForTimeout(700); await full(page, "track3");
  await page.goto(`${B}/bagrut/skills`); await page.waitForTimeout(700); await full(page, "skills");
  await page.goto(`${B}/bagrut/A/1`); await page.waitForTimeout(900); await has(page, "A/1", "תרגול נוסף, לא בבחינה"); await shot(page, "a1"); await page.locator("#listening-title").scrollIntoViewIfNeeded(); await shot(page, "a1-listening");
  await page.goto(`${B}/bagrut/B/1`); await page.waitForTimeout(900); await page.locator("#writing-title").scrollIntoViewIfNeeded(); await shot(page, "b1-writing");
  await page.goto(`${B}/bagrut/C/1`); await page.waitForTimeout(900); ok("C/1 has no extra tag", !(await text(page)).includes("לא בבחינה"));
  await page.goto(`${B}/bagrut/F/1`); await page.waitForTimeout(900); await has(page, "F/1", "100–120 מילים");
  await page.goto(`${B}/bagrut/oral`); await page.waitForTimeout(1500); const r = page.getByRole("radio"); ok("a 5-point learner starts on 5", await r.nth(1).isChecked()); await page.locator("fieldset").scrollIntoViewIfNeeded(); await shot(page, "oral-intro"); await page.getByText("4 יח״ל", { exact: true }).click(); ok("4 can be chosen", await r.nth(0).isChecked());
  await page.getByRole("button", { name: "להתחיל את הסימולציה" }).click(); await page.locator("main button.lit-plate").first().click(); await page.waitForTimeout(600); await has(page, "part A", "20 שניות מקבלת 0"); await shot(page, "oral-a");
  const grade = (b) => page.evaluate(async (b) => { const r = await fetch("/api/ai/bagrut-oral-grade", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ setId: "a-food", transcript: "I like pasta because my family cooks it on Fridays.", ...b }) }); return [r.status, await r.json()]; }, b);
  for (const b of [{ seconds: 40 }, { seconds: 40, units: 5 }, { seconds: 10 }]) { const [s, j] = await grade(b); out(`  grade ${JSON.stringify(b)} -> ${s} ${JSON.stringify({ g: j.grade, u: j.units, l: j.lengthDeduction, e: j.error, sc: j.feedback?.scores })}`); }
});
out(`\n${bad ? bad + " FAILED" : "ALL OK"}`); await wk.close(); await cr.close();
