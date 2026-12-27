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


const sql = (q) => execFileSync("psql", ["postgresql://postgres:postgres@127.0.0.1:54322/postgres", "-v", "ON_ERROR_STOP=1", "-c", q]);
const old = async (name, opts) => { const u = await user(name, opts); sql(`update auth.users set created_at = '2026-12-16T20:00:00Z' where id = '${u.id}'`); return u; };
const bar = (page) => page.getByRole("region", { name: "עדכון במדיניות הפרטיות" });
const seen = async (page) => bar(page).waitFor({ timeout: 6000 }).then(() => true, () => false);
const gone = async (page) => { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(2000); return (await bar(page).count()) === 0; };
const place = (page) => page.evaluate(() => { const n = document.querySelector('[aria-label="עדכון במדיניות הפרטיות"]').getBoundingClientRect(), h = document.querySelector("header").getBoundingClientRect(), m = document.querySelector("main").getBoundingClientRect(); return { clear: n.top >= h.bottom - 1 && n.bottom <= m.top + 1, height: Math.round(n.height), top: n.top, headerBottom: h.bottom, mainTop: m.top }; });
const reach = (page) => page.evaluate(() => [...document.querySelectorAll('[aria-label="עדכון במדיניות הפרטיות"] a, [aria-label="עדכון במדיניות הפרטיות"] button')].every((e) => { const r = e.getClientRects()[0], t = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return e.contains(t); }));

await part("notice on phone and computer", async () => {
  const a = await old("veteran");
  for (const [name, go, opts] of [["phone", wk, {}], ["small", wk, { viewport: { width: 320, height: 568 } }], ["computer", cr, { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 }, isMobile: false, hasTouch: false }]]) {
    const page = (globalThis.cur = await open(go, opts)); await quiet(page); await login(page, a.email);
    await page.goto(`${B}/dashboard`); ok(`${name}: someone from before the change sees it`, await seen(page)); await page.waitForTimeout(1500); await shot(page, `notice-${name}`);
    const p = await place(page); ok(`${name}: covers nothing`, p.clear, JSON.stringify(p)); out(`  height ${p.height}`); ok(`${name}: link and button can be pressed`, await reach(page)); const w = await wide(page); ok(`${name}: fits`, !w, w);
    await page.goto(`${B}/grammar`); ok(`${name}: still there on another page until closed`, await seen(page));
    await page.goto(`${B}/placement`); ok(`${name}: not on the level test`, await gone(page));
    await page.goto(`${B}/dashboard`); await seen(page); await bar(page).getByRole("link").click(); await page.waitForURL(/privacy/); ok(`${name}: link opens the policy with the new text`, (await text(page)).includes("דרום קוריאה") && (await text(page)).includes("27.12.2026"));
    await page.goto(`${B}/dashboard`); await seen(page); await bar(page).getByRole("button", { name: "סגירה" }).click(); ok(`${name}: closes`, (await bar(page).count()) === 0);
    await page.reload(); ok(`${name}: stays closed after a reload`, await gone(page)); await page.goto(`${B}/course`); ok(`${name}: and on other pages`, await gone(page));
  }
});
await part("who sees the notice", async () => {
  const n = await user("newcomer"); let page = (globalThis.cur = await open()); await quiet(page); await login(page, n.email); await page.goto(`${B}/dashboard`); ok("a new sign-up doesn't see it", await gone(page));
  const e = await old("endedold"); await db(`subscriptions?profile_id=eq.${e.id}`, { method: "PATCH", body: JSON.stringify({ trial_ends_at: new Date(Date.now() - 864e5).toISOString() }) });
  page = cur = await open(); await quiet(page); await login(page, e.email); ok("someone whose trial is over sees it on the payment screen", page.url().includes("/upgrade") && (await seen(page)), page.url()); await page.waitForTimeout(800); await shot(page, "notice-upgrade");
  const m = await old("minorold", { age: 14 }); page = cur = await open(); await quiet(page); await login(page, m.email); ok("a minor waiting for a parent sees it", page.url().includes("/parental-consent") && (await seen(page)), page.url()); await page.waitForTimeout(800); await shot(page, "notice-minor");
  page = cur = await open(); await quiet(page); await page.goto(B); ok("a visitor doesn't", await gone(page));
});
await part("notice and the rating window", async () => {
  const a = await old("reviewer"); await db("user_xp", { method: "POST", headers: { prefer: "resolution=merge-duplicates,return=representation" }, body: JSON.stringify({ profile_id: a.id, total_xp: 50, current_level: 1 }) });
  const page = (globalThis.cur = await open()); await quiet(page); await login(page, a.email); await page.goto(`${B}/dashboard`); ok("the notice is there", await seen(page));
  await page.locator("dialog[open]").waitFor({ timeout: 40000 }); await page.waitForTimeout(500); await shot(page, "notice-rating");
  ok("the rating window opens over it, nothing lies on the window", await page.evaluate(() => { const d = document.querySelector("dialog[open]"), r = d.getBoundingClientRect(); return [[0.5, 0.1], [0.5, 0.5], [0.5, 0.9]].every(([x, y]) => d.contains(document.elementFromPoint(r.x + r.width * x, r.y + r.height * y))); }));
  await page.locator("dialog[open]").getByRole("button", { name: "לא עכשיו" }).click(); ok("after it the notice still closes", await bar(page).getByRole("button", { name: "סגירה" }).click().then(async () => (await bar(page).count()) === 0));
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light"));
  const b = await old("second"); await page.context().clearCookies(); await page.goto(`${B}/login`); await login(page, b.email); await page.goto(`${B}/dashboard`); ok("the next person on the same device sees it", await seen(page));
  await page.evaluate(() => document.documentElement.setAttribute("data-theme", "light")); await page.waitForTimeout(400); await shot(page, "notice-light");
});
out(`\n${bad ? bad + " FAILED" : "ALL OK"}`); await wk.close(); await cr.close();
