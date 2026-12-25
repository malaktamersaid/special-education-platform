import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const basePath = "/special-education-platform/";
const url = "http://127.0.0.1:4173" + basePath + "#/activities/math/two";
const output = path.resolve("docs/previews/phase9");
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
  await page.locator(".math-two-page").waitFor();
  if (await page.locator(".math-two-choice").count() !== 2) throw new Error("Each math step must show exactly two choices.");
  if (await page.locator(".math-two-page").evaluate((el) => getComputedStyle(el).direction) !== "rtl") throw new Error("Math activity must be RTL.");
  if (!(await page.locator(".math-two-main-number").innerText()).includes("٢")) throw new Error("Arabic-Indic number two must render as large text.");
  await page.screenshot({ path: path.join(output, "math-two-step1-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator('[data-choice-id="one"]').click(); await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="two-first"]').click();
  await page.waitForFunction(() => document.querySelector(".math-two-page")?.getAttribute("data-step-index") === "1");
  const imageStatus = await page.locator(".math-two-choice img[data-image-path]").evaluateAll((items) => items.map((img) => ({ src: img.getAttribute("src"), complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, hidden: img.hidden, fallbackVisible: getComputedStyle(img.nextElementSibling).display !== "none" })));
  if (imageStatus.length !== 2) throw new Error("Apple step must show exactly two image choices.");
  const single = imageStatus.find((img) => img.src?.startsWith(basePath + "assets/math/one/one-apple.webp"));
  const pair = imageStatus.find((img) => img.src?.startsWith(basePath + "assets/math/two/two-apples.webp"));
  if (!single || !single.complete || single.naturalWidth === 0 || single.naturalHeight === 0) throw new Error("Existing one-apple image must load from its original path.");
  if (!pair) throw new Error("Two-apples image must use the GitHub Pages Base Path.");
  if (!pair.complete || pair.naturalWidth === 0 || pair.naturalHeight === 0) throw new Error("Uploaded two-apples image must load with non-zero dimensions under the GitHub Pages Base Path.");
  if (pair.fallbackVisible) throw new Error("Temporary two-apples symbol must hide after the real image loads.");
  const hero = await page.locator(".math-two-step-apple").evaluate((img) => ({ src: img.getAttribute("src"), complete: img.complete, naturalWidth: img.naturalWidth, naturalHeight: img.naturalHeight, fallbackVisible: getComputedStyle(img.nextElementSibling).display !== "none" }));
  if (!hero.src?.startsWith(basePath + "assets/math/two/two-apples.webp")) throw new Error("Large two-apples image must use the GitHub Pages Base Path.");
  if (!hero.complete || hero.naturalWidth === 0 || hero.naturalHeight === 0) throw new Error("Large two-apples image must load with non-zero dimensions under the GitHub Pages Base Path.");
  if (hero.fallbackVisible) throw new Error("Large two-apples placeholder must hide after the real image loads.");
  await page.screenshot({ path: path.join(output, "math-two-step2-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator('[data-choice-id="one-apple"]').click(); await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="two-apples"]').click();
  await page.waitForFunction(() => document.querySelector(".math-two-page")?.getAttribute("data-step-index") === "2");
  await page.screenshot({ path: path.join(output, "math-two-step3-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator('[data-choice-id="one-last"]').click(); await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="two-last"]').click(); await page.locator(".math-two-complete").waitFor({ timeout: 5000 });
  await page.waitForFunction(() => Boolean(localStorage.getItem("sinad.math.two.lastResult")));
  const result = await page.evaluate(() => JSON.parse(localStorage.getItem("sinad.math.two.lastResult") || "{}"));
  if (result.stars !== 3 || result.totalSteps !== 3 || result.activityId !== "math-two") throw new Error("Number two result was not saved with three stars under its independent key.");
  if (!(await page.locator(".star-reward").innerText()).includes("٣")) throw new Error("Completion does not show three stars.");
  await page.screenshot({ path: path.join(output, "math-two-complete-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.locator(".math-two-complete").getByRole("button", { name: "العودة للرئيسية" }).click(); await page.locator(".student-home").waitFor();
  await page.locator('.student-section-card__action[aria-label="افتح قسم الرياضيات"]').click();
  await page.locator('.activity-section-page[data-section="math"]').waitFor();
  await page.locator('.activity-picker-card[data-activity-id="two"]').click();
  await page.locator(".math-two-page").waitFor();
  if (!page.url().endsWith("#/activities/math/two")) throw new Error("Math section picker did not open number two.");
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
  const gallery = ["# Phase 9 — Math activity: number two", "", "Captured in GitHub Actions with Playwright and Chromium from the production build.", "", "GitHub Actions: " + runUrl, "", "## Tablet — 1024 × 768", "", "### Step 1", "![Math step 1 tablet](math-two-step1-tablet.png)", "", "### Step 2", "![Math step 2 tablet](math-two-step2-tablet.png)", "", "### Step 3", "![Math step 3 tablet](math-two-step3-tablet.png)", "", "### Completion", "![Math completion tablet](math-two-complete-tablet.png)", "", "## Mobile — 390 × 844", "", "### Step 1", "![Math step 1 mobile](math-two-step1-mobile.png)", "", "### Step 2", "![Math step 2 mobile](math-two-step2-mobile.png)", "", "### Step 3", "![Math step 3 mobile](math-two-step3-mobile.png)", "", "### Completion", "![Math completion mobile](math-two-complete-mobile.png)", "", "## Automated checks", "", "- Exactly two choices per step; large Arabic-Indic number ٢ is rendered as text.", "- Wrong choices show a gentle hint and allow retry without losing stars.", "- Three correct answers complete the activity with three stars.", "- The existing one-apple WebP loads from its original path without copying it.", "- The uploaded two-apples image loads with non-zero natural dimensions under the GitHub Pages Base Path and hides its temporary symbol.", "- Result is saved in localStorage under sinad.math.two.lastResult.", "- Browser and Console errors: " + errors.length + "."].join("\n") + "\n";
  await writeFile(path.join(output, "README.md"), gallery, "utf8");
  console.log(JSON.stringify({ runUrl, errors: errors.length }, null, 2));
} finally { if (browser) await browser.close(); server.kill("SIGTERM"); }
