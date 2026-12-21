import { spawn } from "node:child_process";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";
const basePath = "/special-education-platform/";
const url = "http://127.0.0.1:4173" + basePath + "#/activities/arabic/alf";
const output = path.resolve("docs/previews/phase6");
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
 await page.locator(".alf-page").waitFor();
 if (await page.locator(".alf-choice").count() !== 2) throw new Error("Each Alif step must show exactly two choices.");
 if (await page.locator(".alf-page").evaluate((el) => getComputedStyle(el).direction) !== "rtl") throw new Error("Alif screen must be RTL.");
 if (!(await page.locator(".alf-main-letter").innerText()).includes("أ")) throw new Error("Alif must render as text.");
 await page.screenshot({ path: path.join(output, "alf-step1-" + suffix + ".png"), fullPage: true, animations: "disabled" });
 await page.locator('[data-choice-id="baa"]').click(); await page.locator(".feedback-message--gentle").waitFor();
 await page.locator('[data-choice-id="alif-first"]').click();
 await page.waitForFunction(() => document.querySelector(".alf-page")?.getAttribute("data-step-index") === "1");
 if (await page.locator(".alf-choice").count() !== 2) throw new Error("Step two must show two pictures.");
 const paths = await page.locator(".alf-choice [data-image-path]").evaluateAll((items) => items.map((el) => el.getAttribute("data-image-path")));
 if (!paths.some((p) => p?.startsWith(basePath + "assets/arabic/alf/lion.webp"))) throw new Error("Lion image path missing.");
 if (!paths.some((p) => p?.startsWith(basePath + "assets/handwashing/wrong-ball.webp"))) throw new Error("Existing ball image was not reused.");
 await page.waitForFunction(() => { const lion = document.querySelector('[data-choice-id="lion"] img'); const ball = document.querySelector('[data-choice-id="ball"] img'); return lion instanceof HTMLImageElement && lion.complete && lion.naturalWidth > 0 && lion.naturalHeight > 0 && ball instanceof HTMLImageElement && ball.complete && ball.naturalWidth > 0 && ball.naturalHeight > 0; });
 await page.screenshot({ path: path.join(output, "alf-step2-" + suffix + ".png"), fullPage: true, animations: "disabled" });
 await page.locator('[data-choice-id="ball"]').click(); await page.locator(".feedback-message--gentle").waitFor();
 await page.locator('[data-choice-id="lion"]').click();
 await page.waitForFunction(() => document.querySelector(".alf-page")?.getAttribute("data-step-index") === "2");
 await page.screenshot({ path: path.join(output, "alf-step3-" + suffix + ".png"), fullPage: true, animations: "disabled" });
 await page.locator('[data-choice-id="meem"]').click(); await page.locator(".feedback-message--gentle").waitFor();
 await page.locator('[data-choice-id="alif-last"]').click(); await page.locator(".alf-complete").waitFor({ timeout: 5000 });
 await page.waitForFunction(() => Boolean(localStorage.getItem("sinad.alf.lastResult")));
 const result = await page.evaluate(() => JSON.parse(localStorage.getItem("sinad.alf.lastResult") || "{}"));
 if (result.stars !== 3 || result.totalSteps !== 3 || result.activityId !== "arabic-alf") throw new Error("Alif result was not saved with three stars.");
 if (!(await page.locator(".star-reward").innerText()).includes("٣")) throw new Error("Completion does not show three stars.");
 await page.screenshot({ path: path.join(output, "alf-complete-" + suffix + ".png"), fullPage: true, animations: "disabled" });
 await page.locator(".alf-complete").getByRole("button", { name: "العودة للرئيسية" }).click(); await page.locator(".student-home").waitFor();
 await page.locator('.student-section-card__action[aria-label="افتح نشاط حرف الألف"]').click();
 await page.locator(".alf-page").waitFor();
 if (!page.url().endsWith("#/activities/arabic/alf")) throw new Error("Arabic home card did not open the direct Alif route.");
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
 const gallery = ["# Phase 6 — Arabic letter Alif activity", "", "Captured in GitHub Actions with Playwright and Chromium from the production build.", "", "GitHub Actions: " + runUrl, "", "## Tablet — 1024 × 768", "", "### Step 1", "![Alif step 1 tablet](alf-step1-tablet.png)", "", "### Step 2", "![Alif step 2 tablet](alf-step2-tablet.png)", "", "### Step 3", "![Alif step 3 tablet](alf-step3-tablet.png)", "", "### Completion", "![Alif completion tablet](alf-complete-tablet.png)", "", "## Mobile — 390 × 844", "", "### Step 1", "![Alif step 1 mobile](alf-step1-mobile.png)", "", "### Step 2", "![Alif step 2 mobile](alf-step2-mobile.png)", "", "### Step 3", "![Alif step 3 mobile](alf-step3-mobile.png)", "", "### Completion", "![Alif completion mobile](alf-complete-mobile.png)", "", "## Automated checks", "", "- Exactly two choices per step; Arabic letter forms are rendered as text.", "- Wrong choices show a gentle hint and allow retry without losing stars.", "- Three correct answers complete the activity with three stars.", "- Lion WebP is rendered and verified as loaded from public/assets/arabic/alf/lion.webp under the GitHub Pages Base Path; the existing handwashing ball WebP is reused.", "- Result is saved in localStorage under sinad.alf.lastResult.", "- Browser and Console errors: " + errors.length + ".", ""].join("\n");
 await writeFile(path.join(output, "README.md"), gallery, "utf8");
 const statePath = path.resolve("docs/PROJECT_STATE.md");
 let state = await readFile(statePath, "utf8");
 state = state.replace(/^## المرحلة الحالية\n.*$/m, "## المرحلة الحالية\nالمرحلة السادسة – نشاط حرف الألف: التنفيذ والاختبارات الآلية واللقطات جاهزة للمراجعة؛ حرف الألف اختيار تجريبي مؤقت حتى مراجعة توزيع المنهج الرسمي.");
 const marker = "\n## المرحلة السادسة — نشاط حرف الألف\n";
 const section = ["## المرحلة السادسة — نشاط حرف الألف", "- رُبطت بطاقة «لغة عربية» بالنشاط: https://malaktamersaid.github.io/special-education-platform/#/activities/arabic/alf", "- ثلاث خطوات: تمييز «أ» نصياً، اختيار «أسد» من «كرة»، ثم تمييز الحرف بترتيب مختلف. الحروف نصوص كبيرة وليست صوراً.", "- يعيد النشاط استخدام آلية الاختيارين والتشجيع والتلميح والنجوم والإتمام في نشاط غسل اليدين؛ النطق مؤقتاً عبر Web Speech API.", "- تُحفظ النتيجة في localStorage بالمفتاح sinad.alf.lastResult فقط.", "- صورة الأسد `public/assets/arabic/alf/lion.webp` مرفوعة ومربوطة بعنصر صورة فعلي؛ يختبر Playwright تحميلها الكامل (`naturalWidth` و`naturalHeight`) عبر Base Path. صورة الكرة يعاد استخدامها من `public/assets/handwashing/wrong-ball.webp` دون نسخ.", "- حرف الألف اختيار مؤقت ولا يمثل اعتماداً للمنهج حتى مراجعة التوزيع الرسمي.", "- عبارات النشاط وأسماء التسجيلات في docs/AUDIO_SCRIPT.md.", "- لقطات Playwright للتابلت 1024×768 والموبايل 390×844: [معرض المرحلة السادسة](previews/phase6/README.md).", "- GitHub Actions: " + runUrl + ".", "- أخطاء المتصفح وConsole: " + errors.length + ".", "- لا Firebase ولا أنشطة إضافية."].join("\n");
 const existing = state.indexOf(marker);
 if (existing >= 0) { const next = state.indexOf("\n## ", existing + marker.length); state = state.slice(0, existing + 1) + section + "\n" + (next >= 0 ? state.slice(next + 1) : ""); }
 else state += "\n\n" + section + "\n";
 await writeFile(statePath, state, "utf8");
 console.log(JSON.stringify({ runUrl, errors: errors.length }, null, 2));
} finally { if (browser) await browser.close(); server.kill("SIGTERM"); }
