# testing branch qa guide

## الهدف

هذا الفرع مخصص لاختبار الواجهة والتدفق العام فقط بدون كشف أسرار المراحل أو الحلول أو أي تفاصيل حساسة يمكن أن تفسد المنافسة.

## ما تم تعديله

### 1) ضبط نطاق الاختبار

- تفعيل نطاق الاختبار على المرحلتين 1 و 2 فقط.
- تحويل المرحلتين 3 و 4 إلى `QA Hold` من بطاقات الصفحة الرئيسية.
- إغلاق الوصول المباشر لصفحات المرحلة 3 من الواجهة بعرض hold screen واضح بدل المحتوى الحقيقي.

### 2) تعقيم phase briefing

- استبدال وصف المرحلتين 1 و 2 بنصوص qa-safe تشرح ما الذي يختبره المختبر بدون كشف الهدف الحقيقي للمسابقة.
- إخفاء مسار الـ verification بالكامل من صفحة briefing على branch الاختبار.
- الإبقاء على `start / open / reset` لتجربة التدفق العام فقط.
- منع عرض أي target أو flag أو reward flow يكشف طبيعة الحل.
- إضافة تنبيه واضح بعد phase 1 بأن فتح phase 2 يتم يدويًا عن طريق الأدمن أثناء الاختبار.

### 3) تعقيم phase 1

- إخفاء القيم الحساسة في صفحة الحساب:
  - email
  - phone
  - protected field
- تحديث نصوص المنتدى الإدارية لإزالة أي identifiers أو hints مباشرة عن البنية أو البيانات أو الحل.
- إضافة qa banners توضح للمختبر أن الصفحة صالحة لاختبار الواجهة فقط وأن البيانات الحساسة محجوبة.
- الحفاظ على نفس layout والتنقل والموبايل behavior.

### 4) تعقيم phase 2

- إزالة روابط التحميل المباشرة والـ tokens الثابتة من صفحة Correctora.
- تحويل دعوات التحميل إلى `Open Employee Preview` حتى يظل التدفق واضحًا ومناسبًا لاختبار الويب.
- حذف منطق الدور المحمي وطلب الـ API من واجهة phase 2 نهائيًا على فرع الاختبار.
- استبدال لوحة الوصول المحمي برسالة Testing بسيطة توضح أن الأجزاء المخفية غير معروضة هنا.
- تحديث بيانات tickets / releases / errors إلى بيانات تشغيلية عامة لا تلمح لمسار الحل.

### 5) تنظيم الكود

- إضافة helpers مشتركة لنطاق الاختبار والبنرات بدل تكرار المنطق في كل صفحة:
  - `src/js/testing-config.js`
  - `src/js/testing-banner.js`
  - `phases/src/js/testing-scope.js`
  - `phases/phase-1/src/js/testing-profile.js`
  - `phases/phase-2/src/js/testing-portal.js`
- عدم المساس بالـ backend functions أو هيكلها.

## الصفحات المقصودة للاختبار

- `/`
- `/phases/phase-briefing.html?phase=1`
- `/phases/phase-1/index.html`
- `/phases/phase-1/account.html`
- `/phases/phase-briefing.html?phase=2`
- `/phases/phase-2/index.html`
- `/phases/phase-2/portal.html`
- `/phases/phase-briefing.html?phase=3` لتأكيد حالة `QA Hold`

## تشغيل محلي

```bash
npm install
npm run dev
```

أو للتحقق من الـ production build:

```bash
npm run build
```

## BrowserStack Live

### الهدف

اختبار يدوي سريع على متصفحات وأحجام شاشات مختلفة.

### ماذا تختبر

- التنقل بين الصفحة الرئيسية وبطاقات المراحل.
- ظهور `QA Hold` في phase 3.
- صحة الـ banners والنصوص التعريفية.
- responsive behavior في:
  - phase 1 forum
  - phase 1 account
  - phase 2 landing
  - phase 2 portal
- سلوك الموبايل menus والsidebars.
- start / open / reset من briefing.

### جلسات مقترحة

- Chrome latest على Windows
- Safari على iPhone
- Samsung Internet أو Chrome Android

## BrowserStack Percy

### الهدف

visual regression testing حتى أي تغيير لاحق لا يرجع معلومات حساسة أو يكسر التصميم.

### snapshots مقترحة

- home
- phase 1 briefing
- phase 1 forum
- phase 1 account
- phase 2 briefing
- phase 2 landing
- phase 2 portal
- phase 3 hold

### viewport set مقترح

- 1440x900
- 1024x768
- 390x844

### ما الذي تراقبه

- ثبات البانرات
- اتساق النصوص qa-safe
- عدم ظهور أي controls أو sections حساسة
- ثبات الـ spacing والـ wrapping على الشاشات الصغيرة

## BrowserStack Automate

### الهدف

تشغيل smoke / regression flows تلقائيًا على أكثر من متصفح.

### flows مقترحة

1. تسجيل الدخول ثم زيارة الصفحة الرئيسية والتأكد أن phase 1 و2 فقط قابلتان للمتابعة.
2. فتح briefing الخاصة بالمرحلة 1 والتأكد من:
   - وجود banner
   - وجود `Start QA Session` أو `Open Phase`
   - غياب أي verification input
3. فتح phase 1 account والتأكد أن الحقول الحساسة ليست raw values.
4. فتح phase 2 landing والتأكد أن زر تنزيل التطبيق يعمل وأن باقي التدفق البصري سليم.
5. فتح phase 2 portal والتأكد من:
   - إمكانية التنقل بين overview / tickets / team
   - ظهور testing notice بدل أي privileged secret
6. فتح phase 3 route مباشر والتأكد من ظهور `Testing Hold`.

### assertions مهمة

- لا يوجد raw protected field ظاهر في phase 1 account.
- phase 3 لا تعرض أي واجهة المتجر الحقيقية.

## ملاحظات تشغيلية

- هذا الفرع يبقي تدفق الواجهة واضحًا للمختبرين، لكنه يمنعهم من اكتشاف أسرار أو حلول المراحل قبل بدء المنافسة.
- لو احتجت إعادة تفعيل المحتوى الحقيقي لاحقًا، يتم ذلك فقط من branch المنافسة وليس من branch الاختبار.
