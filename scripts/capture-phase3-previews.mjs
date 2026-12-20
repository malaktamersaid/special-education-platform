import { spawn } from "node:child_process";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import path from "node:path";
import process from "node:process";
import { chromium } from "playwright";

const baseUrl = "http://127.0.0.1:4173";
const outputDirectory = path.resolve("docs/previews/phase3");
const tabletViewport = { width: 1024, height: 768 };
const mobileViewport = { width: 390, height: 844 };
const diagnostics = [];
const pageErrors = [];
const consoleErrors = [];

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function waitForServer(url, child) {
  const deadline = Date.now() + 45_000;
  let lastError = "The Vite preview server did not respond.";

  while (Date.now() < deadline) {
    if (child.exitCode !== null) {
      throw new Error("The Vite preview server exited before becoming ready.");
    }

    try {
      const response = await fetch(url);
      if (response.ok) return;
      lastError = `Vite returned HTTP ${response.status}.`;
    } catch (error) {
      lastError = error instanceof Error ? error.message : String(error);
    }

    await delay(500);
  }

  throw new Error(`Timed out waiting for Vite: ${lastError}`);
}

async function preparePage(page) {
  page.on("pageerror", (error) => pageErrors.push(error.message));
  page.on("console", (message) => {
    if (message.type() === "error") consoleErrors.push(message.text());
  });

  await page.goto(baseUrl, { waitUntil: "networkidle" });
  await page.evaluate(async () => {
    await document.fonts.ready;
  });
}

async function auditPage(page, name, expectedMinimums = {}) {
  const audit = await page.evaluate(() => {
    const viewportWidth = window.innerWidth;
    const documentWidth = document.documentElement.scrollWidth;
    const clippedText = [];
    const outsideViewport = [];

    for (const element of document.querySelectorAll("body *")) {
      if (element.closest(".preview-navigation") || element.classList.contains("sr-only")) {
        continue;
      }

      const style = getComputedStyle(element);
      if (style.display === "none" || style.visibility === "hidden") continue;

      const text = (element.innerText || "").trim();
      if (text && (style.overflowX === "hidden" || style.overflowY === "hidden" ||
          style.overflowX === "clip" || style.overflowY === "clip")) {
        if (element.scrollWidth > element.clientWidth + 2 ||
            element.scrollHeight > element.clientHeight + 2) {
          clippedText.push({
            element: element.tagName.toLowerCase(),
            className: String(element.className?.baseVal ?? element.className ?? "").slice(0, 90),
            text: text.slice(0, 90),
          });
        }
      }

      const rect = element.getBoundingClientRect();
      if (rect.width > 0 && (rect.left < -1 || rect.right > viewportWidth + 1)) {
        outsideViewport.push({
          element: element.tagName.toLowerCase(),
          className: String(element.className?.baseVal ?? element.className ?? "").slice(0, 90),
          left: Math.round(rect.left),
          right: Math.round(rect.right),
        });
      }
    }

    const minHeight = (selector) => {
      const elements = [...document.querySelectorAll(selector)];
      return elements.length ? Math.min(...elements.map((item) => item.getBoundingClientRect().height)) : null;
    };

    return {
      viewportWidth,
      documentWidth,
      pageHeight: document.documentElement.scrollHeight,
      fontLoaded: document.fonts.check('18px "Noto Sans Arabic"'),
      clippedText,
      outsideViewport,
      minimumHeights: {
        studentChoice: minHeight(".student-choice"),
        visualCard: minHeight(".visual-card"),
        bigButton: minHeight(".big-button"),
        audioButton: minHeight(".audio-button"),
      },
      cardCount: document.querySelectorAll(".student-choice, .visual-card").length,
    };
  });

  const warnings = [];
  if (audit.documentWidth > audit.viewportWidth + 1) {
    warnings.push(`document horizontal overflow ${audit.documentWidth}px > ${audit.viewportWidth}px`);
  }
  if (audit.clippedText.length) {
    warnings.push(`${audit.clippedText.length} element(s) with possible clipped text`);
  }
  if (audit.outsideViewport.length) {
    warnings.push(`${audit.outsideViewport.length} element(s) extend beyond the viewport`);
  }
  if (!audit.fontLoaded) warnings.push("Noto Sans Arabic font was not confirmed as loaded.");

  for (const [key, expected] of Object.entries(expectedMinimums)) {
    const actual = audit.minimumHeights[key];
    if (actual !== null && actual < expected - 1) {
      warnings.push(`${key} minimum height is ${actual}px; expected at least ${expected}px`);
    }
  }

  diagnostics.push({ name, ...audit, warnings });
}

