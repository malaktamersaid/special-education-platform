# Phase 5 — AAC communication cards

Captured in GitHub Actions with Playwright and Chromium. The eight approved local WebP images are loaded from the production build using the configured Vite Base Path.

GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/51647912265

## Tablet — 1024 × 768
![AAC tablet](aac-tablet.png)

## Mobile — 390 × 844
![AAC mobile](aac-mobile.png)

## Automated checks

- Exactly eight communication cards are rendered in RTL.
- All eight local WebP images load successfully from the production preview under the configured Vite Base Path (naturalWidth and naturalHeight greater than zero).
- Selecting a card updates the visual pressed state and accessible status announcement.
- Return-to-home navigation works.
- Browser and Console errors: 0.
