# حالة المشروع — منصة سِناد التعليمية

آخر تحديث: 2026-12-24
المستودع: https://github.com/malaktamersaid/special-education-platform
النشر: https://malaktamersaid.github.io/special-education-platform/

## الحالة الحالية
- المرحلة السابعة — رياضيات، النشاط رقم ١: نُفّذ النشاط وربط بالصفحة الرئيسية، ويخضع الآن لاختبارات CI ولقطات Playwright. رقم ١ اختيار تجريبي مؤقت حتى مراجعة توزيع المنهج الرسمي.
- الصور الخاصة بخطوة التفاحة لم يرفعها المستخدم بعد؛ مسارات الرفع المطلوبة موضحة أدناه.
- لا Firebase ولا مصادقة فعلية ولا تخزين سحابي.

## البنية والقرارات الثابتة
- React + Vite + TypeScript + Tailwind CSS v4.
- RTL، واجهة عربية، Noto Sans Arabic محلياً، ألوان باستيل هادئة، وتصميم متجاوب.
- GitHub Pages عبر GitHub Actions؛ Base Path هو `/special-education-platform/`.
- الأصول محلية تحت `public/assets/` ولا تستخدم روابط صور خارجية.
- الصوت البشري مؤجل إلى ما بعد اكتمال المنصة؛ Web Speech API مؤقت بصوت المتصفح `ar-EG`، دون تشغيل تلقائي.
- نتائج الأنشطة التعليمية تحفظ محلياً في `localStorage` فقط.
- لا تبدأ Firebase أو أي نشاط إضافي خارج نطاق المرحلة المصرح بها.

## الشاشات الأساسية
الشاشات الخمس التجريبية متاحة من شريط «معاينة الشاشات» في الصفحة الرئيسية:
1. دخول البالغين.
2. اختيار الطالب.
3. فتح الطالب عبر PIN أو اختيار صورة.
4. الصفحة الرئيسية للطالب.
5. لوحة البالغين التجريبية.
الرابط: https://malaktamersaid.github.io/special-education-platform/
المعاينات: [معرض المرحلة الثالثة](previews/phase3/README.md).

بيانات الطلاب وPIN التجريبي `1234` افتراضية؛ لوحة البالغين واجهة تجريبية مشتركة وليست لوحة تشغيلية، ولا توجد حسابات أو جلسات أو صلاحيات فعلية.

## أقسام الصفحة الرئيسية
- مهارات حياتية: نشاط غسل اليدين.
- لغة عربية: نشاط حرف الألف.
- رياضيات: نشاط الرقم ١.
- بطاقات التواصل: شاشة AAC.

## الأنشطة

### المرحلة الرابعة — غسل اليدين
- الرابط: https://malaktamersaid.github.io/special-education-platform/#/activities/handwashing
- خمس خطوات، خياران لكل خطوة، تشجيع ونجوم، تلميح لطيف وإعادة محاولة، شاشة إتمام وحفظ محلي.
- الصور التسع موجودة ومستخدمة في `public/assets/handwashing/`.
- النتيجة: `sinad.handwashing.lastResult`.
- المعاينات: [معرض المرحلة الرابعة](previews/phase4/README.md).
- التنفيذ منشور؛ الاعتماد النهائي من المستخدم غير مثبت.

### المرحلة الخامسة — بطاقات التواصل AAC
- الرابط: https://malaktamersaid.github.io/special-education-platform/#/aac
- ثماني بطاقات تواصل؛ لا إجابات صحيحة/خاطئة أو نجوم أو تقييم أو حفظ نتيجة.
- الصور الثماني موجودة ومستخدمة في `public/assets/aac/`.
- المعاينات: [معرض المرحلة الخامسة](previews/phase5/README.md).
- اعتمد المستخدم المرحلة الخامسة.

