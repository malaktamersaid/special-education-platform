# حالة المشروع

## المشروع
منصة سِناد التعليمية — منصة تعليمية عربية لمدارس التربية الفكرية.

## المرحلة الحالية
المرحلة الرابعة – نشاط غسل اليدين مكتمل برمجياً واجتاز CI وPlaywright ونُشر على GitHub Pages؛ بانتظار مراجعة المستخدم النهائية.

## ما تم إنجازه
- اعتماد خطة المشروع والمعمارية.
- إنشاء مستودع GitHub خاص باسم `special-education-platform`.
- تجهيز React وTypeScript وVite وTailwind CSS v4.
- ضبط صفحة HTML على اللغة العربية واتجاه RTL.
- تفعيل GitHub Actions لتحديث ملف القفل عند تغيّر الاعتماديات، ثم تنفيذ `npm ci` وفحص TypeScript وبناء الإنتاج.
- إضافة Noto Sans Arabic محلياً عبر حزمة Fontsource `@fontsource/noto-sans-arabic@5.3.1`؛ ملفات WOFF2 تدخل ضمن حزمة Vite النهائية، مع تضمين ترخيص SIL OFL 1.1 في `public/fonts/OFL.txt`.
- بناء لوحة ألوان باستيل متوافقة مع الرموز اللونية المعتمدة.
- بناء أحجام تفاعلية متجاوبة مع الحفاظ على ارتفاع الأزرار الأساسية وبطاقات الاختيار وفق الحدود الدنيا المعتمدة.
- بناء المكونات المرئية الستة: `BigButton`, `VisualCard`, `AudioButton`, `StarReward`, `ProgressBar`, `FeedbackMessage`.
- إضافة أيقونات ورسومات SVG أصلية بسيطة وبأسلوب موحّد، دون الاعتماد على صور خارجية.
- بناء الشاشات الخمس التجريبية: دخول البالغين، اختيار الطالب، PIN أو اختيار صورة، الصفحة الرئيسية للطالب بأربع بطاقات، والهيكل العام للوحات البالغين.
- إضافة شريط معاينة للتنقل بين الشاشات الخمس.
- إضافة تنبيه ظاهر يوضح أن جميع البيانات افتراضية وليست بيانات طلاب حقيقية.

## القرارات المتفق عليها
- النسخة الأولى لمدرسة واحدة مع إبقاء التصميم قابلاً للتوسع مستقبلاً.
- Google Sign-In للمدير والمدرس وولي الأمر في مرحلة المصادقة المستقبلية فقط.
- دخول الطالب مستقبلاً من خلال ولي الأمر أو المدرس، ثم اختيار بطاقة الطالب وPIN أو صورة؛ PIN في هذه المرحلة محاكاة فقط وليس مصادقة.
- عدم تخزين PIN كنص صريح عند تنفيذ المصادقة الفعلية مستقبلاً.
- نتائج التدريب المنزلي التي يرسلها ولي الأمر تظهر له فوراً بحالة انتظار المراجعة، ولا تدخل التقارير الرسمية حتى اعتماد المدرس.
- دعم اعتماد المدرس لعدة نتائج دفعة واحدة.
- الاستضافة المعتمدة نهائياً: GitHub Pages عبر GitHub Actions، والنشر تلقائي عند كل Push إلى `main`.
- Firebase Hosting وVercel لم يعودا ضمن خطة الاستضافة. Firebase مؤجل لاستخدام Authentication وCloud Firestore فقط في مراحل لاحقة وبموافقة صريحة.
- لا توجد Cloud Functions في النسخة الأولى وفق القرار الحالي.
- المنهج التجريبي: الصف الأول الابتدائي، الفصل الدراسي الأول.
- الحروف أ، ب، م أولية مؤقتة، وغسل اليدين نشاط إضافي لحين مراجعة توزيع المنهج.
- جميع أنشطة النسخة الأولى باختيارين فقط.
- الصور المستقبلية ستكون رسومات أصلية أو أصولاً مجانية الترخيص بأسلوب بصري موحّد.
- شاشات هذه المرحلة واجهات تجريبية ببيانات افتراضية فقط؛ دون Firebase أو تسجيل دخول فعلي أو أنشطة تعليمية فعلية أو تقارير تفصيلية.

