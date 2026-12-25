import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const basePath = "/special-education-platform/";
const url = "http://127.0.0.1:4173" + basePath + "#/activities/arabic/ba";
const output = path.resolve("docs/previews/phase8");
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"], { stdio: "inherit" });
const errors = [];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function ready() {
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) { try { if ((await fetch("http://127.0.0.1:4173" + basePath)).ok) return; } catch {} await wait(400); }
  throw new Error("Vite preview did not start.");
}
async function capture(browser, viewport, suffix) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, locale: "ar-EG", colorScheme: "light", reducedMotion: "reduce" });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".ba-page").waitFor();
  if (await page.locator(".ba-choice").count() !== 2) throw new Error("Step 1 must show exactly two choices.");
  if (await page.locator(".ba-page").evaluate((el) => getComputedStyle(el).direction) !== "rtl") throw new Error("Activity must be RTL.");
  await page.screenshot({ path: path.join(output, "ba-step1-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator('[data-choice-id="alif"]').click();
  await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="baa-first"]').click();
  await page.waitForFunction(() => document.querySelector(".ba-page")?.getAttribute("data-step-index") === "1");
  if (await page.locator(".ba-choice").count() !== 2) throw new Error("Step 2 must show exactly two picture choices.");
  const imageInfo = await page.locator(".ba-choice img[data-image-path]").evaluateAll((items) => items.map((img) => ({ src: img.getAttribute("src"), complete: img.complete, width: img.naturalWidth })));
  if (imageInfo.length !== 2 || imageInfo.some((img) => !img.src?.startsWith(basePath + "assets/arabic/ba/") || !img.complete || img.width <= 0)) throw new Error("Duck and fish images must load successfully under the GitHub Pages Base Path.");
  if (await page.locator(".ba-choice-image-placeholder").evaluateAll((items) => items.some((el) => getComputedStyle(el).display !== "none"))) throw new Error("Temporary duck and fish symbols must stay hidden when the real images load.");
  const heroImage = await page.locator(".ba-step-visual__image").evaluate((img) => ({ src: img.getAttribute("src"), complete: img.complete, width: img.naturalWidth }));
  if (!heroImage.src?.startsWith(basePath + "assets/arabic/ba/duck.webp") || !heroImage.complete || heroImage.width <= 0) throw new Error("The large duck illustration must load under the GitHub Pages Base Path.");
  await page.screenshot({ path: path.join(output, "ba-step2-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator('[data-choice-id="fish"]').click();
  await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="duck"]').click();
  await page.waitForFunction(() => document.querySelector(".ba-page")?.getAttribute("data-step-index") === "2");
  if (await page.locator(".ba-choice").count() !== 2) throw new Error("Step 3 must show exactly two choices.");
  await page.screenshot({ path: path.join(output, "ba-step3-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator('[data-choice-id="alif-last"]').click();
  await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="baa-last"]').click();
  await page.locator(".ba-complete").waitFor({ timeout: 6000 });
  await page.waitForFunction(() => Boolean(localStorage.getItem("sinad.alf.ba.lastResult")));
  const result = await page.evaluate(() => JSON.parse(localStorage.getItem("sinad.alf.ba.lastResult") || "{}"));
  if (result.stars !== 3 || result.totalSteps !== 3 || result.activityId !== "arabic-ba") throw new Error("Arabic baa result must save exactly three stars under its independent key.");
  if (!(await page.locator(".star-reward").innerText()).includes("٣")) throw new Error("Completion must show three stars.");
  await page.screenshot({ path: path.join(output, "ba-complete-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.close();
}
let browser;
try {
  await mkdir(output, { recursive: true });
  await ready();
  browser = await chromium.launch({ headless: true });
  await capture(browser, { width: 1024, height: 768 }, "tablet");
  await capture(browser, { width: 390, height: 844 }, "mobile");
  const runId = process.env.GITHUB_RUN_ID || "local";
  const repository = process.env.GITHUB_REPOSITORY || "malaktamersaid/special-education-platform";
  const runUrl = runId === "local" ? "not available outside GitHub Actions" : "https://github.com/" + repository + "/actions/runs/" + runId;
  const gallery = ["# المرحلة الثامنة — نشاط حرف الباء", "", "لقطات Playwright من production build باستخدام Chromium.", "", "GitHub Actions: " + runUrl, "", "## تابلت — 1024 × 768", "", "![الخطوة الأولى — تابلت](ba-step1-tablet.png)", "", "![الخطوة الثانية — تابلت](ba-step2-tablet.png)", "", "![الخطوة الثالثة — تابلت](ba-step3-tablet.png)", "", "![الإتمام — تابلت](ba-complete-tablet.png)", "", "## موبايل — 390 × 844", "", "![الخطوة الأولى — موبايل](ba-step1-mobile.png)", "", "![الخطوة الثانية — موبايل](ba-step2-mobile.png)", "", "![الخطوة الثالثة — موبايل](ba-step3-mobile.png)", "", "![الإتمام — موبايل](ba-complete-mobile.png)", "", "## الاختبارات الآلية", "", "- خياران بالضبط في كل خطوة، واتجاه RTL.", "- الإجابة الخاطئة تعرض تلميحاً وتسمح بإعادة المحاولة دون خسارة نجوم.", "- ثلاثة اختيارات صحيحة تُكمل النشاط بثلاث نجوم.", "- حفظ مستقل في localStorage: sinad.alf.ba.lastResult.", "- صور البطة والسمكة محملة فعلياً بأبعاد طبيعية غير صفرية تحت Base Path؛ رموز الاحتياط مخفية عند نجاح التحميل.", "- صورة البطة الكبيرة في بطاقة الخطوة الثانية محملة فعلياً تحت Base Path.\n- أخطاء المتصفح وConsole: " + errors.length + ".", ""].join("\n");
  await writeFile(path.join(output, "README.md"), gallery, "utf8");
  if (errors.length) throw new Error("Browser/console errors: " + errors.join(" | "));
  console.log(JSON.stringify({ runUrl, errors: errors.length }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