### المرحلة السادسة — حرف الألف
- الرابط: https://malaktamersaid.github.io/special-education-platform/#/activities/arabic/alf
- ثلاث خطوات، خياران في كل خطوة، وصورة الأسد والكرة مربوطتان؛ الحروف نص كبير.
- النتيجة: `sinad.alf.lastResult`.
- حرف الألف اختيار تجريبي مؤقت حتى مراجعة توزيع المنهج الرسمي.
- المعاينات: [معرض المرحلة السادسة](previews/phase6/README.md).
- التنفيذ منشور ومختبر؛ بانتظار مراجعة المستخدم واعتماده.

### المرحلة السابعة — رياضيات، النشاط رقم ١
- الرابط المباشر: https://malaktamersaid.github.io/special-education-platform/#/activities/math/one
- ثلاث خطوات: اختيار الرقم ١ من رقمين كبيرين، اختيار صورة تفاحة واحدة من صورتي تفاحة واحدة وثلاث تفاحات، ثم اختيار الرقم ١ بموضع مختلف.
- خياران فقط بكل خطوة؛ تشجيع فوري، تلميح لطيف دون عقاب أو خسارة نجوم، ثلاث نجوم عند الإتمام، وإعادة اللعب والعودة للرئيسية.
- الأرقام العربية الهندية تعرض كنص كبير، لا كصور.
- النتيجة تحفظ في `sinad.math.one.lastResult`.
- النطق مؤقت عبر Web Speech API؛ عبارات النشاط أضيفت إلى سجل الصوت.
- رقم ١ اختيار مؤقت حتى مراجعة توزيع المنهج الرسمي.
- مسارات الصور التي ينتظر رفعها المستخدم بالاسم الدقيق:
  - `public/assets/math/one/one-apple.webp`
  - `public/assets/math/one/three-apples.webp`
- مجلد الرفع: [public/assets/math/one](../tree/main/public/assets/math/one).
- قبل رفع الصورتين تظهر رموز تفاح مؤقتة داخل أماكن الصور؛ بعد رفعهما سيعرض النشاط الصور المحلية.
- معاينات Playwright: [معرض المرحلة السابعة](previews/phase7/README.md) (يُنشأ في تشغيل CI).

## الأصول والصوت
- غسل اليدين: ٩ صور؛ AAC: ٨ صور؛ حرف الألف: الأسد موجود والكرة يعاد استخدامها؛ رياضيات: صورتا التفاح أعلاه بانتظار رفع المستخدم.
- لا توجد تسجيلات صوت بشرية فعلية. `docs/AUDIO_SCRIPT.md` يحتوي ٤٠ عبارة مقترحة: غسل اليدين ١٤، AAC عدد ٨، حرف الألف ٩، والرياضيات ٩.
- يجب إضافة عبارات أي نشاط أو شاشة جديدة إلى سجل الصوت في نفس التعديل.

## الاعتمادات وما لم يبدأ
- المرحلة الثالثة: معتمدة من المستخدم.
- المرحلة الرابعة: منفذة ومنشورة؛ الاعتماد النهائي غير مثبت.
- المرحلة الخامسة: معتمدة من المستخدم.
- المرحلة السادسة: بانتظار مراجعة المستخدم واعتماده.
- المرحلة السابعة: تنفيذ النشاط رقم ١ فقط ضمن النطاق الحالي؛ لا أنشطة رياضيات أخرى بدأت.
- Firebase Authentication وCloud Firestore والدخول الحقيقي وإدارة الطلاب واللوحات التشغيلية والتقارير والتسجيلات البشرية: لم تبدأ/مؤجلة.

## التحقق والمعاينة
- تُلتقط صور التابلت 1024×768 والموبايل 390×844 عبر Playwright وChromium داخل GitHub Actions من نسخة production build.
- نتائج CI والنشر لهذه النسخة تُوثّق بعد انتهاء التشغيل؛ لا يُعد الكود منشوراً حتى نجاح GitHub Pages.

