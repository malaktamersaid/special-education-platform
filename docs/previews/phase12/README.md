# المرحلة 13 — نشاط حرف الميم

لقطات واختبارات Playwright باستخدام Chromium من production build.

GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/52412471958

الصور الفعلية مؤجلة؛ استُخدمت رموز موزة وبرتقالة مؤقتة في اختبار اللقطات مع التحقق من مسارات الصور المعتمدة.

## تابلت — 1024 × 768

![الخطوة الأولى — تابلت](meem-step1-tablet.png)

![الخطوة الثانية — تابلت](meem-step2-tablet.png)

![الخطوة الثالثة — تابلت](meem-step3-tablet.png)

![الإتمام — تابلت](meem-complete-tablet.png)

## موبايل — 390 × 844

![الخطوة الأولى — موبايل](meem-step1-mobile.png)

![الخطوة الثانية — موبايل](meem-step2-mobile.png)

![الخطوة الثالثة — موبايل](meem-step3-mobile.png)

![الإتمام — موبايل](meem-complete-mobile.png)

## الاختبارات الآلية

- خياران بالضبط في كل خطوة، واتجاه RTL.
- الخطأ يعرض تلميحاً ولا يخصم النجوم؛ الإجابة الصحيحة تنقل للخطوة التالية.
- الخطوة الثالثة تعرض ب ثم م بترتيب مختلف.
- ثلاث إجابات صحيحة تُكمل النشاط بثلاث نجوم.
- حفظ مستقل في localStorage: sinad.arabic.meem.lastResult.
- التحقق من مساري banana.webp وorange.webp وصورة الموزة الكبيرة؛ رموز مؤقتة مستخدمة في الاختبار فقط.
- أخطاء المتصفح وConsole: 0.