async function capture(page, nav, index, selector, fileName, label, minimums = {}) {
  await nav.locator("button").nth(index).click();
  await page.locator(selector).waitFor({ state: "visible" });
  await delay(150);
  await page.evaluate(async () => {
    await document.fonts.ready;
  });

  await auditPage(page, label, minimums);
  await page.screenshot({
    path: path.join(outputDirectory, fileName),
    fullPage: true,
    animations: "disabled",
  });
}

const server = spawn(
  process.execPath,
  ["node_modules/vite/bin/vite.js", "preview", "--host", "127.0.0.1"],
  { stdio: "inherit" },
);

let browser;
try {
  await mkdir(outputDirectory, { recursive: true });
  await waitForServer(baseUrl, server);

  browser = await chromium.launch({ headless: true });
  const tabletContext = await browser.newContext({
    viewport: tabletViewport,
    deviceScaleFactor: 1,
    locale: "ar-EG",
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  const tabletPage = await tabletContext.newPage();
  await preparePage(tabletPage);
  const tabletNav = tabletPage.locator('nav[aria-label="التنقل بين شاشات المعاينة"]');

  await capture(tabletPage, tabletNav, 0, ".login-layout",
    "adult-login-tablet.png", "Adult login — tablet");
  await capture(tabletPage, tabletNav, 1, ".flow-page",
    "student-picker-tablet.png", "Student picker — tablet", { studentChoice: 280 });
  await capture(tabletPage, tabletNav, 2, ".unlock-page",
    "student-unlock-pin-tablet.png", "Student unlock PIN — tablet", { bigButton: 72 });
  const tabletKeyCount = await tabletPage.locator(".pin-key").count();
  if (tabletKeyCount !== 12) throw new Error(`PIN keypad should contain 12 keys; found ${tabletKeyCount}.`);
  await capture(tabletPage, tabletNav, 3, ".student-home",
    "student-home-tablet.png", "Student home — tablet", { visualCard: 176, audioButton: 64, bigButton: 72 });
  await tabletNav.locator("button").nth(4).click();
  await tabletPage.locator(".adult-dashboard").waitFor({ state: "visible" });
  await tabletPage.locator(".role-switch").getByRole("button", { name: "مدير المدرسة" }).click();
  await delay(150);
  await auditPage(tabletPage, "Adult dashboard — tablet admin role", { visualCard: 176, bigButton: 72 });
  await tabletPage.screenshot({
    path: path.join(outputDirectory, "adult-dashboard-tablet.png"),
    fullPage: true,
    animations: "disabled",
  });

  const mobileContext = await browser.newContext({
    viewport: mobileViewport,
    deviceScaleFactor: 1,
    locale: "ar-EG",
    colorScheme: "light",
    reducedMotion: "reduce",
  });
  const mobilePage = await mobileContext.newPage();
  await preparePage(mobilePage);
  const mobileNav = mobilePage.locator('nav[aria-label="التنقل بين شاشات المعاينة"]');

  await mobileNav.locator("button").nth(1).click();
  await mobilePage.locator(".flow-page").waitFor({ state: "visible" });
  const pickerHideStyle = await mobilePage.addStyleTag({
    content: ".preview-navigation { display: none !important; }",
  });
  await auditPage(mobilePage, "Student picker — mobile", { studentChoice: 280 });
  await mobilePage.screenshot({
    path: path.join(outputDirectory, "student-picker-mobile.png"),
    fullPage: true,
    animations: "disabled",
  });

  await pickerHideStyle.evaluate((element) => element.remove());
  await mobileNav.locator("button").nth(3).click();
  await mobilePage.locator(".student-home").waitFor({ state: "visible" });
  const mobileGridColumns = await mobilePage.locator(".student-section-grid").evaluate((element) => getComputedStyle(element).gridTemplateColumns.split(" ").length);
  if (mobileGridColumns !== 2) throw new Error(`Student home mobile grid should have 2 columns; found ${mobileGridColumns}.`);
  await mobilePage.addStyleTag({
    content: ".preview-navigation { display: none !important; }",
  });
  await auditPage(mobilePage, "Student home — mobile", { visualCard: 176, audioButton: 64, bigButton: 72 });
  await mobilePage.screenshot({
    path: path.join(outputDirectory, "student-home-mobile.png"),
    fullPage: true,
    animations: "disabled",
  });

  if (pageErrors.length) {
    throw new Error(`Browser page errors:\n${pageErrors.join("\n")}`);
  }

  const runId = process.env.GITHUB_RUN_ID ?? "local";
  const repository = process.env.GITHUB_REPOSITORY ?? "malaktamersaid/special-education-platform";
  const serverUrl = process.env.GITHUB_SERVER_URL ?? "https://github.com";
  const runUrl = runId === "local" ? "not available outside GitHub Actions" :
    `${serverUrl}/${repository}/actions/runs/${runId}`;

  const fileGroups = [
    {
      heading: "Tablet — 1024 × 768 viewport (full-page captures)",
      files: [
        ["adult-login-tablet.png", "Adult login"],
        ["student-picker-tablet.png", "Student picker"],
        ["student-unlock-pin-tablet.png", "Student unlock — PIN"],
        ["student-home-tablet.png", "Student home"],
        ["adult-dashboard-tablet.png", "Adult dashboard — school admin role"],
      ],
    },
    {
      heading: "Mobile — 390 × 844 viewport (full-page captures)",
      files: [
        ["student-picker-mobile.png", "Student picker"],
        ["student-home-mobile.png", "Student home"],
      ],
    },
  ];

  const warningLines = diagnostics.flatMap((item) =>
    item.warnings.map((warning) => `- ${item.name}: ${warning}`),
  );

  const gallery = [
    "# Phase 3 — UI preview gallery",
    "",
    "Captured automatically in GitHub Actions with Playwright 1.66.1 and Chromium.",
    "The screenshots are full-page captures at the listed viewport sizes; the site is not deployed publicly.",
    "",
    `Workflow run: ${runUrl}`,
    "",
    ...fileGroups.flatMap((group) => [
      `## ${group.heading}`,
      "",
      ...group.files.flatMap(([file, title]) => [
        `### ${title}`,
        "",
        `![${title}](${file})`,
        "",
        `[Open original image](${file})`,
        "",
      ]),
    ]),
    "## Automated layout checks",
    "",
    "Minimums checked: student choice cards 280px; visual cards 176px; primary buttons 72px; audio button 64px.",
    "",
    warningLines.length ? warningLines.join("\n") : "No horizontal overflow, clipped text, or viewport-edge warnings were detected by the automated layout scan.",
    "",
    `Browser page errors: ${pageErrors.length}. Console errors: ${consoleErrors.length}.`,
    "",
  ].join("\n");

  await writeFile(path.join(outputDirectory, "README.md"), gallery, "utf8");

  const statePath = path.resolve("docs/PROJECT_STATE.md");
  let state = await readFile(statePath, "utf8");
  const stateSection = [
    "## طريقة المعاينة",
    "- تُنتج اللقطات تلقائياً داخل GitHub Actions باستخدام Playwright وChromium؛ لا يلزم تشغيل أوامر على جهاز المستخدم.",
    "- لا يحتاج هذا المسار إلى نشر الموقع علناً أو إعداد Firebase.",
    "- الصور محفوظة في docs/previews/phase3/ ويعرضها [معرض المعاينة](previews/phase3/README.md) مباشرة على GitHub.",
    "",
    "## لقطات المرحلة الثالثة — Playwright",
    `- التشغيل: [GitHub Actions ${runId}](${runUrl}).`,
    "- مقاس التابلت: 1024 × 768؛ مقاس الموبايل: 390 × 844؛ جميع الصور لقطات صفحة كاملة.",
    ...fileGroups.flatMap((group) => [
      `- ${group.heading}:`,
      ...group.files.map(([file, title]) =>
        `  - [${title}](previews/phase3/${file})`),
    ]),
    `- أخطاء الصفحة في المتصفح: ${pageErrors.length}؛ أخطاء Console: ${consoleErrors.length}.`,
    warningLines.length
      ? `- ملاحظات فحص التخطيط الآلي:\n${warningLines.map((line) => `  ${line}`).join("\n")}`
      : "- فحص التخطيط الآلي: لم يرصد تجاوزاً أفقياً أو نصاً مقصوصاً أو عناصر خارج إطار العرض.",
    "- المراجعة البصرية النهائية واعتماد المرحلة ما زالا بانتظار المستخدم.",
    "",
  ].join("\n");

  if (state.includes("## طريقة المعاينة")) {
    state = state.replace(/## طريقة المعاينة[\s\S]*?(?=## المشكلات المفتوحة)/, `${stateSection}\n`);
  } else if (state.includes("## المشكلات المفتوحة")) {
    state = state.replace("## المشكلات المفتوحة", `${stateSection}\n## المشكلات المفتوحة`);
  } else {
    state += `\n${stateSection}`;
  }
  await writeFile(statePath, state, "utf8");

  console.log(`Captured ${fileGroups.reduce((count, group) => count + group.files.length, 0)} screenshots.`);
  console.log(JSON.stringify({ runUrl, diagnostics, pageErrors, consoleErrors }, null, 2));

  await mobileContext.close();
  await tabletContext.close();
} finally {
  if (browser) await browser.close();
  server.kill("SIGTERM");
}