## الملفات التي أُنشئت
- `src/types/ui.ts`
- `src/styles/size-guardrails.css`
- `src/components/ui/Icon.tsx`
- `src/components/ui/BigButton.tsx`
- `src/components/ui/VisualCard.tsx`
- `src/components/ui/AudioButton.tsx`
- `src/components/ui/StarReward.tsx`
- `src/components/ui/ProgressBar.tsx`
- `src/components/ui/FeedbackMessage.tsx`
- `src/components/ui/DemoNotice.tsx`
- `src/components/ui/StudentAvatar.tsx`
- `src/features/auth/pages/AdultLoginPage.tsx`
- `src/features/student-access/StudentPickerPage.tsx`
- `src/features/student-access/StudentUnlockPage.tsx`
- `src/features/student/pages/StudentHomePage.tsx`
- `src/features/student/pages/HandwashingActivityPage.tsx`
- `src/features/adult-dashboard/AdultDashboardPage.tsx`
- `public/fonts/OFL.txt`

## الملفات التي عُدّلت
- `src/app/App.tsx`
- `src/main.tsx`
- `src/styles/globals.css`
- `src/styles/theme.css`
- `index.html`
- `package.json` (يتضمن أمر التقاط معاينات المرحلة الرابعة)
- `scripts/capture-phase4-previews.mjs`
- `package-lock.json` (تمت مزامنته تلقائياً عبر GitHub Actions)
- `.github/workflows/ci.yml`
- `README.md`
- `docs/PROJECT_STATE.md`

## ما يعمل فعلياً في المعاينة
- التنقل بين الشاشات الخمس عبر شريط المعاينة.
- تغيير الدور التجريبي بين مدير المدرسة والمعلم وولي الأمر.
- اختيار بطاقة طالب افتراضي.
- فتح شاشة الطالب باستخدام PIN تجريبي `1234` أو اختيار أيقونة صورة.
- التنقل في عناصر لوحة البالغين التجريبية وإظهار رسائل توضيحية.
- تشغيل نطق الترحيب العربي يدوياً عند الضغط على زر الصوت، إذا كان المتصفح يدعم Web Speech API.
- عرض المكونات المرئية والبطاقات والنجوم وشريط التقدم.

## ما هو تجريبي أو غير مفعّل
- لا توجد مصادقة Google أو جلسات مستخدم حقيقية.
- PIN والصورة لا يثبتان هوية الطالب؛ هما محاكاة للتنقل فقط.
- الأسماء والأرقام المعروضة افتراضية ولا تمثل طلاباً حقيقيين.
- بطاقة المهارات الحياتية تفتح نشاط غسل اليدين الفعلي؛ بطاقات اللغة العربية والرياضيات وبطاقات التواصل ما زالت واجهات فقط.
- نجوم وشريط التقدم الرئيسية أمثلة ثابتة؛ نشاط غسل اليدين يحسب نجوم المحاولة ويحفظ آخر نتيجة محلياً.
- عناصر لوحة البالغين لا تنفذ إدارة أو تقارير.
- لا يوجد Firebase Authentication أو Firestore أو حفظ سحابي. تُحفظ آخر نتيجة لنشاط غسل اليدين محلياً في localStorage فقط، دون بيانات تعريفية حقيقية.

## التحقق من البناء
- تمت مزامنة `package-lock.json` داخل GitHub Actions بعد إضافة حزمة الخط.
- نسخة الخط المقفلة في ملف القفل: `@fontsource/noto-sans-arabic@5.3.1`.
- التشغيل رقم 6 بعد تنفيذ المرحلة الثالثة: **نجاح**.
- `npm ci --no-audit --no-fund`: نجح.
- `npx tsc -b --pretty false`: نجح.
- `npm run build`: نجح.
- رابط التشغيل: https://github.com/malaktamersaid/special-education-platform/actions/runs/50681144309
- التشغيل رقم 10 بعد إضافة معاينة Playwright: **نجاح**؛ `npm ci` وفحص TypeScript وبناء الإنتاج والتقاط الصور وفحص التخطيط كلها اجتازت.
- نتيجة GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/50685098628
- تم التقاط 7 صور فعلية: 5 للتابلت (1024 × 768) و2 للموبايل (390 × 844)، مع تخزين الصور داخل المستودع.
- فحص Playwright: أخطاء الصفحة 0، أخطاء Console 0، ولا تحذيرات قص نص أو تجاوز أفقي أو انخفاض عن الحدود الدنيا.
- مراجعة بصرية فعلية: النصوص واضحة ولا يظهر قص أو تداخل. ملاحظة تحسين غير مانعة: بطاقات أقسام الطالب في التابلت تظهر 3 بطاقات في صف وبطاقة في صف تالٍ؛ يمكن إعادة توزيعها 2×2 في تحسين لاحق.

