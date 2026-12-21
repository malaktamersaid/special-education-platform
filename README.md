# منصة سِناد التعليمية

منصة تعليمية عربية لطلاب مدارس التربية الفكرية، بواجهة RTL مبسطة.

## التقنية

- React وTypeScript
- Vite
- Tailwind CSS v4
- Noto Sans Arabic عبر حزمة محلية من Fontsource (ترخيص SIL OFL 1.1)

## النشر على GitHub Pages

يتم بناء المشروع ونشر مجلد `dist` تلقائياً عبر GitHub Actions عند كل Push إلى `main`.

- Base Path: `/special-education-platform/`
- Build Command: `npm run build`
- Output Directory: `dist`
- يتضمن النشر `404.html` كنسخة احتياطية من `index.html` لدعم تحديث صفحات SPA، وملف `.nojekyll` لتعطيل معالجة Jekyll.

رابط الموقع: https://malaktamersaid.github.io/special-education-platform/

## تشغيل المعاينة محلياً

المتطلبات: Node.js 22.13.0 أو أحدث وnpm.

```bash
npm ci
npm run dev
```

افتح عنوان Local الذي يعرضه Vite في الطرفية. استخدم شريط «معاينة الشاشات» للتنقل بين الشاشات الخمس.

## فحص الأنواع والبناء

```bash
npx tsc -b --pretty false
npm run build
```

## توضيح مهم

تتضمن النسخة نشاط غسل اليدين التعليمي بخمس خطوات واختيارين مصورين في كل خطوة. الأسماء والأرقام افتراضية، ولا يوجد تسجيل دخول حقيقي أو Firebase. تُحفظ آخر نتيجة للنشاط محلياً في localStorage على الجهاز فقط. زر النطق يستخدم Web Speech API عند الضغط عليه أو عند تقديم التغذية الراجعة، إذا كان المتصفح يدعمه.

رابط نشاط غسل اليدين: https://malaktamersaid.github.io/special-education-platform/#/activities/handwashing

معاينة صور النشاط: [معرض المرحلة الرابعة](docs/previews/phase4/README.md). الرسوم SVG أصلية ضمن المشروع ولا تستخدم صوراً خارجية.

راجع `docs/PROJECT_STATE.md` لحالة التنفيذ والقرارات.
