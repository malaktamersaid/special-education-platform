# المرحلة 14 — نشاط الرقم ٣

Playwright production captures: tablet 1024×768 and mobile 390×844.

Workflow: https://github.com/malaktamersaid/special-education-platform/actions/runs/52406721819

Three-apples image reused from assets/math/one/three-apples.webp. Two-apples remains deferred; test supplies temporary SVG for its path.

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
- Existing three-apples file loads; deferred two-apples URL is verified using a temporary test SVG.
- Step 3 order is ٢ then ٣.
- Three stars and independent localStorage key sinad.math.three.lastResult.
- Math picker has three cards and opens number three.
- Browser/Console errors: 0
