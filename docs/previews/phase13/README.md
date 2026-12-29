# المرحلة 14 — نشاط الرقم ٣

Playwright production captures: tablet 1024×768 and mobile 390×844.

Workflow: https://github.com/malaktamersaid/special-education-platform/actions/runs/52556339734

Both apple images are real files in main and must load with non-zero natural dimensions; no temporary symbols are used.

## Tablet

![Step 1](math-three-step1-tablet.png)

![Step 2](math-three-step2-tablet.png)

![Step 3](math-three-step3-tablet.png)

![Complete](math-three-complete-tablet.png)

## Mobile

![Step 1](math-three-step1-mobile.png)

![Step 2](math-three-step2-mobile.png)

![Step 3](math-three-step3-mobile.png)

![Complete](math-three-complete-mobile.png)

## Checks

- Two choices per step; RTL and large text number ٣.
- Gentle retry without star deduction; correct answer earns a star.
- Existing three-apples file loads; existing two-apples file loads as an actual image; no emoji fallback is present.
- Step 3 order is ٢ then ٣.
- Three stars and independent localStorage key sinad.math.three.lastResult.
- Math picker has three cards and opens number three.
- Browser/Console errors: 0
