# Phase 9 — Math activity: number two

Captured in GitHub Actions with Playwright and Chromium from the production build.

GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/51693408908

## Tablet — 1024 × 768

### Step 1
![Math step 1 tablet](math-two-step1-tablet.png)

### Step 2
![Math step 2 tablet](math-two-step2-tablet.png)

### Step 3
![Math step 3 tablet](math-two-step3-tablet.png)

### Completion
![Math completion tablet](math-two-complete-tablet.png)

## Mobile — 390 × 844

### Step 1
![Math step 1 mobile](math-two-step1-mobile.png)

### Step 2
![Math step 2 mobile](math-two-step2-mobile.png)

### Step 3
![Math step 3 mobile](math-two-step3-mobile.png)

### Completion
![Math completion mobile](math-two-complete-mobile.png)

## Automated checks

- Exactly two choices per step; large Arabic-Indic number ٢ is rendered as text.
- Wrong choices show a gentle hint and allow retry without losing stars.
- Three correct answers complete the activity with three stars.
- The existing one-apple WebP loads from its original path without copying it.
- The two-apples image uses the GitHub Pages Base Path. If uploaded, it must load with non-zero natural dimensions and hide its placeholder; until upload, the temporary symbol must remain visible.
- Result is saved in localStorage under sinad.math.two.lastResult.
- Browser and Console errors: 0.
