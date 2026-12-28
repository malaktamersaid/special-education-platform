# Phase 11 — Teeth brushing activity

Captured from the production build using Playwright and Chromium.

GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/52412471958

## Life skills picker

![Life skills picker — tablet](life-skills-picker-tablet.png)

![Life skills picker — mobile](life-skills-picker-mobile.png)

## Teeth brushing steps — tablet
![Step 1 — tablet](teeth-step-1-tablet.png)
![Step 2 — tablet](teeth-step-2-tablet.png)
![Step 3 — tablet](teeth-step-3-tablet.png)
![Step 4 — tablet](teeth-step-4-tablet.png)

## Teeth brushing steps — mobile
![Step 1 — mobile](teeth-step-1-mobile.png)
![Step 2 — mobile](teeth-step-2-mobile.png)
![Step 3 — mobile](teeth-step-3-mobile.png)
![Step 4 — mobile](teeth-step-4-mobile.png)

## Completion

![Completion — tablet](teeth-complete-tablet.png)

![Completion — mobile](teeth-complete-mobile.png)

## Automated checks

- Life skills picker contains exactly three cards: handwashing, teeth brushing, and school bag; the school bag card opens its activity.
- The four steps appear in the requested order, each with exactly two choices.
- Wrong answer shows a gentle hint and permits retry; correct answers award four stars and save to sinad.teeth.lastResult.
- All four image paths use /special-education-platform/assets/teeth/ and temporary fallbacks remain visible until each file loads.
- If no image files have been uploaded yet, temporary fallbacks are verified; if any image is present, all four must load successfully and hide their fallbacks.
- Browser/Console errors: 0.
