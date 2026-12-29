# Phase 10 — Activity selection pages

Captured with Playwright and Chromium from the production build.

GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/52422501623

## Math — Tablet 1024 × 768

![Math picker tablet](math-picker-tablet.png)

## Arabic — Tablet 1024 × 768

![Arabic picker tablet](arabic-picker-tablet.png)

## Math — Mobile 390 × 844

![Math picker mobile](math-picker-mobile.png)

## Arabic — Mobile 390 × 844

![Arabic picker mobile](arabic-picker-mobile.png)

## Automated checks

- The Math picker shows three large, touch-friendly cards; the Arabic picker shows four.
- Math cards open the existing number 1, number 2, and number 3 activities; Arabic cards open the Alif, Baa, Meem, and Seen activities; the Meem card is explicitly tested.
- Both pages render RTL and the back button returns to the student home.
- Browser and Console errors: 0.
