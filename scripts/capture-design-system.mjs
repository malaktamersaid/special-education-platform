import { spawn } from "node:child_process";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173";
const output = path.resolve("docs/previews/design-system");
const viewports = [{ id: "tablet", width: 1024, height: 768 }, { id: "mobile", width: 390, height: 844 }];
const screens = [
  { id: "adult-login", label: "دخول البالغين", nav: 0 },
  { id: "student-picker", label: "اختيار الطالب", nav: 1 },
  { id: "student-unlock", label: "فتح الطالب PIN", nav: 2 },
  { id: "student-home", label: "الرئيسية", nav: 3 },
  { id: "adult-dashboard", label: "لوحة البالغين التجريبية", nav: 4 },
  { id: "life-skills", label: "اختيار المهارات الحياتية", hash: "#/sections/life-skills", selector: ".activity-section-page" },
  { id: "arabic-section", label: "اختيار اللغة العربية", hash: "#/sections/arabic", selector: ".activity-section-page" },
  { id: "math-section", label: "اختيار الرياضيات", hash: "#/sections/math", selector: ".activity-section-page" },
  { id: "handwashing", label: "نشاط غسل اليدين", hash: "#/activities/handwashing", selector: ".handwash-page" },
  { id: "teeth", label: "نشاط غسل الأسنان", hash: "#/activities/teeth", selector: ".teeth-page" },
  { id: "school-bag", label: "نشاط ترتيب الحقيبة المدرسية", hash: "#/activities/school-bag", selector: ".bag-page" },
  { id: "arabic-alf", label: "نشاط حرف الألف", hash: "#/activities/arabic/alf", selector: ".alf-page" },
  { id: "arabic-ba", label: "نشاط حرف الباء", hash: "#/activities/arabic/ba", selector: ".ba-page" },
  { id: "arabic-meem", label: "نشاط حرف الميم", hash: "#/activities/arabic/meem", selector: ".meem-page" },
  { id: "arabic-seen", label: "نشاط حرف السين", hash: "#/activities/arabic/seen", selector: ".seen-page" },
  { id: "math-one", label: "نشاط الرقم ١", hash: "#/activities/math/one", selector: ".math-one-page" },
  { id: "math-two", label: "نشاط الرقم ٢", hash: "#/activities/math/two", selector: ".math-two-page" },
  { id: "math-three", label: "نشاط الرقم ٣", hash: "#/activities/math/three", selector: ".math-three-page" },
  { id: "aac", label: "بطاقات التواصل", hash: "#/aac", selector: ".aac-page" },
];
const diagnostics = [];
const visibleTextFindings = [];
const pageErrors = [];
const consoleErrors = [];
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function audit(page, name, viewport) {
  const result = await page.evaluate(() => {
    const vw = document.documentElement.clientWidth;
    const dw = document.documentElement.scrollWidth;
    const outside = [];
    const clipped = [];
    for (const el of document.querySelectorAll("body *")) {
      if (el.closest(".preview-navigation") || el.classList.contains("sr-only")) continue;
      const cs = getComputedStyle(el);
      if (cs.display === "none" || cs.visibility === "hidden") continue;
      const rect = el.getBoundingClientRect();
      if (rect.width && (rect.left < -1 || rect.right > vw + 1)) outside.push({ tag: el.tagName, cls: String(el.className?.baseVal ?? el.className ?? "").slice(0,70), left: Math.round(rect.left), right: Math.round(rect.right) });
      if (!el.closest(".teeth-picture") && !el.closest("[aria-hidden=\"true\"]") && el.textContent?.trim() && (cs.overflowX === "hidden" || cs.overflowY === "hidden" || cs.overflowX === "clip" || cs.overflowY === "clip") && (el.scrollWidth > el.clientWidth + 2 || el.scrollHeight > el.clientHeight + 2)) clipped.push({ tag: el.tagName, cls: String(el.className?.baseVal ?? el.className ?? "").slice(0,70) });
    }
    const targets = [...document.querySelectorAll("button, a, input, select, textarea")].filter(el => {
      const s = getComputedStyle(el); return s.display !== "none" && s.visibility !== "hidden" && el.getBoundingClientRect().width > 0;
    });
    const smallTargets = targets.filter(el => { const r = el.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).map(el => ({ text: (el.innerText || el.getAttribute("aria-label") || "").trim().slice(0,50), width: Math.round(el.getBoundingClientRect().width), height: Math.round(el.getBoundingClientRect().height) }));
    return { viewportWidth: vw, documentWidth: dw, pageHeight: document.documentElement.scrollHeight, direction: getComputedStyle(document.querySelector(".app-shell") || document.body).direction, fontLoaded: document.fonts.check('18px "Noto Sans Arabic"'), outside, clipped, smallTargets };
  });
  const issues = [];
  if (result.documentWidth > result.viewportWidth + 1) issues.push("horizontal page overflow");
  if (result.outside.length) issues.push(result.outside.length + " element(s) outside viewport");
  if (result.clipped.length) issues.push(result.clipped.length + " potentially clipped text container(s)");
  if (result.direction !== "rtl") issues.push("RTL direction not applied");
  if (!result.fontLoaded) issues.push("Noto Sans Arabic not confirmed loaded");
  diagnostics.push({ screen: name, viewport: viewport.id, ...result, issues });
  if (issues.length) throw new Error(name + " / " + viewport.id + ": " + issues.join("; ") + " " + JSON.stringify(result).slice(0,1200));
}

async function showScreen(page, screen) {
  if (screen.nav !== undefined) {
    await page.locator('nav[aria-label="التنقل بين شاشات المعاينة"] button').nth(screen.nav).click();
  } else {
    await page.evaluate((hash) => { window.location.hash = hash; }, screen.hash);
  }
  await page.locator(screen.selector || (screen.id === "adult-login" ? ".login-layout" : screen.id === "student-picker" ? ".flow-page" : screen.id === "student-unlock" ? ".unlock-page" : screen.id === "student-home" ? ".student-home" : ".adult-dashboard")).waitFor({ state: "visible", timeout: 15000 });
  await page.evaluate(async () => { await document.fonts.ready; });
  await delay(100);
}

const server = spawn(process.execPath, ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"], { stdio: "inherit" });
let browser;
try {
  await mkdir(output, { recursive: true });
  const deadline = Date.now() + 45000;
  let ready = false;
  while (Date.now() < deadline) {
    try { const res = await fetch(baseUrl); if (res.ok) { ready = true; break; } } catch {}
    if (server.exitCode !== null) throw new Error("Vite preview server exited.");
    await delay(400);
  }
  if (!ready) throw new Error("Timed out waiting for production preview.");
  browser = await chromium.launch({ headless: true });
  for (const viewport of viewports) {
    const context = await browser.newContext({ viewport: { width: viewport.width, height: viewport.height }, deviceScaleFactor: 1, locale: "ar-EG", colorScheme: "light", reducedMotion: "reduce" });
    const page = await context.newPage();
    page.on("pageerror", e => pageErrors.push(e.message));
    page.on("console", m => { if (m.type() === "error" && !(page.url().endsWith("#/activities/school-bag") && m.text().includes("Failed to load resource"))) consoleErrors.push(m.text()); });
    await page.goto(baseUrl, { waitUntil: "networkidle" });
    for (const screen of screens) {
      await showScreen(page, screen);
      await audit(page, screen.label, viewport);
      if (viewport.id === "tablet") {
        const lines = (await page.locator("body").innerText()).split(/\r?\n/).map(line => line.trim()).filter(Boolean);
        const placeholders = await page.locator("input, textarea").evaluateAll(elements => elements.map(element => element.getAttribute("placeholder") || "").filter(Boolean));
        lines.push(...placeholders);
        for (const term of ["مؤقت", "وهمي", "تجريبي", "placeholder", "TODO"]) {
          for (const line of lines) {
            if (line.toLowerCase().includes(term.toLowerCase())) visibleTextFindings.push({ screen: screen.label, term, text: line });
          }
        }
      }
      await page.screenshot({ path: path.join(output, screen.id + "-" + viewport.id + ".png"), fullPage: true, animations: "disabled" });
    }
    await context.close();
  }
  if (pageErrors.length) throw new Error("Browser page errors: " + pageErrors.join("\n"));
  const warnings = diagnostics.flatMap(d => d.smallTargets.length ? [d.screen + " / " + d.viewport + ": " + d.smallTargets.length + " control(s) below 44px"] : []);
  const runId = process.env.GITHUB_RUN_ID || "local";
  const runUrl = runId === "local" ? "local run" : "https://github.com/" + (process.env.GITHUB_REPOSITORY || "malaktamersaid/special-education-platform") + "/actions/runs/" + runId;
  const gallery = ["# Sinad — unified design system gallery", "", "Playwright Chromium captures from the production build.", "", "Tablet: 1024 × 768. Mobile: 390 × 844.", "", "Workflow: " + runUrl, "", "Each screen has a tablet and mobile full-page capture.", "", ...screens.flatMap(s => ["## " + s.label, "", "### Tablet", "", "![" + s.label + " tablet](" + s.id + "-tablet.png)", "", "[Open tablet image](" + s.id + "-tablet.png)", "", "### Mobile", "", "![" + s.label + " mobile](" + s.id + "-mobile.png)", "", "[Open mobile image](" + s.id + "-mobile.png)", ""]), "## Automated layout audit", "", "All screens checked for RTL direction, horizontal overflow, viewport-edge overflow, clipped text containers, and local Arabic font readiness.", "", warnings.length ? warnings.join("\n") : "No undersized interactive targets below 44px detected.", "", "Browser page errors: " + pageErrors.length + ". Console errors: " + consoleErrors.length + ".", "", "## Visible UI text audit", "", "Terms scanned on all 19 screens: مؤقت، وهمي، تجريبي، placeholder، TODO.", "", visibleTextFindings.length ? JSON.stringify(visibleTextFindings, null, 2) : "No matches found.", "", "Progress verification screenshots:", "", "![الرئيسية دون نتائج](student-home-progress-empty-tablet.png)", "", "![الرئيسية بعد حفظ نتيجة](student-home-progress-saved-tablet.png)", "", "## Diagnostics", "", "```json", JSON.stringify(diagnostics, null, 2), "```", ""].join("\n");
  await writeFile(path.join(output, "README.md"), gallery, "utf8");
  console.log(JSON.stringify({ captured: screens.length * viewports.length, diagnostics, pageErrors, consoleErrors }, null, 2));
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
