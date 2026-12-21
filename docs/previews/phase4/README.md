# Phase 4 — Handwashing activity previews

Approved user-provided WebP illustrations stored locally in `public/assets/handwashing/`; no external image URLs.

GitHub Actions run: https://github.com/malaktamersaid/special-education-platform/actions/runs/50804429841

## Tablet — 1024 × 768

### Activity step
![Tablet activity](handwashing-step-tablet.png)

### Completion
![Tablet completion](handwashing-complete-tablet.png)

## Mobile — 390 × 844

### Activity step
![Mobile activity](handwashing-step-mobile.png)

### Completion
![Mobile completion](handwashing-complete-mobile.png)

## Automated checks

- All nine expected local WebP assets render successfully across the five steps and completion screen.
- Images load from the configured `/special-education-platform/` Base Path.
- Exactly two picture choices per step.
- All five correct choices complete the activity and award five stars.
- Result persisted to localStorage with five stars and five steps.
- Browser and Console errors: 0.
