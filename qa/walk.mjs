import { webkit, chromium, devices } from "playwright";
import fs from "node:fs";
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
const shot = (page, n) => page.screenshot({ path: `out/${n}.png` }).catch(() => {});
const wide = (page) => page.evaluate(() => { const w = document.documentElement.clientWidth; return document.documentElement.scrollWidth > w + 1 ? [...document.querySelectorAll("body *")].filter((e) => { const r = e.getBoundingClientRect(); return r.width && (r.left < -2 || r.right > w + 2); }).slice(0, 3).map((e) => e.tagName + "." + String(e.className).slice(0, 60)).join(" | ") || "yes" : ""; });
async function login(page, email) { await page.goto(`${B}/login`); await page.waitForLoadState("networkidle").catch(() => {}); await page.fill("#login-email", email); await page.fill("#login-password", "secret12"); await page.getByRole("button", { name: "התחברות", exact: true }).click(); await page.waitForURL((u) => !u.pathname.startsWith("/login")); await page.waitForLoadState("networkidle").catch(() => {}); }
const text = (page) => page.evaluate(() => document.querySelector("main").innerText);
async function part(name, fn) { out(`\n## ${name}`); const t0 = Date.now(); try { await Promise.race([fn(), new Promise((_, no) => setTimeout(() => no(new Error('part took over 170 s')), 170000).unref())]); out(`  (${Math.round((Date.now() - t0) / 1000)} s)`); } catch (e) { bad++; out(`FAIL ${name} stopped: ${String(e.message).slice(0, 400)}`); if (globalThis.cur) { await shot(cur, `fail-${name.replace(/\W+/g, "-")}`); out("  at " + cur.url() + "\n  " + (await text(cur).catch(() => "")).replace(/\n+/g, " / ").slice(0, 700)); } } }
const only = process.env.ONLY;

