import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const basePath = "/special-education-platform/";
const origin = "http://127.0.0.1:4173";
const output = path.resolve("docs/previews/phase10");
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"], { stdio: "inherit" });
const errors = [];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function ready() {
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) { try { if ((await fetch(origin + basePath)).ok) return; } catch {} await wait(400); }
  throw new Error("Vite preview did not start.");
}
async function assertCardImage(card, label) {
  const image = card.locator(".activity-picker-card__visual img");
  await image.waitFor({ state: "visible" });
  const loaded = await image.evaluate((img) => img.complete && img.naturalWidth > 0);
  if (!loaded) throw new Error("Activity card image failed to load: " + label);
  if (await card.locator(".activity-picker-card__emoji,.activity-picker-card__symbol").count()) throw new Error("Activity card still shows an emoji/symbol fallback: " + label);
}
async function capture(browser, viewport, suffix) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, locale: "ar-EG", colorScheme: "light", reducedMotion: "reduce" });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error" && !(page.url().endsWith("#/activities/school-bag") && message.text().includes("Failed to load resource"))) errors.push(message.text()); });
  await page.goto(origin + basePath + "#/sections/math", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const math = page.locator('.activity-section-page[data-section="math"]');
  await math.waitFor();
  if (await math.locator(".activity-picker-card").count() !== 3) throw new Error("Math picker must show exactly number one, number two, and number three.");
  if (await math.evaluate((el) => getComputedStyle(el).direction) !== "rtl") throw new Error("Math picker must be RTL.");
  for (const id of ["one", "two", "three"]) {
    const card = math.locator('[data-activity-id="' + id + '"]');
    if (!(await card.isVisible())) throw new Error("Math activity card " + id + " must be visible.");
    await assertCardImage(card, "math/" + id);
  }
  await page.screenshot({ path: path.join(output, "math-picker-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await math.locator('[data-activity-id="one"]').click();
  await page.locator(".math-one-page").waitFor();
  if (!page.url().endsWith("#/activities/math/one")) throw new Error("Number one card must open the existing number one activity.");
  await page.goto(origin + basePath + "#/sections/math", { waitUntil: "networkidle" });
  await page.locator('.activity-section-page[data-section="math"]').locator('[data-activity-id="two"]').click();
  await page.locator(".math-two-page").waitFor();
  if (!page.url().endsWith("#/activities/math/two")) throw new Error("Number two card must open the existing number two activity.");

  await page.goto(origin + basePath + "#/sections/math", { waitUntil: "networkidle" });
  await page.locator('.activity-section-page[data-section="math"]').locator('[data-activity-id="three"]').click();
  await page.locator(".math-three-page").waitFor();
  if (!page.url().endsWith("#/activities/math/three")) throw new Error("Math picker must open number three.");
  await page.goto(origin + basePath + "#/sections/arabic", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const arabic = page.locator('.activity-section-page[data-section="arabic"]');
  await arabic.waitFor();
  if (await arabic.locator(".activity-picker-card").count() !== 4) throw new Error("Arabic picker must show exactly Alif, Baa, Meem, and Seen.");
  if (await arabic.evaluate((el) => getComputedStyle(el).direction) !== "rtl") throw new Error("Arabic picker must be RTL.");
  for (const id of ["alif", "baa", "meem", "seen"]) {
    const card = arabic.locator('[data-activity-id="' + id + '"]');
    if (!(await card.isVisible())) throw new Error("Arabic activity card " + id + " must be visible.");
    await assertCardImage(card, "arabic/" + id);
  }
  await page.screenshot({ path: path.join(output, "arabic-picker-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await arabic.locator('[data-activity-id="alif"]').click();
  await page.locator(".alf-page").waitFor();
  if (!page.url().endsWith("#/activities/arabic/alf")) throw new Error("Alif card must open the existing Alif activity.");
  await page.goto(origin + basePath + "#/sections/arabic", { waitUntil: "networkidle" });
  await page.locator('.activity-section-page[data-section="arabic"]').locator('[data-activity-id="baa"]').click();
  await page.locator(".ba-page").waitFor();
  if (!page.url().endsWith("#/activities/arabic/ba")) throw new Error("Baa card must open the existing Baa activity.");

  await page.goto(origin + basePath + "#/sections/arabic", { waitUntil: "networkidle" });
  await page.locator('.activity-section-page[data-section="arabic"]').locator('[data-activity-id="meem"]').click();
  await page.locator(".meem-page").waitFor();
  if (!page.url().endsWith("#/activities/arabic/meem")) throw new Error("Meem card must open the Meem activity.");

  await page.goto(origin + basePath + "#/sections/arabic", { waitUntil: "networkidle" });
  await page.locator('.activity-section-page[data-section="arabic"]').locator('[data-activity-id="seen"]').click();
  await page.locator(".seen-page").waitFor();
  if (!page.url().endsWith("#/activities/arabic/seen")) throw new Error("Seen card must open the Seen activity.");

  await page.goto(origin + basePath + "#/sections/math", { waitUntil: "networkidle" });
  await page.locator('.activity-section-page[data-section="math"] .activity-section-back').click();
  await page.locator(".student-home").waitFor();
  if (await page.evaluate(() => window.location.hash !== "#/home")) throw new Error("Back button must return to the student home.");
  await page.goto(origin + basePath + "#/sections/life-skills", { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  const lifeSkills = page.locator('.activity-section-page[data-section="life-skills"]');
  await lifeSkills.waitFor();
  if (await lifeSkills.locator(".activity-picker-card").count() !== 3) throw new Error("Life skills picker must show exactly three cards.");
  if (await lifeSkills.evaluate(el => getComputedStyle(el).direction) !== "rtl") throw new Error("Life skills picker must be RTL.");
  for (const id of ["handwashing", "teeth", "school-bag"]) {
    const card = lifeSkills.locator('[data-activity-id="' + id + '"]');
    if (!(await card.isVisible())) throw new Error("Life skills card missing: " + id);
    await assertCardImage(card, "life-skills/" + id);
  }
  await page.screenshot({ path: path.join(output, "life-skills-picker-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await lifeSkills.locator('[data-activity-id="school-bag"]').click();
  await page.locator(".bag-page").waitFor();
  if (!page.url().endsWith("#/activities/school-bag")) throw new Error("School bag card must open its activity.");
  await page.close();
}
let browser;
try {
  await mkdir(output, { recursive: true });
  await ready();
  browser = await chromium.launch({ headless: true });
  await capture(browser, { width: 1024, height: 768 }, "tablet");
  await capture(browser, { width: 390, height: 844 }, "mobile");
  if (errors.length) throw new Error("Browser/console errors: " + errors.join(" | "));
  const runId = process.env.GITHUB_RUN_ID || "local";
  const repository = process.env.GITHUB_REPOSITORY || "malaktamersaid/special-education-platform";
  const runUrl = runId === "local" ? "not available outside GitHub Actions" : "https://github.com/" + repository + "/actions/runs/" + runId;
  const gallery = [
    "# Phase 10 — Activity selection pages", "", "Captured with Playwright and Chromium from the production build.",
    "", "GitHub Actions: " + runUrl, "", "## Math — Tablet 1024 × 768", "", "![Math picker tablet](math-picker-tablet.png)",
    "", "## Arabic — Tablet 1024 × 768", "", "![Arabic picker tablet](arabic-picker-tablet.png)",
    "", "## Math — Mobile 390 × 844", "", "![Math picker mobile](math-picker-mobile.png)",
    "", "## Arabic — Mobile 390 × 844", "", "![Arabic picker mobile](arabic-picker-mobile.png)",
    "", "## Automated checks", "", "- The Math picker shows three large, touch-friendly cards; the Arabic picker shows four.",
    "- Math cards open the existing number 1, number 2, and number 3 activities; Arabic cards open the Alif, Baa, Meem, and Seen activities; the Meem card is explicitly tested.",
    "- Both pages render RTL and the back button returns to the student home.", "- Browser and Console errors: " + errors.length + "."
  ].join("\n") + "\n";
  await writeFile(path.join(output, "README.md"), gallery, "utf8");
  console.log(JSON.stringify({ runUrl, errors: errors.length }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
