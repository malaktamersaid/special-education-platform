# Phase 10 — Activity selection pages

Captured with Playwright and Chromium from the production build.

GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/51700111687

## Math — Tablet 1024 × 768

![Math picker tablet](math-picker-tablet.png)

## Arabic — Tablet 1024 × 768

![Arabic picker tablet](arabic-picker-tablet.png)

## Math — Mobile 390 × 844

![Math picker mobile](math-picker-mobile.png)

## Arabic — Mobile 390 × 844

![Arabic picker mobile](arabic-picker-mobile.png)

## Automated checks

- Both section pages show exactly two large, touch-friendly activity cards.
- Math cards open the existing number 1 and number 2 activities; Arabic cards open the existing Alif and Baa activities.
- Both pages render RTL and the back button returns to the student home.
- Browser and Console errors: 0.
