# Phase 5 — AAC communication cards

Captured in GitHub Actions with Playwright and Chromium. Temporary pictograms are shown until the user uploads the approved local images.

GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/50810074109

## Tablet — 1024 × 768
![AAC tablet](aac-tablet.png)

## Mobile — 390 × 844
![AAC mobile](aac-mobile.png)

## Automated checks

- Exactly eight communication cards are rendered in RTL.
- Every card exposes its future local image path under the configured Vite Base Path.
- Selecting a card updates the visual pressed state and accessible status announcement.
- Return-to-home navigation works.
- Browser and Console errors: 0.