## طريقة المعاينة
- تُنتج اللقطات تلقائياً داخل GitHub Actions باستخدام Playwright وChromium؛ لا يلزم تشغيل أوامر على جهاز المستخدم.
- لا يحتاج هذا المسار إلى نشر الموقع علناً أو إعداد Firebase.
- الصور محفوظة في docs/previews/phase3/ ويعرضها [معرض المعاينة](previews/phase3/README.md) مباشرة على GitHub.

## لقطات المرحلة الثالثة — Playwright
- التشغيل: [GitHub Actions 51647503739](https://github.com/malaktamersaid/special-education-platform/actions/runs/51647503739).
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


## المرحلة الخامسة — بطاقات التواصل AAC
- أضيف قسم مستقل لبطاقات التواصل الثماني: أريد ماء، أريد أن آكل، أريد الحمام، أحتاج مساعدة، أنا سعيد، أنا متعب، نعم، لا.
- لا توجد إجابات صحيحة أو خاطئة أو نجوم أو تقييم أو حفظ نتائج؛ الضغط ينطق العبارة عبر Web Speech API مؤقتاً ويبرز البطاقة لحظياً.
- استُبدلت الرموز المؤقتة بالصور المحلية الثماني التي رفعها المستخدم إلى `public/assets/aac/`: `want-water.webp`, `want-food.webp`, `toilet.webp`, `help.webp`, `happy.webp`, `tired.webp`, `yes.webp`, `no.webp`؛ تم التحقق من وجودها وتحميلها فعلياً في معاينة الإنتاج مع Vite Base Path.
- أضيفت العبارات الثماني وأسماء ملفات التسجيل المقترحة إلى `docs/AUDIO_SCRIPT.md`.
- لقطات Playwright: [معرض المرحلة الخامسة](previews/phase5/README.md)؛ تابلت 1024×768 وموبايل 390×844.
- GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/51647503739.
- أخطاء المتصفح وConsole: 0.
- رابط الشاشة المباشر: https://malaktamersaid.github.io/special-education-platform/#/aac
- لا Firebase ولا أنشطة إضافية.
- اعتمد المستخدم المرحلة الخامسة بعد تركيب صور بطاقات التواصل الثماني.


## المرحلة السادسة — نشاط حرف الألف
- رُبطت بطاقة «لغة عربية» بالنشاط: https://malaktamersaid.github.io/special-education-platform/#/activities/arabic/alf
- ثلاث خطوات: تمييز «أ» نصياً، اختيار «أسد» من «كرة»، ثم تمييز الحرف بترتيب مختلف. الحروف نصوص كبيرة وليست صوراً.
- يعيد النشاط استخدام آلية الاختيارين والتشجيع والتلميح والنجوم والإتمام في نشاط غسل اليدين؛ النطق مؤقتاً عبر Web Speech API.
- تُحفظ النتيجة في localStorage بالمفتاح sinad.alf.lastResult فقط.
- صورة الأسد `public/assets/arabic/alf/lion.webp` مرفوعة ومربوطة بعنصر صورة فعلي؛ يختبر Playwright تحميلها الكامل (`naturalWidth` و`naturalHeight`) عبر Base Path. صورة الكرة يعاد استخدامها من `public/assets/handwashing/wrong-ball.webp` دون نسخ.
- حرف الألف اختيار مؤقت ولا يمثل اعتماداً للمنهج حتى مراجعة التوزيع الرسمي.
- عبارات النشاط وأسماء التسجيلات في docs/AUDIO_SCRIPT.md.
- لقطات Playwright للتابلت 1024×768 والموبايل 390×844: [معرض المرحلة السادسة](previews/phase6/README.md).
- GitHub Actions: https://github.com/malaktamersaid/special-education-platform/actions/runs/51647503739.
- أخطاء المتصفح وConsole: 0.
- لا Firebase ولا أنشطة إضافية.
