# مولّد الموقع

الموقع ده صفحات ثابتة بتتولد من `build.mjs`.

- `node build.mjs` مع `SITE_URL=https://volex960.github.io/adawatak` بيطلع الموقع في `/tmp/build/dist`.
- بيانات كل أداة (العنوان، الوصف، واجهة الأداة، الشرح، الأسئلة) في `data-pdf.mjs` و`data-img.mjs` و`data-text.mjs`.
- كود الأدوات نفسه في `js/core.js` و`js/pdf.js` و`js/img.js` و`js/text.js` وبيتجمع في `assets/js/tools.js`.
- `test.mjs` بيختبر كل أداة بملف حقيقي في متصفح فعلي (بيحتاج `pdf-lib`, `puppeteer-core`, `pdfjs-dist`, `jszip`).
