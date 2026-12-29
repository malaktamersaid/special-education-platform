import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const basePath = "/special-education-platform/";
const url = "http://127.0.0.1:4173" + basePath + "#/activities/arabic/meem";
const output = path.resolve("docs/previews/phase12");
const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"], { stdio: "inherit" });
const errors = [];
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function ready() {
  const deadline = Date.now() + 45000;
  while (Date.now() < deadline) {
    try { if ((await fetch("http://127.0.0.1:4173" + basePath)).ok) return; } catch {}
    await wait(400);
  }
  throw new Error("Vite preview did not start.");
}

async function capture(browser, viewport, suffix) {
  const page = await browser.newPage({ viewport, deviceScaleFactor: 1, locale: "ar-EG", colorScheme: "light", reducedMotion: "reduce" });
  page.on("pageerror", (error) => errors.push(error.message));
  page.on("console", (message) => { if (message.type() === "error" && !message.location().url.includes("/assets/arabic/meem/")) errors.push(message.text()); });

  // The real images are deferred. Abort their requests to verify the visible UI fallbacks.
  await page.route("**/assets/arabic/meem/banana.webp", (route) => route.abort());
  await page.route("**/assets/arabic/meem/orange.webp", (route) => route.abort());

  await page.goto(url, { waitUntil: "networkidle" });
  await page.evaluate(() => document.fonts.ready);
  await page.locator(".meem-page").waitFor();

  if (await page.locator(".meem-choice").count() !== 2) throw new Error("Meem step 1 must show exactly two letter choices.");
  if (await page.locator(".meem-page").evaluate((el) => getComputedStyle(el).direction) !== "rtl") throw new Error("Meem activity must be RTL.");
  if (!page.url().endsWith("#/activities/arabic/meem")) throw new Error("Meem activity route must resolve.");
  await page.screenshot({ path: path.join(output, "meem-step1-" + suffix + ".png"), fullPage: true, animations: "disabled" });

  const initialStars = await page.locator(".star-reward span").first().innerText();
  await page.locator('[data-choice-id="baa"]').click();
  await page.locator(".feedback-message--gentle").waitFor();
  if (await page.locator(".star-reward span").first().innerText() !== initialStars) throw new Error("Wrong answer must not remove stars.");
  await page.locator('[data-choice-id="meem-first"]').click();
  await page.waitForFunction(() => document.querySelector(".meem-page")?.getAttribute("data-step-index") === "1");
  if (await page.locator(".meem-choice").count() !== 2) throw new Error("Meem step 2 must show exactly two picture choices.");

  const choiceImages = await page.locator(".meem-choice-image").evaluateAll((items) => items.map((img) => ({
    src: img.getAttribute("src"), path: img.getAttribute("data-image-path"), hidden: getComputedStyle(img).display === "none",
    fallback: img.nextElementSibling?.textContent?.trim(), fallbackVisible: !!img.nextElementSibling && getComputedStyle(img.nextElementSibling).display !== "none",
  })));
  if (choiceImages.length !== 2 || choiceImages[0].src !== basePath + "assets/arabic/meem/banana.webp" || choiceImages[1].src !== basePath + "assets/arabic/meem/orange.webp" ||
      choiceImages.some((img) => img.path !== img.src || !img.hidden || !img.fallbackVisible) ||
      !choiceImages[0].fallback?.includes("🍌") || !choiceImages[1].fallback?.includes("🍊")) {
    throw new Error("Banana and orange must use the exact deferred paths and show visible emoji fallbacks when unavailable.");
  }
  const heroImage = await page.locator(".meem-step-image").evaluate((img) => ({
    src: img.getAttribute("src"), hidden: getComputedStyle(img).display === "none",
    fallback: img.nextElementSibling?.textContent?.trim(), fallbackVisible: !!img.nextElementSibling && getComputedStyle(img.nextElementSibling).display !== "none",
  }));
  if (heroImage.src !== basePath + "assets/arabic/meem/banana.webp" || !heroImage.hidden || !heroImage.fallbackVisible || !heroImage.fallback?.includes("🍌")) {
    throw new Error("The large banana illustration must show its fallback while using the exact deferred asset path.");
  }
  await page.screenshot({ path: path.join(output, "meem-step2-" + suffix + ".png"), fullPage: true, animations: "disabled" });

  await page.locator('[data-choice-id="orange"]').click();
  await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="banana"]').click();
  await page.waitForFunction(() => document.querySelector(".meem-page")?.getAttribute("data-step-index") === "2");
  if (await page.locator(".meem-choice").count() !== 2) throw new Error("Meem step 3 must show exactly two letter choices.");
  const finalOrder = await page.locator(".meem-choice").evaluateAll((items) => items.map((el) => el.getAttribute("data-choice-id")));
  if (finalOrder.join(",") !== "baa-last,meem-last") throw new Error("Meem step 3 choices must use the changed order Baa then Meem.");
  await page.screenshot({ path: path.join(output, "meem-step3-" + suffix + ".png"), fullPage: true, animations: "disabled" });

  await page.locator('[data-choice-id="baa-last"]').click();
  await page.locator(".feedback-message--gentle").waitFor();
  await page.locator('[data-choice-id="meem-last"]').click();
  await page.locator(".meem-complete").waitFor({ timeout: 6000 });
  await page.waitForFunction(() => Boolean(localStorage.getItem("sinad.arabic.meem.lastResult")));
  const result = await page.evaluate(() => JSON.parse(localStorage.getItem("sinad.arabic.meem.lastResult") || "{}"));
  if (result.stars !== 3 || result.totalSteps !== 3 || result.activityId !== "arabic-meem") throw new Error("Meem result must save exactly three stars under its independent key.");
  if (!(await page.locator(".star-reward span").innerText()).includes("٣")) throw new Error("Completion must show three stars.");
  await page.screenshot({ path: path.join(output, "meem-complete-" + suffix + ".png"), fullPage: true, animations: "disabled" });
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
    "# المرحلة 17 — نشاط حرف الميم", "", "لقطات واختبارات Playwright باستخدام Chromium من production build.",
    "", "GitHub Actions: " + runUrl, "", "الصور الفعلية مؤجلة؛ استُخدمت رموز موزة وبرتقالة مؤقتة في اختبار اللقطات مع التحقق من مسارات الصور المعتمدة.",
    "", "## تابلت — 1024 × 768", "", "![الخطوة الأولى — تابلت](meem-step1-tablet.png)", "", "![الخطوة الثانية — تابلت](meem-step2-tablet.png)", "", "![الخطوة الثالثة — تابلت](meem-step3-tablet.png)", "", "![الإتمام — تابلت](meem-complete-tablet.png)",
    "", "## موبايل — 390 × 844", "", "![الخطوة الأولى — موبايل](meem-step1-mobile.png)", "", "![الخطوة الثانية — موبايل](meem-step2-mobile.png)", "", "![الخطوة الثالثة — موبايل](meem-step3-mobile.png)", "", "![الإتمام — موبايل](meem-complete-mobile.png)",
    "", "## الاختبارات الآلية", "", "- خياران بالضبط في كل خطوة، واتجاه RTL.", "- الخطأ يعرض تلميحاً ولا يخصم النجوم؛ الإجابة الصحيحة تنقل للخطوة التالية.", "- الخطوة الثالثة تعرض ب ثم م بترتيب مختلف.", "- ثلاث إجابات صحيحة تُكمل النشاط بثلاث نجوم.", "- حفظ مستقل في localStorage: sinad.arabic.meem.lastResult.", "- التحقق من مساري banana.webp وorange.webp وصورة الموزة الكبيرة وظهور رموز 🍌 و🍊 فعلياً عند غياب الملفات.", "- أخطاء المتصفح وConsole: " + errors.length + "."
  ].join("\n") + "\n";
  await writeFile(path.join(output, "README.md"), gallery, "utf8");
  console.log(JSON.stringify({ runUrl, errors: errors.length }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
