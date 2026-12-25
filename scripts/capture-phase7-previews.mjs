import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";
const basePath = "/special-education-platform/";
const url = "http://127.0.0.1:4173" + basePath + "#/activities/math/one";
const output = path.resolve("docs/previews/phase7");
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
  await page.goto(url, { waitUntil: "networkidle" }); await page.evaluate(() => document.fonts.ready);
  await page.locator(".math-one-page").waitFor();
  if (await page.locator(".math-one-choice").count() !== 2) throw new Error("Each math step must show exactly two choices.");
  if (await page.locator(".math-one-page").evaluate((el) => getComputedStyle(el).direction) !== "rtl") throw new Error("Math activity must be RTL.");
  if (!(await page.locator(".math-one-main-number").innerText()).includes("١")) throw new Error("Arabic-Indic number one must render as text.");
  await page.screenshot({ path: path.join(output, "math-one-step1-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator('[data-choice-id="two"]').click(); await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="one-first"]').click();
  await page.waitForFunction(() => document.querySelector(".math-one-page")?.getAttribute("data-step-index") === "1");
  if (await page.locator(".math-one-choice").count() !== 2) throw new Error("Apple step must show two image choices.");
  const imageStatus = await page.locator(".math-one-choice img[data-image-path]").evaluateAll((items) => items.map((img) => ({ src: img.getAttribute("src"), complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight })));
  if (imageStatus.length !== 2 || imageStatus.some((img) => !img.complete || img.naturalWidth === 0 || img.naturalHeight === 0)) throw new Error("Both uploaded apple WebP images must load in the production preview.");
  if (!imageStatus.some((img) => img.src?.startsWith(basePath + "assets/math/one/one-apple.webp"))) throw new Error("One-apple image path missing.");
  if (!imageStatus.some((img) => img.src?.startsWith(basePath + "assets/math/one/three-apples.webp"))) throw new Error("Three-apples image path missing.");
  const heroImage = await page.locator(".math-one-step-apple").evaluate((img) => ({ complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, src: img.getAttribute("src") }));
  if (!heroImage.complete || heroImage.naturalWidth === 0 || heroImage.naturalHeight === 0 || !heroImage.src?.startsWith(basePath + "assets/math/one/one-apple.webp")) throw new Error("The large single-apple image must load under the GitHub Pages Base Path.");
  await page.screenshot({ path: path.join(output, "math-one-step2-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator('[data-choice-id="three-apples"]').click(); await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="one-apple"]').click();
  await page.waitForFunction(() => document.querySelector(".math-one-page")?.getAttribute("data-step-index") === "2");
  await page.screenshot({ path: path.join(output, "math-one-step3-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator('[data-choice-id="three"]').click(); await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="one-last"]').click(); await page.locator(".math-one-complete").waitFor({ timeout: 5000 });
  await page.waitForFunction(() => Boolean(localStorage.getItem("sinad.math.one.lastResult")));
  const result = await page.evaluate(() => JSON.parse(localStorage.getItem("sinad.math.one.lastResult") || "{}"));
  if (result.stars !== 3 || result.totalSteps !== 3 || result.activityId !== "math-one") throw new Error("Math result was not saved with three stars.");
  if (!(await page.locator(".star-reward").innerText()).includes("٣")) throw new Error("Completion does not show three stars.");
  await page.screenshot({ path: path.join(output, "math-one-complete-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator(".math-one-complete").getByRole("button", { name: "العودة للرئيسية" }).click(); await page.locator(".student-home").waitFor();
  await page.locator('.student-section-card__action[aria-label="افتح قسم الرياضيات"]').click();
  await page.locator('.activity-section-page[data-section="math"]').waitFor();
  await page.locator('.activity-picker-card[data-activity-id="one"]').click();
  await page.locator(".math-one-page").waitFor();
  if (!page.url().endsWith("#/activities/math/one")) throw new Error("Math section picker did not open number one.");
  await page.close();
}
let browser;
try {
  await mkdir(output, { recursive: true }); await ready(); browser = await chromium.launch({ headless: true });
  await capture(browser, { width: 1024, height: 768 }, "tablet");
  await capture(browser, { width: 390, height: 844 }, "mobile");
  const runId = process.env.GITHUB_RUN_ID || "local";
  const repository = process.env.GITHUB_REPOSITORY || "malaktamersaid/special-education-platform";
  const runUrl = runId === "local" ? "not available outside GitHub Actions" : "https://github.com/" + repository + "/actions/runs/" + runId;
  const gallery = ["# Phase 7 — Math activity: number one", "", "Captured in GitHub Actions with Playwright and Chromium from the production build.", "", "GitHub Actions: " + runUrl, "", "## Tablet — 1024 × 768", "", "### Step 1", "![Math step 1 tablet](math-one-step1-tablet.png)", "", "### Step 2", "![Math step 2 tablet](math-one-step2-tablet.png)", "", "### Step 3", "![Math step 3 tablet](math-one-step3-tablet.png)", "", "### Completion", "![Math completion tablet](math-one-complete-tablet.png)", "", "## Mobile — 390 × 844", "", "### Step 1", "![Math step 1 mobile](math-one-step1-mobile.png)", "", "### Step 2", "![Math step 2 mobile](math-one-step2-mobile.png)", "", "### Step 3", "![Math step 3 mobile](math-one-step3-mobile.png)", "", "### Completion", "![Math completion mobile](math-one-complete-mobile.png)", "", "## Automated checks", "", "- Exactly two choices per step; Arabic-Indic digits are rendered as large text.", "- Wrong choices show a gentle hint and allow retry without losing stars.", "- Three correct answers complete the activity with three stars.", "- Both user-provided apple WebP files load with non-zero natural dimensions in the production preview under the GitHub Pages Base Path; the large step illustration also uses the single-apple image.", "- Result is saved in localStorage under sinad.math.one.lastResult.", "- Browser and Console errors: " + errors.length + ".", ""].join("\n");
  await writeFile(path.join(output, "README.md"), gallery, "utf8");
  console.log(JSON.stringify({ runUrl, errors: errors.length }, null, 2));
} finally { if (browser) await browser.close(); server.kill("SIGTERM"); }
