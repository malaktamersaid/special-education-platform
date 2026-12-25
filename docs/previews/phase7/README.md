# Phase 7 — Math activity: number one

Captured in GitHub Actions with Playwright and Chromium from the production build.

GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/51700111687

## Tablet — 1024 × 768

### Step 1
![Math step 1 tablet](math-one-step1-tablet.png)

### Step 2
![Math step 2 tablet](math-one-step2-tablet.png)

### Step 3
![Math step 3 tablet](math-one-step3-tablet.png)

### Completion
![Math completion tablet](math-one-complete-tablet.png)

## Mobile — 390 × 844

### Step 1
![Math step 1 mobile](math-one-step1-mobile.png)

### Step 2
![Math step 2 mobile](math-one-step2-mobile.png)

### Step 3
![Math step 3 mobile](math-one-step3-mobile.png)

### Completion
![Math completion mobile](math-one-complete-mobile.png)

## Automated checks

- Exactly two choices per step; Arabic-Indic digits are rendered as large text.
- Wrong choices show a gentle hint and allow retry without losing stars.
- Three correct answers complete the activity with three stars.
- Both user-provided apple WebP files load with non-zero natural dimensions in the production preview under the GitHub Pages Base Path; the large step illustration also uses the single-apple image.
- Result is saved in localStorage under sinad.math.one.lastResult.
- Browser and Console errors: 0.
