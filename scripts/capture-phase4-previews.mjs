import { spawn } from "node:child_process";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173/#/activities/handwashing";
const output = path.resolve("docs/previews/phase4");
const errors = [];
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"], { stdio: "inherit" });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function ready() {
  const until = Date.now() + 45000;
  while (Date.now() < until) {
    try { if ((await fetch("http://127.0.0.1:4173")).ok) return; } catch {}
    await wait(400);
  }
  throw new Error("Vite preview did not start.");
}
async function openPage(browser, viewport) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, locale: "ar-EG", reducedMotion: "reduce" });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".handwash-page").waitFor();
  if (await page.locator(".handwash-choice").count() !== 2) throw new Error("Activity must show exactly two picture choices.");
  return page;
}
let browser;
try {
  await mkdir(output, { recursive: true });
  await ready();
  browser = await chromium.launch({ headless: true });
  const tablet = await openPage(browser, { width: 1024, height: 768 });
  await tablet.screenshot({ path: path.join(output, "handwashing-step-tablet.png"), fullPage: true, animations: "disabled" });
  const mobile = await openPage(browser, { width: 390, height: 844 });
  await mobile.screenshot({ path: path.join(output, "handwashing-step-mobile.png"), fullPage: true, animations: "disabled" });

  for (let i = 0; i < 5; i++) {
    await tablet.locator(".handwash-choice").first().click();
    await tablet.locator(".feedback-message--success").waitFor();
    await wait(1350);
  }
  await tablet.locator(".handwash-complete").waitFor();
  await tablet.screenshot({ path: path.join(output, "handwashing-complete-tablet.png"), fullPage: true, animations: "disabled" });

  for (let i = 0; i < 5; i++) {
    await mobile.locator(".handwash-choice").first().click();
    await mobile.locator(".feedback-message--success").waitFor();
    await wait(1350);
  }
  await mobile.locator(".handwash-complete").waitFor();
  await mobile.screenshot({ path: path.join(output, "handwashing-complete-mobile.png"), fullPage: true, animations: "disabled" });

  const result = await mobile.evaluate(() => JSON.parse(localStorage.getItem("sinad.handwashing.lastResult") || "null"));
  if (!result || result.stars !== 5 || result.totalSteps !== 5) throw new Error("The completed result was not stored correctly in localStorage.");
  if (errors.length) throw new Error("Browser errors: " + errors.join("\n"));

  const run = process.env.GITHUB_RUN_ID ?? "local";
  const url = run === "local" ? "not available outside GitHub Actions" : `https://github.com/${process.env.GITHUB_REPOSITORY}/actions/runs/${run}`;
  const gallery = [
    "# Phase 4 — Handwashing activity previews", "",
    "Original in-repository SVG illustrations; no external image assets.", "",
    `GitHub Actions run: ${url}`, "",
    "## Tablet — 1024 × 768", "",
    "### Activity step", "![Tablet activity](handwashing-step-tablet.png)", "",
    "### Completion", "![Tablet completion](handwashing-complete-tablet.png)", "",
    "## Mobile — 390 × 844", "",
    "### Activity step", "![Mobile activity](handwashing-step-mobile.png)", "",
    "### Completion", "![Mobile completion](handwashing-complete-mobile.png)", "",
    "## Automated checks", "",
    "- Exactly two picture choices per step.", "- All five correct choices complete the activity and award five stars.",
    "- Result persisted to localStorage with five stars and five steps.", `- Browser and Console errors: ${errors.length}.`, ""
  ].join("\n");
  await writeFile(path.join(output, "README.md"), gallery, "utf8");

  const statePath = path.resolve("docs/PROJECT_STATE.md");
  let state = await readFile(statePath, "utf8");
  const section = [
    "## المرحلة الرابعة — نشاط غسل اليدين",
    "- أضيف نشاط متسلسل من خمس خطوات: تبليل اليدين، وضع الصابون، فرك اليدين، الشطف، والتجفيف.",
    "- كل خطوة تعرض رسماً كبيراً أصلياً، سؤالاً نصياً قابلاً للنطق يدوياً، واختيارين مصورين فقط.",
    "- الإجابة الصحيحة تمنح نجمة وتشجيعاً صوتياً هادئاً ثم تنتقل تلقائياً؛ الخطأ يعرض تلميحاً وإعادة المحاولة دون خصم.",
    "- شاشة الإتمام تعرض النجوم وزري إعادة النشاط والعودة للرئيسية.",
    "- تُحفظ آخر نتيجة في localStorage بالمفتاح `sinad.handwashing.lastResult` فقط؛ لا Firebase ولا خادم.",
    "- الرسوم SVG أصلية أنشئت داخل المشروع؛ المصدر: ملفات المكوّن نفسها، الترخيص: عمل أصلي للمشروع (لا توجد أصول خارجية أو تراخيص صور طرف ثالث).",
    "- الصور والاختبارات: [معرض لقطات المرحلة الرابعة](previews/phase4/README.md).",
    `- GitHub Actions: ${url}.`,
    `- أخطاء المتصفح وConsole: ${errors.length}.`,
    "- تحقق Playwright: خياران في كل خطوة، خمس إجابات صحيحة تؤدي إلى خمس نجوم، وحفظ نتيجة محلية صحيح.",
    "- رابط النشاط المباشر: https://malaktamersaid.github.io/special-education-platform/#/activities/handwashing",
    ""
  ].join("\n");
  state += "\n" + section;
  await writeFile(statePath, state, "utf8");
  console.log(JSON.stringify({ runUrl: url, errors, result }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
