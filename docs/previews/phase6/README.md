# Phase 6 — Arabic letter Alif activity

Captured in GitHub Actions with Playwright and Chromium from the production build.

GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/51693710958

## Tablet — 1024 × 768

### Step 1
![Alif step 1 tablet](alf-step1-tablet.png)

### Step 2
![Alif step 2 tablet](alf-step2-tablet.png)

### Step 3
![Alif step 3 tablet](alf-step3-tablet.png)

### Completion
![Alif completion tablet](alf-complete-tablet.png)

## Mobile — 390 × 844

### Step 1
![Alif step 1 mobile](alf-step1-mobile.png)

### Step 2
![Alif step 2 mobile](alf-step2-mobile.png)

### Step 3
![Alif step 3 mobile](alf-step3-mobile.png)

### Completion
![Alif completion mobile](alf-complete-mobile.png)

## Automated checks

- Exactly two choices per step; Arabic letter forms are rendered as text.
- Wrong choices show a gentle hint and allow retry without losing stars.
- Three correct answers complete the activity with three stars.
- Lion WebP is rendered and verified as loaded from public/assets/arabic/alf/lion.webp under the GitHub Pages Base Path; the existing handwashing ball WebP is reused.
- Result is saved in localStorage under sinad.alf.lastResult.
- Browser and Console errors: 0.
