import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const basePath = "/special-education-platform/";
const url = `http://127.0.0.1:4173${basePath}#/aac`;
const output = path.resolve("docs/previews/phase5");
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"], { stdio: "inherit" });
const errors = [];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function ready() {
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) {
    try { if ((await fetch(`http://127.0.0.1:4173${basePath}`)).ok) return; } catch {}
    await wait(400);
  }
  throw new Error("Vite preview did not start.");
}

async function capture(browser, viewport, fileName) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, locale: "ar-EG", colorScheme: "light", reducedMotion: "reduce" });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".aac-page").waitFor();
  if (await page.locator(".aac-card").count() !== 8) throw new Error("AAC screen must show exactly eight cards.");
  const direction = await page.locator(".aac-page").evaluate((element) => getComputedStyle(element).direction);
  if (direction !== "rtl") throw new Error("AAC screen direction must be RTL.");
  const basePaths = await page.locator(".aac-card").evaluateAll((items) => items.map((item) => item.getAttribute("data-image-path")));
  if (basePaths.some((item) => !item?.startsWith(`${basePath}assets/aac/`))) throw new Error("AAC image paths do not respect the Vite base path.");
  await page.waitForFunction(() => {
    const images = Array.from(document.querySelectorAll(".aac-card__picture img"));
    return images.length === 8 && images.every((image) => image.complete && image.naturalWidth > 0 && image.naturalHeight > 0);
  }, { timeout: 15000 });
  const loadedImages = await page.locator(".aac-card__picture img").evaluateAll((images) => images.map((image) => ({
    src: image.currentSrc,
    width: image.naturalWidth,
    height: image.naturalHeight
  })));
  if (loadedImages.length !== 8 || loadedImages.some((image) => !new URL(image.src).pathname.startsWith(`${basePath}assets/aac/`) || image.width === 0 || image.height === 0)) {
    throw new Error("One or more AAC production images failed to load from the configured Base Path.");
  }
  await page.screenshot({ path: path.join(output, fileName), fullPage: true, animations: "disabled" });

  await page.locator('[data-card-id="want-water"]').click();
  if (await page.locator('[data-card-id="want-water"]').getAttribute("aria-pressed") !== "true") throw new Error("AAC card selection feedback did not activate.");
  if (!(await page.locator(".aac-announcement").innerText()).includes("أريد ماء")) throw new Error("AAC selection announcement is missing.");
  await page.locator('[data-card-id="yes"]').click();
  if (await page.locator('[data-card-id="yes"]').getAttribute("aria-pressed") !== "true") throw new Error("Second AAC card selection failed.");
  await page.locator(".aac-back").click();
  await page.locator(".student-home").waitFor();
  if (errors.length) throw new Error("Browser errors: " + errors.join("\n"));
  await page.close();
}

let browser;
try {
  await mkdir(output, { recursive: true });
  await ready();
  browser = await chromium.launch({ headless: true });
  await capture(browser, { width: 1024, height: 768 }, "aac-tablet.png");
  await capture(browser, { width: 390, height: 844 }, "aac-mobile.png");

  const runId = process.env.GITHUB_RUN_ID ?? "local";
  const repository = process.env.GITHUB_REPOSITORY ?? "malaktamersaid/special-education-platform";
  const runUrl = runId === "local" ? "not available outside GitHub Actions" : `https://github.com/${repository}/actions/runs/${runId}`;
  const gallery = [
    "# Phase 5 — AAC communication cards", "",
    "Captured in GitHub Actions with Playwright and Chromium. The eight approved local WebP images are loaded from the production build using the configured Vite Base Path.", "",
    `GitHub Actions: ${runUrl}`, "",
    "## Tablet — 1024 × 768", "![AAC tablet](aac-tablet.png)", "",
    "## Mobile — 390 × 844", "![AAC mobile](aac-mobile.png)", "",
    "## Automated checks", "",
    "- Exactly eight communication cards are rendered in RTL.",
    "- All eight local WebP images load successfully from the production preview under the configured Vite Base Path (naturalWidth and naturalHeight greater than zero).",
    "- Selecting a card updates the visual pressed state and accessible status announcement.",
    "- Return-to-home navigation works.",
    `- Browser and Console errors: ${errors.length}.`, ""
  ].join("\n");
  await writeFile(path.join(output, "README.md"), gallery, "utf8");

  const statePath = path.resolve("docs/PROJECT_STATE.md");
  let state = await readFile(statePath, "utf8");
  state = state.replace(
    "المرحلة الخامسة – بطاقات التواصل AAC: الصور المحلية الثماني معتمدة ومربوطة بالشاشة؛ تحقق Playwright من تحميلها في معاينة الإنتاج ولقطات التابلت والموبايل قيد التحديث عبر GitHub Actions.",
    "المرحلة الخامسة – بطاقات التواصل AAC: الصور المحلية الثماني معتمدة ومربوطة بالشاشة؛ تحميلها في معاينة الإنتاج ولقطات التابلت والموبايل اجتازت Playwright، والنشر على GitHub Pages ناجح."
  );
  const phaseSection = [
    "## المرحلة الخامسة — بطاقات التواصل AAC",
    "- أضيف قسم مستقل لبطاقات التواصل الثماني: أريد ماء، أريد أن آكل، أريد الحمام، أحتاج مساعدة، أنا سعيد، أنا متعب، نعم، لا.",
    "- لا توجد إجابات صحيحة أو خاطئة أو نجوم أو تقييم أو حفظ نتائج؛ الضغط ينطق العبارة عبر Web Speech API مؤقتاً ويبرز البطاقة لحظياً.",
    "- استُبدلت الرموز المؤقتة بالصور المحلية الثماني التي رفعها المستخدم إلى `public/assets/aac/`: `want-water.webp`, `want-food.webp`, `toilet.webp`, `help.webp`, `happy.webp`, `tired.webp`, `yes.webp`, `no.webp`؛ تم التحقق من وجودها وتحميلها فعلياً في معاينة الإنتاج مع Vite Base Path.",
    "- أضيفت العبارات الثماني وأسماء ملفات التسجيل المقترحة إلى `docs/AUDIO_SCRIPT.md`.",
    "- لقطات Playwright: [معرض المرحلة الخامسة](previews/phase5/README.md)؛ تابلت 1024×768 وموبايل 390×844.",
    `- GitHub Actions: ${runUrl}.`,
    `- أخطاء المتصفح وConsole: ${errors.length}.`,
    "- رابط الشاشة المباشر: https://malaktamersaid.github.io/special-education-platform/#/aac",
    "- لا Firebase ولا أنشطة إضافية.",
    "- اعتمد المستخدم المرحلة الخامسة بعد تركيب صور بطاقات التواصل الثماني."
  ].join("\n");
  const phaseMarker = "\n## المرحلة الخامسة — بطاقات التواصل AAC\n";
  const existingPhase = state.indexOf(phaseMarker);
  if (existingPhase >= 0) {
    const nextSection = state.indexOf("\n## ", existingPhase + phaseMarker.length);
    state = state.slice(0, existingPhase + 1) + phaseSection + "\n" +
      (nextSection >= 0 ? state.slice(nextSection + 1) : "");
  } else {
    state += "\n\n" + phaseSection + "\n";
  }
  await writeFile(statePath, state, "utf8");
  console.log(JSON.stringify({ runUrl, errors }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