## الاستضافة والنشر
- قرار الاستضافة النهائي: GitHub Pages، والمستودع المقصود `malaktamersaid/special-education-platform`.
- رابط الموقع: https://malaktamersaid.github.io/special-education-platform/
- يتم البناء والنشر تلقائياً عبر GitHub Actions عند كل Push إلى `main`.
- إعداد Vite: `base: "/special-education-platform/"` لضمان صحة مسارات ملفات JavaScript وCSS والصور والخطوط.
- أمر البناء: `npm run build`؛ مجلد النشر: `dist`.
- دعم SPA: نسخ `dist/index.html` إلى `dist/404.html` حتى تُحمّل واجهة التطبيق عند تحديث المسارات المباشرة.
- يُضاف `.nojekyll` إلى مجلد النشر لتعطيل معالجة Jekyll.
- تم إيقاف إعداد Firebase Hosting وVercel؛ أزيل ملف `vercel.json`.
- Firebase مؤجل للمصادقة (Authentication) وCloud Firestore فقط، ولا يبدأ قبل موافقة المستخدم الصريحة.
- لا يتم إدخال بيانات طلاب حقيقية في النسخة التجريبية؛ البيانات المعروضة افتراضية فقط.
- إعداد GitHub Pages مفعل، وآخر نشر ناجح موثق ضمن تشغيل المرحلة الرابعة.


## طريقة المعاينة
- تُنتج اللقطات تلقائياً داخل GitHub Actions باستخدام Playwright وChromium؛ لا يلزم تشغيل أوامر على جهاز المستخدم.
- لا يحتاج هذا المسار إلى نشر الموقع علناً أو إعداد Firebase.
- الصور محفوظة في docs/previews/phase3/ ويعرضها [معرض المعاينة](previews/phase3/README.md) مباشرة على GitHub.