await part("public pages", async () => {
  const xml = await (await fetch(`${B}/sitemap.xml`)).text();
  const urls = [...xml.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const seen = new Set([...urls, "/", "/login", "/signup", "/reset-password", "/pricing", "/try", "/support", "/terms", "/privacy", "/refunds", "/accessibility"]);
  const links = new Set(); let slow = [];
  for (const p of seen) {
    const t = Date.now(), r = await fetch(B + p, { redirect: "manual" }), h = await r.text(); const ms = Date.now() - t;
    if (r.status >= 400) ok(`page ${p}`, false, String(r.status)); if (ms > 800) slow.push(`${p} ${ms}ms`);
    for (const m of h.matchAll(/href="(\/[^"#?]*)/g)) if (!m[1].startsWith("/_next")) links.add(m[1]);
  }
  let broken = [];
  for (const p of links) { if (seen.has(p)) continue; const r = await fetch(B + p, { redirect: "manual" }); if (r.status >= 400) broken.push(`${p} ${r.status}`); }
  ok(`${seen.size} public pages and ${links.size} linked addresses all open`, broken.length === 0, broken.join(", ")); out("  slow to answer: " + (slow.join(", ") || "none"));
  const page = (globalThis.cur = await open()); await quiet(page);
  for (const p of ["/", "/try", "/signup", "/login", "/pricing", "/english-bagrut", "/english-bagrut/a", "/english-bagrut/b", "/english-grammar", "/english-vocabulary", "/english-level-test", "/support", "/terms", "/privacy", "/refunds", "/accessibility", "/english-idioms", "/english-reading", "/english-writing", urls.find((u) => u.startsWith("/english-grammar/")), urls.find((u) => u.startsWith("/english-vocabulary/")), urls.find((u) => u.startsWith("/english-reading/"))].filter(Boolean)) {
    await page.goto(B + p); await page.waitForTimeout(500); const w = await wide(page); if (w) ok(`${p} fits a phone`, false, w);
    const small = await page.evaluate(() => [...document.querySelectorAll("input:not([type=checkbox]):not([type=radio]),textarea,select")].filter((e) => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.id || e.name || e.tagName).join(",")); if (small) ok(`${p} fields don't zoom`, false, small);
    if (["/", "/try", "/pricing", "/english-bagrut"].includes(p)) await shot(page, "pub" + p.replace(/\W/g, "-"));
  }
  ok("public pages checked on an iPhone screen", true);
});

await part("signup", async () => {
  let page = (globalThis.cur = await open(wk, { viewport: { width: 390, height: 664 } }));
  await page.goto(`${B}/signup`); await shot(page, "signup-first");
  const over = await page.evaluate(() => { const g = [...document.querySelectorAll("button")].find((b) => b.innerText.includes("Google")); const r = g.getBoundingClientRect(); const e = document.elementFromPoint(r.x + r.width / 2, r.y + r.height / 2); return g.contains(e) || r.top > innerHeight; });
  ok("nothing lies on the Google button", over);
  await page.getByRole("button", { name: /Google/ }).click(); await page.waitForTimeout(400); await shot(page, "signup-terms");
  const seen = await page.evaluate(() => { const e = document.getElementById("terms-consent-error"); if (!e) return false; const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; });
  ok("pressing Google without the box says why, on the screen", seen);
  await page.fill("#signup-name", "דנה"); await page.fill("#signup-age", "30"); await page.fill("#signup-email", "new1@example.test"); await page.fill("#signup-password", "secret12");
  await page.getByRole("button", { name: "יצירת חשבון" }).click(); await page.waitForTimeout(400);
  ok("same from the email button", await page.evaluate(() => { const r = document.getElementById("terms-consent-error").getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }));
  await page.locator("#terms-consent").check(); ok("ticking clears the message", (await page.locator("#terms-consent-error").count()) === 0);
  await page.getByRole("button", { name: "יצירת חשבון" }).click(); await page.getByText("בדקו את המייל שלכם").waitFor(); await shot(page, "signup-mail");
  ok("mail screen has the already-registered line", (await text(page)).includes("כבר נרשמתם פעם"));
  await page.goto(`${B}/login`); await page.fill("#login-email", "new1@example.test"); await page.fill("#login-password", "secret12"); await page.getByRole("button", { name: "התחברות", exact: true }).click();
  await page.getByText("החשבון עוד לא אושר").waitFor(); await page.getByRole("button", { name: "שלחו לי קישור אישור חדש" }).click(); await page.getByText("שלחנו. זה יכול").waitFor(); await shot(page, "login-unconfirmed"); ok("unconfirmed account gets a new mail from the login page", true);
  await page.fill("#login-password", "wrongone"); await page.getByRole("button", { name: "התחברות", exact: true }).click(); await page.getByText("אימייל או סיסמה שגויים").waitFor(); ok("a wrong password is still called wrong", true);
  await page.goto(`${B}/login?reason=expired`); ok("expired link explained", await page.getByText("הקישור מהמייל פג").waitFor({ timeout: 6000 }).then(() => true, () => false)); await shot(page, "login-expired");
  await page.goto(`${B}/auth/callback?error=access_denied`); ok("cancelled Google explained", await page.getByText("לא הצלחנו להתחבר דרך Google").waitFor({ timeout: 6000 }).then(() => true, () => false), page.url() + " " + (await text(page)).replace(/\n+/g, " / ").slice(0, 300));
  page = cur = await open(wk, { userAgent: phone.userAgent + " Instagram 312.0.0.0 (iPhone15,2; iOS 18_7; he_IL)" }); await page.goto(`${B}/signup`); await page.waitForTimeout(800); await shot(page, "signup-instagram");
  ok("inside Instagram: no Google button, a line instead", (await page.getByRole("button", { name: /Google/ }).count()) === 0 && (await text(page)).includes("Google לא מאפשרת"));
});

let adult;
await part("slow connection", async () => {
  // The page's code arrives three seconds after the page itself.
  const slow = async (page) => page.route("**/_next/static/chunks/**/*.js*", async (r) => { await new Promise((d) => setTimeout(d, 3000)); await r.continue().catch(() => {}); });
  for (const go of [wk, cr]) {
    let page = (globalThis.cur = await open(go)); await quiet(page); await slow(page);
    await page.goto(`${B}/login`, { waitUntil: "commit" }); await page.locator("#login-email").fill("early@example.com"); await page.waitForTimeout(6000); await page.fill("#login-password", "x1"); ok("login keeps an address typed early", (await page.inputValue("#login-email")) === "early@example.com", await page.inputValue("#login-email"));
    await page.goto(`${B}/signup`, { waitUntil: "commit" }); await page.locator("#signup-email").fill("early@example.com"); await page.locator("#terms-consent").check({ force: true }); await page.waitForTimeout(6000); await page.fill("#signup-password", "abcdef12"); ok("sign-up keeps the address and the tick", (await page.inputValue("#signup-email")) === "early@example.com" && (await page.locator("#terms-consent").isChecked()));
    await page.goto(`${B}/try`, { waitUntil: "commit" }); await page.locator("input.fm-input").fill("Yesterday I go to the beach"); await page.waitForTimeout(6000); ok("the trial lesson can send a sentence typed early", await page.getByRole("button", { name: "לשלוח למורה" }).isEnabled());
  }
});

await part("first day of an adult", async () => {
  adult = await user("adult", { profile: false });
  const page = (globalThis.cur = await open()); await quiet(page);
  let cut = 0; await page.route("**/rest/v1/profiles*", async (r) => { if (r.request().method() === "POST" && cut++ === 0) { await r.fetch(); return r.abort(); } return r.continue(); });
  await login(page, adult.email); await page.waitForURL(/profile\/setup/); await shot(page, "setup");
  await page.getByRole("button", { name: "המשך ללוח הבקרה" }).click(); await page.getByRole("alert").filter({ hasText: "נסו שוב" }).waitFor(); await page.getByRole("button", { name: "המשך ללוח הבקרה" }).click();
  await page.waitForURL(/dashboard/); await page.waitForTimeout(2500); await shot(page, "dashboard-new");
  const sub = await db(`subscriptions?profile_id=eq.${adult.id}&select=status,trial_ends_at`); ok("a dropped connection at setup still opens the trial", sub?.length === 1, JSON.stringify(sub));
  out("  trial row: " + JSON.stringify(sub)); ok("dashboard fits", !(await wide(page)), await wide(page));
  const t = await text(page); out("  dashboard: " + t.replace(/\n+/g, " / ").slice(0, 600));
  await page.waitForTimeout(20000); ok("no rating window before the first practice", (await page.locator("dialog[open]").count()) === 0); await page.getByRole("link", { name: /בסיסי/ }).first().click(); await page.waitForURL((u) => !/dashboard/.test(u.pathname)); await page.waitForTimeout(1500); await shot(page, "first-unit-step"); out("  first practice opens " + page.url());
  out("  " + (await text(page)).replace(/\n+/g, " / ").slice(0, 400));
});

await part("practice", async () => {
  const page = cur; const gram = await db("grammar_topics?select=id,slug,exercises(id,type)&status=eq.published&cefr_level=eq.A2&limit=6");
  const g = gram.find((x) => x.exercises.some((e) => e.type === "fill_blank")) ?? gram[0];
  await page.goto(`${B}/grammar/${g.slug}`); await page.waitForTimeout(800); await shot(page, "grammar");
  await page.locator('a[href^="/practice/"]').first().click(); await page.waitForURL(/practice/);
  let n = 0, shotFill = false;
  for (; n < 40; n++) {
    await page.waitForTimeout(500); if ((await page.locator("#practice-done").count()) > 0) break;
    if (!shotFill && (await page.locator("main input[type=text]").count())) { shotFill = true; await shot(page, "typed-question"); }
    const skip = page.getByRole("button", { name: "לא יודעים? דלגו" });
    if (await skip.count()) { await skip.first().click(); await page.waitForTimeout(400); }
    const next = page.locator("main").getByRole("link", { name: /השאלה הבאה|הבא|לסיכום|סיום/ }).or(page.locator("main").getByRole("button", { name: /השאלה הבאה|לסיכום|סיום/ }));
    if ((await page.locator("#practice-done").count()) > 0) break;
    if (await next.count()) await next.first().click();
  }
  await page.locator("#practice-done").waitFor(); await shot(page, "practice-done"); ok(`a whole set can be finished by skipping (${n} screens)`, n < 40);
  ok("no false promise about the number of mistakes", !(await text(page)).includes("הטעויות מהיום"));
  await page.getByRole("button", { name: /לתרגל שוב את הטעויות/ }).click(); await page.waitForTimeout(1500); ok("going over the mistakes asks again", !(await text(page)).includes("סיימתם את החזרה"));
  // one mistake, on the last question
  const at = await db(`exercise_attempts?profile_id=eq.${adult.id}&select=id`); ok("answers were saved", at.length > 3, String(at.length));
  const sub = await db(`subscriptions?profile_id=eq.${adult.id}&select=status,trial_ends_at`); ok("the trial clock started with the first practice", !!sub[0].trial_ends_at, JSON.stringify(sub));
  const other = await page.context().newPage(); await other.addInitScript(() => { try { sessionStorage.setItem("saylo-intro-seen", "1"); localStorage.removeItem("saylo:review-invite-shown"); sessionStorage.removeItem("saylo:review-invite-shown"); } catch {} }); await other.goto(`${B}/dashboard`);
  ok("after a practice the rating window does open", await other.locator("dialog[open]").waitFor({ timeout: 30000 }).then(() => true, () => false)); await other.close(); await quiet(page);
  await page.route("**/rest/v1/subscriptions*", (r) => r.abort()); await page.reload(); await page.waitForTimeout(12000); ok("no connection isn't 'your trial is over'", !(await text(page)).includes("תקופת הניסיון הסתיימה")); await page.unroute("**/rest/v1/subscriptions*");
  for (const p of ["/dashboard", "/course", "/learn", "/learn/today", "/vocabulary", "/grammar", "/reading", "/listening", "/writing", "/idioms", "/games", "/review", "/mistakes", "/progress", "/patterns", "/profile", "/profile/review", "/bagrut", "/bagrut/B", "/bagrut/B/1", "/bagrut/oral", "/bagrut/exam-guide", "/bagrut/skills", "/speaking", "/speaking/voice", "/speaking-test", "/placement", "/upgrade"]) {
    const t0 = Date.now(); await page.goto(B + p); await page.waitForLoadState("networkidle").catch(() => {}); const ms = Date.now() - t0; const w = await wide(page), tx = await text(page);
    if (w) ok(`${p} fits a phone`, false, w); if (/^\s*טוען/.test(tx) || tx.trim().length < 40) ok(`${p} loads`, false, tx.slice(0, 80)); if (ms > 4000) out(`  slow ${p} ${ms}ms`);
    const small = await page.evaluate(() => [...document.querySelectorAll("input:not([type=checkbox]):not([type=radio]),textarea,select")].filter((e) => e.offsetParent && parseFloat(getComputedStyle(e).fontSize) < 16).map((e) => e.id || e.name || e.tagName).join(",")); if (small) ok(`${p} fields don't zoom`, false, small);
    await shot(page, "app" + p.replace(/\W/g, "-"));
  }
  ok("all app pages opened", true); await page.goto(`${B}/dashboard`); await page.waitForTimeout(2500); await shot(page, "dashboard-after");
});

await part("idioms", async () => {
  const page = cur; await page.goto(`${B}/idioms/practice`); const opts = page.locator("main button.w-full");
  for (let i = 0; i < 30 && !(await page.getByText("סיימתם את אתגר הניבים").count()); i++) { await page.waitForTimeout(700); if (await page.locator("main button.w-full:not([disabled])").count()) await page.locator("main button.w-full:not([disabled])").first().click().catch(() => {}); const nx = page.getByRole("button", { name: /לביטוי הבא|לסיום/ }); await page.waitForTimeout(300); if (await nx.count()) { if (i === 0) await shot(page, "idiom-wrong"); await nx.click(); } else await page.waitForTimeout(1300); }
  await page.getByText("סיימתם את אתגר הניבים").waitFor(); await page.getByRole("button", { name: "עוד סיבוב" }).click(); await page.getByText("שאלה 1 מתוך").waitFor(); ok("another round starts one", true);
});

await part("reading exam", async () => {
  const page = cur; const r = await db("reading_open_questions?select=reading_text_id&limit=1"); await page.evaluate(() => sessionStorage.clear()); await page.goto(`${B}/reading/${r[0].reading_text_id}`);
  await page.getByRole("button", { name: /תרגול ללא לחץ/ }).click(); let skipped = 0;
  for (let i = 0; i < 40 && !(await page.getByText("המבחן הושלם").count()); i++) { await page.waitForTimeout(400); const s = page.getByRole("button", { name: /לדלג/ }).or(page.getByRole("button", { name: "לא יודעים? דלגו" })); if (await s.count()) { if (/לדלג/.test(await s.first().innerText())) { if (!skipped++) await shot(page, "reading-open"); } await s.first().click(); await page.waitForTimeout(300); } const n = page.getByRole("button", { name: /השאלה הבאה|סיום המבחן/ }); if (await n.count()) await n.first().click(); }
  await page.getByText("המבחן הושלם").waitFor(); await shot(page, "reading-end"); ok(`the reading exam ends without the AI (${skipped} open questions skipped)`, skipped > 0 && !(await text(page)).includes("הזמן נגמר"));
});

await part("teacher", async () => {
  const page = cur; const consent = page.getByRole("button", { name: "מאשרים שיתוף והמשך" });
  await page.goto(`${B}/speaking`); await page.waitForTimeout(1500); await shot(page, "speaking"); if (await consent.count()) { await consent.click(); await page.waitForTimeout(1500); }
  const look = async () => { await page.goto(`${B}/speaking`); await page.waitForTimeout(1500); };
  const start = async () => { const c = (await db("conversation_scenarios?select=slug,title_he&status=eq.published&limit=1"))[0]; const [r] = await db("conversations", { method: "POST", body: JSON.stringify({ profile_id: adult.id, scenario_id: null }) }); await page.goto(`${B}/speaking/chat/${r.id}`); await page.getByText("What did you like most").or(page.getByLabel(/הקלידו הודעה/)).first().waitFor(); await page.waitForTimeout(1500); return r.id; };
  await look(); ok("two trial conversations offered", (await text(page)).includes("נשארו 2 שיחות"), (await text(page)).slice(0, 200));
  await start(); await start(); await look(); ok("looking at two scenarios spends none", (await text(page)).includes("נשארו 2 שיחות"), (await text(page)).slice(0, 300));
  const id = await start(); const box = page.getByLabel(/הקלידו הודעה/); const send = page.getByRole("button", { name: "שליחה" });
  await box.fill("I went to the beach yesterday"); await send.click(); await page.waitForTimeout(3000); await shot(page, "chat"); out("  chat: " + (await text(page)).replace(/\n+/g, " / ").slice(0, 300));
  const count = async () => (await db(`conversation_messages?conversation_id=eq.${id}&role=eq.user&select=id`)).length; ok("message stored", (await count()) === 1);
  await mode("fail"); await box.fill("It was very nice"); await send.click(); await page.getByText("ההודעה לא נשלחה").waitFor(); await page.waitForTimeout(500); ok("an AI failure gives the text back", (await box.inputValue()) === "It was very nice"); ok("and isn't counted", (await count()) === 1, String(await count()));
  await mode("garbage"); await page.getByRole("button", { name: "סיימו שיחה" }).click(); await page.getByText("לא הצלחנו להכין את הסיכום").waitFor(); ok("a failed summary says so and keeps the conversation", (await db(`conversations?id=eq.${id}&select=status`))[0].status === "active");
  await mode("ok"); await page.getByRole("button", { name: "סיימו שיחה" }).click(); await page.getByText("סיכום השיחה").waitFor(); await shot(page, "chat-summary"); ok("then the summary comes", true);
  await look(); ok("one conversation left", (await text(page)).includes("נשארה שיחה אחת"));
  // use up the second, then a tap brings the reason into view
  const id2 = await start(); await box.fill("Hello there"); await send.click(); await page.waitForTimeout(2500); for (let i = 0; i < 11; i++) await db("conversation_messages", { method: "POST", body: JSON.stringify({ conversation_id: id2, role: i % 1 ? "assistant" : "user", content: "x" + i }) });
  await page.reload(); await page.getByText("ההודעות בשיחת הניסיון הזו נגמרו").waitFor(); await shot(page, "chat-out"); ok("twelve messages end the trial conversation with the offer", true);
  await db(`conversations?profile_id=eq.${adult.id}`, { method: "PATCH", body: JSON.stringify({ created_at: new Date(Date.now() - 2 * 864e5).toISOString() }) });
  await look(); const btn = page.locator("main button").last(); await btn.scrollIntoViewIfNeeded(); await btn.click(); await page.waitForTimeout(800); ok("a tap with none left shows why", await page.evaluate(() => { const r = document.getElementById("teacher-notice").getBoundingClientRect(); return r.top < innerHeight && r.bottom > 0; })); await shot(page, "speaking-out");
});

await part("bagrut", async () => {
  const page = cur; await page.goto(`${B}/bagrut/B/1`); await page.waitForTimeout(1000); await shot(page, "bagrut-set");
  const groups = page.locator('div[role=group][aria-labelledby$="-label"]'); const n = await groups.count(); let mc = 0;
  for (let i = 0; i < n; i++) { const o = groups.nth(i).locator("button[dir]"); if (await o.count()) { await o.first().click(); mc++; } }
  const ta = page.locator("main textarea").last(); await ta.fill("My best friend is Noa. We met in school and we like the same music."); await page.waitForTimeout(500); await page.reload(); await page.waitForTimeout(1500);
  ok(`the writing survives a reload after all ${mc} choice questions`, (await page.locator("main textarea").last().inputValue()).startsWith("My best friend")); await page.locator("main textarea").last().scrollIntoViewIfNeeded(); await shot(page, "bagrut-essay");
  await page.waitForTimeout(500); const pr = await db(`bagrut_unit_progress?profile_id=eq.${adult.id}&select=attempts,best_percent`); ok("one attempt recorded, not two", pr.length === 1 && pr[0].attempts === 1, JSON.stringify(pr));
  await page.goto(`${B}/bagrut/A/3`); await page.waitForTimeout(800); ok("A/3 opens", (await text(page)).length > 200);
});

await part("level test", async () => {
  const u = await user("tester"); const page = (globalThis.cur = await open()); await quiet(page); await login(page, u.email); await page.goto(`${B}/placement`); await page.getByRole("button", { name: "להתחיל", exact: true }).click(); let i = 0;
  for (; i < 90; i++) { await page.waitForTimeout(250); const b = page.locator("main button:not([disabled])").filter({ hasText: /דלגו|לדלג|המשך|הבא|סיום|לסיים|לתוצא|הבנתי/ }); if (await b.count()) { if (i === 3) await shot(page, "placement-question"); await b.first().click().catch(() => {}); } else if (await page.locator("main button:not([disabled])").count()) await page.locator("main button:not([disabled])").first().click().catch(() => {}); const d = await db(`placement_tests?profile_id=eq.${u.id}&status=eq.completed&select=id`); if (d.length) break; }
  await page.waitForTimeout(3000); await shot(page, "placement-result"); ok(`the level test can be finished (${i} taps)`, i < 90); await page.goto(`${B}/dashboard`); await page.waitForTimeout(2500); await shot(page, "dashboard-placed"); out("  " + (await text(page)).replace(/\n+/g, " / ").slice(0, 400));
});

await part("after the trial", async () => {
  const u = await user("ended"); await db(`subscriptions?profile_id=eq.${u.id}`, { method: "PATCH", body: JSON.stringify({ trial_ends_at: new Date(Date.now() - 864e5).toISOString() }) });
  const page = (globalThis.cur = await open()); await quiet(page); await login(page, u.email); ok("goes to the payment screen", page.url().includes("/upgrade"), page.url()); await page.waitForTimeout(800); await shot(page, "upgrade");
  await page.getByRole("button", { name: "לבדוק שוב" }).click(); await page.getByText("המנוי עוד לא נקלט").waitFor(); ok("'check again' answers", true);
  await page.goto(`${B}/pricing?checkout=canceled`); await page.getByText("התשלום לא הושלם").waitFor(); await shot(page, "pricing-canceled"); ok("a stopped payment is explained", true);
  await page.goto(`${B}/profile`); await page.waitForTimeout(1200); await shot(page, "profile-ended");
});

await part("a minor", async () => {
  const u = await user("minor", { age: 14 }); const page = (globalThis.cur = await open()); await quiet(page); await login(page, u.email);
  for (const p of ["/dashboard", "/practice", "/course", "/placement", "/speaking", "/bagrut", "/upgrade", "/games", "/review"]) { await page.goto(B + p); if (!page.url().includes("/parental-consent")) ok(`minor is stopped at ${p}`, false, page.url()); }
  ok("a minor without consent reaches only the consent screen", page.url().includes("/parental-consent")); await page.getByText("אישור הורה").first().waitFor(); await shot(page, "minor");
});

await part("computer", async () => {
  const page = (globalThis.cur = await open(cr, { ...devices["Desktop Chrome"], viewport: { width: 1366, height: 768 }, isMobile: false, hasTouch: false })); await quiet(page);
  for (const p of ["/", "/try", "/signup", "/pricing", "/english-bagrut"]) { await page.goto(B + p); await page.waitForTimeout(700); const w = await wide(page); if (w) ok(`${p} fits a computer`, false, w); await shot(page, "pc" + p.replace(/\W/g, "-")); }
  await login(page, adult.email); await page.waitForTimeout(2000); await shot(page, "pc-dashboard"); for (const p of ["/speaking", "/bagrut/B/1", "/profile", "/course"]) { await page.goto(B + p); await page.waitForTimeout(1200); const w = await wide(page); if (w) ok(`${p} fits a computer`, false, w); await shot(page, "pc" + p.replace(/\W/g, "-")); }
  ok("computer pages opened", true);
});
await part("small phone", async () => {
  // The narrowest phones still in use: nothing may stick out of the screen.
  const page = (globalThis.cur = await open(wk, { viewport: { width: 320, height: 568 } })); await quiet(page);
  const out1 = (p) => p.evaluate(() => [...document.querySelectorAll("main button, main input, main a, main textarea, header button, header a")].filter((e) => { const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.closest(".overflow-x-auto, .overflow-hidden, [aria-hidden=true], .sr-only") || e.className.toString().includes("sr-only")) return false; return r.left < -1 || r.right > innerWidth + 1; }).slice(0, 4).map((e) => `${e.tagName} "${(e.innerText || e.id || "").slice(0, 30)}"`).join(" | "));
  const look = async (p) => { await page.goto(B + p); await page.waitForLoadState("networkidle").catch(() => {}); const w = (await wide(page)) || (await out1(page)); ok(`${p.slice(0, 40)} fits 320 pixels`, !w, w); };
  for (const p of ["/", "/try", "/signup", "/login", "/pricing", "/english-bagrut"]) await look(p);
  const u = await user("small"); await login(page, u.email);
  for (const p of ["/dashboard", "/course", "/bagrut", "/bagrut/B/1", "/speaking", "/profile", "/progress"]) await look(p);
  const [c] = await db("conversations", { method: "POST", body: JSON.stringify({ profile_id: u.id, status: "active" }) });
  await page.goto(`${B}/speaking/chat/${c.id}`); await page.getByRole("button", { name: "מאשרים שיתוף והמשך" }).click(); await page.getByRole("button", { name: "שליחה", exact: true }).waitFor(); await page.waitForTimeout(1500); await shot(page, "small-chat"); const w = (await wide(page)) || (await out1(page)); ok("the send button is whole on 320 pixels", !w, w);
});

out(`\n${bad ? bad + " FAILED" : "ALL OK"}`); await wk.close(); await cr.close();
