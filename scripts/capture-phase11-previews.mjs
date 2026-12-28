import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const basePath = "/special-education-platform/";
const origin = "http://127.0.0.1:4173";
const output = path.resolve("docs/previews/phase11");
const expected = ["step-1-toothpaste.webp", "step-2-brushing.webp", "step-3-rinsing.webp", "step-4-smile.webp"];
const steps = ["toothpaste", "brushing", "rinsing", "smile"];
const errors = [];
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"], { stdio: "inherit" });
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
async function ready() {
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) { try { if ((await fetch(origin + basePath)).ok) return; } catch {} await wait(400); }
  throw new Error("Vite production preview did not start.");
}
async function checkImages(page) {
  const images = await page.locator(".teeth-page img[data-asset]").evaluateAll((nodes) => nodes.map((img) => ({
    file: img.dataset.asset, src: img.getAttribute("src"), loaded: img.complete && img.naturalWidth > 0,
    fallbackVisible: getComputedStyle(img.nextElementSibling).display !== "none",
  })));
  for (const image of images) {
    if (!image.src?.startsWith(basePath + "assets/teeth/")) throw new Error("Teeth image URL does not honor Base Path: " + JSON.stringify(image));
    if (image.loaded && image.fallbackVisible) throw new Error("Fallback remained visible after image load: " + image.file);
    if (!image.loaded && !image.fallbackVisible) throw new Error("Missing image has no temporary fallback: " + image.file);
  }
  return images;
}
async function runViewport(browser, viewport, suffix) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, locale: "ar-EG", reducedMotion: "reduce" });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error" && !message.location().url.includes("/assets/teeth/") && !message.location().url.includes("/assets/school-bag/")) errors.push(message.text());
  });
  await page.goto(origin + basePath, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator('nav[aria-label="التنقل بين شاشات المعاينة"] button').nth(3).click();
  await page.locator(".student-home").waitFor();
  await page.locator('.student-section-card__action[aria-label="افتح قسم المهارات الحياتية"]').click();
  const picker = page.locator('.activity-section-page[data-section="life-skills"]');
  await picker.waitFor();
  if (await picker.locator(".activity-picker-card").count() !== 3) throw new Error("Life skills picker must show exactly handwashing, teeth brushing, and school bag.");
  await page.screenshot({ path: path.join(output, "life-skills-picker-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await picker.locator('[data-activity-id="school-bag"]').click();
  await page.locator(".bag-page").waitFor();
  if (!page.url().endsWith("#/activities/school-bag")) throw new Error("School bag card must open its activity.");
  await page.goto(origin + basePath + "#/sections/life-skills", { waitUntil: "networkidle" });
  await page.locator('.activity-section-page[data-section="life-skills"]').waitFor();
  await picker.locator('[data-activity-id="handwashing"]').click();
  await page.locator(".handwash-page").waitFor();
  if (!page.url().endsWith("#/activities/handwashing")) throw new Error("Handwashing card must open the existing handwashing activity.");
  await page.goto(origin + basePath + "#/sections/life-skills", { waitUntil: "networkidle" });
  await page.locator('.activity-section-page[data-section="life-skills"]').waitFor();
  await page.locator('.activity-section-page[data-section="life-skills"] [data-activity-id="teeth"]').click();
  const activity = page.locator(".teeth-page.handwash-page");
  await activity.waitFor();
  if (!page.url().endsWith("#/activities/teeth")) throw new Error("Teeth card did not open the teeth brushing activity.");
  const allSeen = new Set();
  const loadedSeen = new Set();
  for (let index = 0; index < steps.length; index++) {
    if (await page.locator(".teeth-choice").count() !== 2) throw new Error("Each teeth step must show exactly two choices.");
    if (await page.locator(".teeth-page").getAttribute("data-step-index") !== String(index)) throw new Error("Unexpected teeth activity step order.");
    const choiceOrder = await page.locator(".teeth-choice").evaluateAll((nodes) => nodes.map((node) => node.getAttribute("data-choice-id")));
    const expectedOrder = [["toothpaste", "rinsing"], ["smile", "brushing"], ["rinsing", "toothpaste"], ["brushing", "smile"]][index];
    if (JSON.stringify(choiceOrder) !== JSON.stringify(expectedOrder)) throw new Error("Distractor source or choice order changed at step " + (index + 1) + ".");
    const currentImages = await checkImages(page);
    currentImages.forEach((item) => { allSeen.add(item.file); if (item.loaded) loadedSeen.add(item.file); });
    await page.screenshot({ path: path.join(output, "teeth-step-" + (index + 1) + "-" + suffix + ".png"), fullPage: true, animations: "disabled" });
    if (index === 0) {
      await page.locator('[data-choice-id="rinsing"]').click();
      await page.locator(".feedback-message--gentle").waitFor();
      if (await page.locator(".teeth-choice").first().isDisabled()) throw new Error("A wrong answer must allow retry.");
    }
    await page.locator('[data-choice-id="' + steps[index] + '"]').click();
    await page.locator(".feedback-message--success").waitFor();
    await wait(1350);
  }
  await page.locator(".teeth-complete").waitFor();
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem("sinad.teeth.lastResult") || "null"));
  if (!stored || stored.stars !== 4 || stored.totalSteps !== 4) throw new Error("Four-star teeth result was not saved with its independent key.");
  await page.screenshot({ path: path.join(output, "teeth-complete-" + suffix + ".png"), fullPage: true, animations: "disabled" });
  await page.close();
  return { seen: [...allSeen], loaded: [...loadedSeen] };
}
let browser;
try {
  await mkdir(output, { recursive: true });
  await ready();
  browser = await chromium.launch({ headless: true });
  const tablet = await runViewport(browser, { width: 1024, height: 768 }, "tablet");
  const mobile = await runViewport(browser, { width: 390, height: 844 }, "mobile");
  const filesSeen = [...new Set([...tablet.seen, ...mobile.seen])];
  const loadedFiles = [...new Set([...tablet.loaded, ...mobile.loaded])];
  const missing = expected.filter((file) => !filesSeen.includes(file));
  if (loadedFiles.length > 0 && loadedFiles.length !== expected.length) throw new Error("Only some teeth images loaded; upload all four WebP files before image approval. Loaded: " + loadedFiles.join(", "));
  if (missing.length) throw new Error("Some configured image paths were not exercised: " + missing.join(", "));
  if (errors.length) throw new Error("Browser/console errors: " + errors.join(" | "));
  const runId = process.env.GITHUB_RUN_ID || "local";
  const repository = process.env.GITHUB_REPOSITORY || "malaktamersaid/special-education-platform";
  const runUrl = runId === "local" ? "not available outside GitHub Actions" : "https://github.com/" + repository + "/actions/runs/" + runId;
  const gallery = [
    "# Phase 11 — Teeth brushing activity", "", "Captured from the production build using Playwright and Chromium.",
    "", "GitHub Actions: " + runUrl, "", "## Life skills picker", "",
    "![Life skills picker — tablet](life-skills-picker-tablet.png)", "", "![Life skills picker — mobile](life-skills-picker-mobile.png)", "",
    "## Teeth brushing steps — tablet", ...steps.map((_, i) => "![Step " + (i + 1) + " — tablet](teeth-step-" + (i + 1) + "-tablet.png)"),
    "", "## Teeth brushing steps — mobile", ...steps.map((_, i) => "![Step " + (i + 1) + " — mobile](teeth-step-" + (i + 1) + "-mobile.png)"),
    "", "## Completion", "", "![Completion — tablet](teeth-complete-tablet.png)", "", "![Completion — mobile](teeth-complete-mobile.png)", "",
    "## Automated checks", "", "- Life skills picker contains exactly three cards: handwashing, teeth brushing, and school bag; the school bag card opens its activity.",
    "- The four steps appear in the requested order, each with exactly two choices.",
    "- Wrong answer shows a gentle hint and permits retry; correct answers award four stars and save to sinad.teeth.lastResult.",
    "- All four image paths use /special-education-platform/assets/teeth/ and temporary fallbacks remain visible until each file loads.",
    "- If no image files have been uploaded yet, temporary fallbacks are verified; if any image is present, all four must load successfully and hide their fallbacks.",
    "- Browser/Console errors: " + errors.length + ".", ""
  ].join("\n");
  await writeFile(path.join(output, "README.md"), gallery, "utf8");
  console.log(JSON.stringify({ runUrl, expectedAssets: expected, loadedAssets: loadedFiles, temporaryFallbacks: expected.length - loadedFiles.length, errors: errors.length }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