## لقطات المرحلة الثالثة — Playwright
- التشغيل: [GitHub Actions 50711914598](https://github.com/malaktamersaid/special-education-platform/actions/runs/50711914598).
- مقاس التابلت: 1024 × 768؛ مقاس الموبايل: 390 × 844؛ جميع الصور لقطات صفحة كاملة.
- Tablet — 1024 × 768 viewport (full-page captures):
  - [Adult login](previews/phase3/adult-login-tablet.png)
  - [Student picker](previews/phase3/student-picker-tablet.png)
  - [Student unlock — PIN](previews/phase3/student-unlock-pin-tablet.png)
  - [Student home](previews/phase3/student-home-tablet.png)
  - [Adult dashboard — school admin role](previews/phase3/adult-dashboard-tablet.png)
- Mobile — 390 × 844 viewport (full-page captures):
  - [Student picker](previews/phase3/student-picker-mobile.png)
  - [Student home](previews/phase3/student-home-mobile.png)
- أخطاء الصفحة في المتصفح: 0؛ أخطاء Console: 0.
- فحص التخطيط الآلي: لم يرصد تجاوزاً أفقياً أو نصاً مقصوصاً أو عناصر خارج إطار العرض.
- تعديلات المراجعة: شبكة الطالب ٢×٢، رسومات محسوسة أصلية، رأس مختصر للنجوم والتقدم، لوحة PIN مرئية، واختيار الطالب بلمسة واحدة.
- نظام الأرقام المعروض: الأرقام العربية الهندية (٠١٢٣٤٥٦٧٨٩) لاتساقها مع اتجاه الواجهة العربية ووضوحها للطفل؛ تُحوّل قيمة PIN داخلياً إلى الصيغة القياسية للتحقق التجريبي.
- المراجعة البصرية النهائية واعتماد المرحلة ما زالا بانتظار المستخدم.

## المشكلات المفتوحة
- الحصول على توزيع المنهج المعتمد من المدرسة لتثبيت ترتيب الوحدات والحروف والمهارات.
- مراجعة تجربة الواجهة على أجهزة المدرسة الفعلية (تابلت/موبايل) قبل اعتمادها نهائياً.
- تصميم واختبار قواعد Firestore قبل إدخال أي بيانات طلاب حقيقية.

## الخطوة التالية
مراجعة نشاط غسل اليدين المنشور واعتماده. لا تبدأ Firebase Authentication أو Firestore أو أنشطة أخرى قبل موافقة المستخدم الصريحة.

## المرحلة الرابعة — نشاط غسل اليدين
- أضيف نشاط متسلسل من خمس خطوات: تبليل اليدين، وضع الصابون، فرك اليدين، الشطف، والتجفيف.
- كل خطوة تعرض رسماً كبيراً أصلياً، سؤالاً نصياً قابلاً للنطق يدوياً، واختيارين مصورين فقط.
- الإجابة الصحيحة تمنح نجمة وتشجيعاً صوتياً هادئاً ثم تنتقل تلقائياً؛ الخطأ يعرض تلميحاً وإعادة المحاولة دون خصم.
- شاشة الإتمام تعرض النجوم وزري إعادة النشاط والعودة للرئيسية.
- تُحفظ آخر نتيجة في localStorage بالمفتاح `sinad.handwashing.lastResult` فقط؛ لا Firebase ولا خادم.
- مصادر الرسوم وتراخيصها (كلها SVG أصلية داخل `src/features/student/pages/HandwashingActivityPage.tsx`، من تصميم المشروع ولا تعتمد على أصول خارجية؛ الترخيص: عمل أصلي مملوك للمشروع):
  - الماء الجاري/الشطف: رسم صنبور وقطرات ماء أصلي.
  - الصابون: رسم عبوة صابون أصلي.
  - فرك اليدين: رسم يد مع خطوط حركة أصلية.
  - المنشفة/التجفيف: رسم منشفة أصلي.
  - التراب (الصورة المشتتة الخاطئة): رسم بقع تراب أصلي.
- الصور والاختبارات: [معرض لقطات المرحلة الرابعة](previews/phase4/README.md).
- GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/50709956069.
- أخطاء المتصفح وConsole: 0.
- تحقق Playwright: خياران في كل خطوة، خمس إجابات صحيحة تؤدي إلى خمس نجوم، وحفظ نتيجة محلية صحيح.
- رابط النشاط المباشر: https://malaktamersaid.github.io/special-education-platform/#/activities/handwashing

## المرحلة الرابعة — نشاط غسل اليدين
- أضيف نشاط متسلسل من خمس خطوات: تبليل اليدين، وضع الصابون، فرك اليدين، الشطف، والتجفيف.
- كل خطوة تعرض رسماً كبيراً أصلياً، سؤالاً نصياً قابلاً للنطق يدوياً، واختيارين مصورين فقط.
- الإجابة الصحيحة تمنح نجمة وتشجيعاً صوتياً هادئاً ثم تنتقل تلقائياً؛ الخطأ يعرض تلميحاً وإعادة المحاولة دون خصم.
- شاشة الإتمام تعرض النجوم وزري إعادة النشاط والعودة للرئيسية.
- تُحفظ آخر نتيجة في localStorage بالمفتاح `sinad.handwashing.lastResult` فقط؛ لا Firebase ولا خادم.
- الرسوم SVG أصلية أنشئت داخل المشروع؛ المصدر: ملفات المكوّن نفسها، الترخيص: عمل أصلي للمشروع (لا توجد أصول خارجية أو تراخيص صور طرف ثالث).
- الصور والاختبارات: [معرض لقطات المرحلة الرابعة](previews/phase4/README.md).
- GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/50710121456.
- أخطاء المتصفح وConsole: 0.
- تحقق Playwright: خياران في كل خطوة، خمس إجابات صحيحة تؤدي إلى خمس نجوم، وحفظ نتيجة محلية صحيح.
- رابط النشاط المباشر: https://malaktamersaid.github.io/special-education-platform/#/activities/handwashing

## المرحلة الرابعة — نشاط غسل اليدين
- أضيف نشاط متسلسل من خمس خطوات: تبليل اليدين، وضع الصابون، فرك اليدين، الشطف، والتجفيف.
- كل خطوة تعرض رسماً كبيراً أصلياً، سؤالاً نصياً قابلاً للنطق يدوياً، واختيارين مصورين فقط.
- الإجابة الصحيحة تمنح نجمة وتشجيعاً صوتياً هادئاً ثم تنتقل تلقائياً؛ الخطأ يعرض تلميحاً وإعادة المحاولة دون خصم.
- شاشة الإتمام تعرض النجوم وزري إعادة النشاط والعودة للرئيسية.
- تُحفظ آخر نتيجة في localStorage بالمفتاح `sinad.handwashing.lastResult` فقط؛ لا Firebase ولا خادم.
- الرسوم SVG أصلية أنشئت داخل المشروع؛ المصدر: ملفات المكوّن نفسها، الترخيص: عمل أصلي للمشروع (لا توجد أصول خارجية أو تراخيص صور طرف ثالث).
- الصور والاختبارات: [معرض لقطات المرحلة الرابعة](previews/phase4/README.md).
- GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/50711914598.
- أخطاء المتصفح وConsole: 0.
- تحقق Playwright: خياران في كل خطوة، خمس إجابات صحيحة تؤدي إلى خمس نجوم، وحفظ نتيجة محلية صحيح.
- رابط النشاط المباشر: https://malaktamersaid.github.io/special-education-platform/#/activities/handwashing
