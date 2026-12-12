import { PDF_TOOLS } from './data-pdf.mjs';
import { IMG_TOOLS } from './data-img.mjs';
import { TEXT_TOOLS } from './data-text.mjs';
import { PDF_TOOLS2 } from './data-pdf2.mjs';
import { IMG_TOOLS2 } from './data-img2.mjs';
import { TEXT_TOOLS2 } from './data-text2.mjs';
import fs from 'node:fs';
import path from 'node:path';

const SITE_URL = (process.env.SITE_URL || 'https://adawatak.surge.sh').replace(/\/$/, '');
const SITE_NAME = 'أدواتك';
const TAGLINE = 'أدوات مجانية تشتغل جوه متصفحك';
const OUT = process.env.OUT || '/tmp/build/dist';
const SRC = '/tmp/build/src';
const BUILD_DATE = new Date().toISOString().slice(0, 10);

const CATS = {
  pdf: { name: 'أدوات PDF', desc: 'دمج وتقسيم وضغط وتدوير ملفات PDF وتحويلها لصور — كله من غير رفع الملفات.' },
  img: { name: 'أدوات الصور', desc: 'تحويل الصور وضغطها وتغيير مقاسها وقصها، وإزالة خلفية لون واحد.' },
  text: { name: 'أدوات النصوص', desc: 'عد الكلمات والأحرف، تحويل حالة الأحرف، وتنقية القوائم من التكرار.' }
};

const TOOLS = [...PDF_TOOLS, ...PDF_TOOLS2, ...IMG_TOOLS, ...IMG_TOOLS2, ...TEXT_TOOLS, ...TEXT_TOOLS2];

const ICONS = {
  pdf: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/><path d="M14 2v6h6"/><path d="M9 13h6M9 17h4"/></svg>',
  img: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="M21 15l-5-5L5 21"/></svg>',
  text: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M4 6h16M4 12h10M4 18h13"/></svg>',
  mark: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M14.7 6.3a4 4 0 0 0 5 5L21 12l-9 9-3-3 9-9z"/><path d="M6 18l3 3"/><path d="M3 21l3-3"/></svg>',
  search: '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>',
  check: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 6L9 17l-5-5"/></svg>',
  lock: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>',
  bolt: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M13 2L4 14h6l-1 8 9-12h-6z"/></svg>'
};

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const url = (p) => SITE_URL + p;

function head({ title, desc, canonical, extraHead = '', schema = [], root = '' }) {
  return `<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<meta name="description" content="${esc(desc)}">
<link rel="canonical" href="${canonical}">
<meta name="robots" content="index,follow,max-image-preview:large">
<meta name="theme-color" content="#0b6b5b">
<meta property="og:type" content="website">
<meta property="og:site_name" content="${SITE_NAME}">
<meta property="og:locale" content="ar_EG">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(desc)}">
<meta property="og:url" content="${canonical}">
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(desc)}">
<link rel="icon" href="${root}assets/favicon.svg" type="image/svg+xml">
<link rel="apple-touch-icon" href="${root}assets/favicon.svg">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@400;600;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="${root}assets/css/style.css">
${extraHead}${schema.map(s => `<script type="application/ld+json">${JSON.stringify(s)}</script>`).join('\n')}
</head>`;
}

function header(active, root = '') {
  const link = (href, label, key) =>
    `<a href="${href}"${active === key ? ' class="active" aria-current="page"' : ''}>${label}</a>`;
  return `<a class="skip" href="#main">تخطَّ إلى المحتوى</a>
<header class="site-header">
  <div class="wrap">
    <a class="logo" href="${root}"><span class="mark">${ICONS.mark}</span><span>${SITE_NAME}</span></a>
    <nav class="nav" aria-label="القائمة الرئيسية">
      ${link(root, 'الرئيسية', 'home')}
      ${link(root + '#pdf', 'أدوات PDF', 'pdf')}
      ${link(root + '#img', 'أدوات الصور', 'img')}
      ${link(root + '#text', 'أدوات النصوص', 'text')}
      ${link(root + 'about/', 'عن الموقع', 'about')}
    </nav>
  </div>
</header>`;
}

function footer(root = '') {
  const catLinks = Object.entries(CATS).map(([k, c]) => `<li><a href="${root}#${k}">${c.name}</a></li>`).join('');
  const toolLinks = TOOLS.slice(0, 6).map(t => `<li><a href="${root}tools/${t.slug}/">${t.name}</a></li>`).join('');
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="foot-grid">
      <div style="max-width:340px">
        <div class="logo" style="margin-bottom:10px"><span class="mark">${ICONS.mark}</span><span>${SITE_NAME}</span></div>
        <p>${TAGLINE}. مفيش تسجيل، مفيش رفع للملفات، ومفيش علامة مائية.</p>
      </div>
      <div class="cols">
        <div><h4>الأقسام</h4><ul>${catLinks}</ul></div>
        <div><h4>أدوات شائعة</h4><ul>${toolLinks}</ul></div>
        <div><h4>الموقع</h4><ul>
          <li><a href="${root}about/">عن الموقع</a></li>
          <li><a href="${root}privacy/">سياسة الخصوصية</a></li>
          <li><a href="${root}contact/">اتصل بنا</a></li>
        </ul></div>
      </div>
    </div>
    <div class="copy">
      <span>© ${new Date().getFullYear()} ${SITE_NAME} — كل الأدوات مجانية.</span>
      <span>الملفات بتتعالج على جهازك ومبتترفعش على أي سيرفر.</span>
    </div>
  </div>
</footer>
</body>
</html>`;
}

function adSlot(id) {
  return `<div class="ad-slot" id="${id}" aria-hidden="true"><span>مساحة إعلانية</span></div>`;
}

function card(t, root = '') {
  return `<article class="card">
  <div class="ic">${ICONS[t.cat]}</div>
  <h3><a href="${root}tools/${t.slug}/">${esc(t.name)}</a></h3>
  <p>${esc(t.short)}</p>
  <a class="go" href="${root}tools/${t.slug}/">افتح الأداة <span aria-hidden="true">←</span></a>
</article>`;
}

/* ---------------- home ---------------- */
function homePage() {
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    name: SITE_NAME,
    url: SITE_URL + '/',
    inLanguage: 'ar',
    description: `${TAGLINE}: ${TOOLS.length} أداة عربية لملفات PDF والصور والنصوص تعمل بالكامل في المتصفح.`
  }, {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'قائمة الأدوات',
    itemListElement: TOOLS.map((t, i) => ({
      '@type': 'ListItem', position: i + 1, name: t.name, url: url(`/tools/${t.slug}/`)
    }))
  }];
  const blocks = Object.entries(CATS).map(([key, c]) => {
    const items = TOOLS.filter(t => t.cat === key).map(t => card(t, '')).join('\n');
    return `<section class="cat-block" id="${key}" aria-labelledby="h-${key}">
  <div class="cat-head"><h2 id="h-${key}">${c.name}</h2><p>${c.desc}</p></div>
  <div class="grid">${items}</div>
</section>`;
  }).join('\n');

  return `${head({
    title: `${SITE_NAME} — ${TOOLS.length} أداة عربية مجانية لملفات PDF والصور والنصوص`,
    desc: `أدوات مجانية بالعربي تشتغل جوه المتصفح: دمج وتقسيم وضغط PDF، تحويل PDF لصور، تحويل وضغط وقص الصور، وأدوات نصوص. من غير رفع ملفات ومن غير تسجيل.`,
    canonical: url('/'),
    schema
  })}
<body>
${header('home')}
<main id="main">
  <section class="hero">
    <div class="wrap">
      <h1>أدوات مجانية بالعربي، شغالة جوه متصفحك</h1>
      <p class="lead">${TOOLS.length} أداة لملفات PDF والصور والنصوص. الملفات مش بتترفع على أي سيرفر، مفيش تسجيل، ومفيش علامة مائية.</p>
      <div class="search">
        ${ICONS.search}
        <input type="search" id="q" placeholder="ابحث عن أداة... مثال: ضغط، PDF، صور" aria-label="ابحث عن أداة" autocomplete="off">
      </div>
      <div class="badges">
        <span>${ICONS.lock} الملفات على جهازك</span>
        <span>${ICONS.bolt} شغال بدون تحميل برامج</span>
        <span>${ICONS.check} مجاني بالكامل</span>
      </div>
    </div>
  </section>
  <div class="wrap">
    ${adSlot('ad-top')}
    <div id="results">
      ${blocks}
    </div>
    <div class="empty-state" id="empty" hidden>مفيش أداة بالاسم ده. جرّب كلمة تانية زي «PDF» أو «صور» أو «نص».</div>
  </div>
</main>
${footer()}
<script src="assets/js/home.js" defer></script>
</body>
</html>`;
}

/* ---------------- tool page ---------------- */
function toolPage(t) {
  const cat = CATS[t.cat];
  const related = TOOLS.filter(x => x.slug !== t.slug && x.cat === t.cat).slice(0, 5);
  const libScripts = [];
  if (t.libs?.includes('pdf-lib')) libScripts.push('<script src="../../assets/lib/pdf-lib.min.js" defer></script>');
  if (t.libs?.includes('jszip')) libScripts.push('<script src="../../assets/lib/jszip.min.js" defer></script>');
  const schema = [{
    '@context': 'https://schema.org',
    '@type': 'WebApplication',
    name: t.name,
    url: url(`/tools/${t.slug}/`),
    applicationCategory: 'UtilitiesApplication',
    operatingSystem: 'Any (متصفح حديث)',
    inLanguage: 'ar',
    description: t.desc,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'EGP' },
    featureList: t.how,
    isAccessibleForFree: true
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'الرئيسية', item: SITE_URL + '/' },
      { '@type': 'ListItem', position: 2, name: cat.name, item: url(`/#${t.cat}`) },
      { '@type': 'ListItem', position: 3, name: t.name, item: url(`/tools/${t.slug}/`) }
    ]
  }];
  if (t.faq?.length) schema.push({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: t.faq.map(([q, a]) => ({
      '@type': 'Question', name: q,
      acceptedAnswer: { '@type': 'Answer', text: a }
    }))
  });

  return `${head({
    title: `${t.name} أونلاين مجانًا — ${SITE_NAME}`,
    desc: t.desc,
    canonical: url(`/tools/${t.slug}/`),
    extraHead: libScripts.join('\n') + '\n',
    schema,
    root: '../../'
  })}
<body data-tool="${t.slug}">
${header(t.cat, '../../')}
<main id="main" class="wrap">
  <nav class="crumbs" aria-label="مسار التنقل">
    <a href="../../">الرئيسية</a><span aria-hidden="true">›</span><a href="../../#${t.cat}">${cat.name}</a><span aria-hidden="true">›</span><span>${esc(t.name)}</span>
  </nav>
  <div class="tool-layout">
    <div class="tool-main">
      <h1>${esc(t.name)}</h1>
      <p class="lead">${esc(t.short)}</p>
      ${adSlot('ad-top')}
      <section class="panel" aria-label="الأداة">
        <div id="tui">${t.ui}</div>
        <div class="btn-row"><button class="btn btn-primary" id="run" type="button">${esc(t.run)}</button></div>
        <div class="status" id="status" role="status" aria-live="polite"></div>
        <div class="result" id="result"></div>
      </section>
      <section class="panel prose" aria-labelledby="how-h">
        <h2 id="how-h">إزاي ${esc(t.name)} بيشتغل؟</h2>
        <ul>${t.how.map(h => `<li>${esc(h)}</li>`).join('')}</ul>
        <p class="hint">الملفات بتتعالج بالكامل في المتصفح — مفيش أي رفع لأي سيرفر، ومفيش تسجيل ولا علامة مائية على النتيجة.</p>
      </section>
      ${t.faq?.length ? `<section class="panel prose" aria-labelledby="faq-h">
        <h2 id="faq-h">أسئلة شائعة</h2>
        ${t.faq.map(([q, a]) => `<details><summary>${esc(q)}</summary><div class="body">${esc(a)}</div></details>`).join('')}
      </section>` : ''}
    </div>
    <aside class="side">
      ${adSlot('ad-side')}
      <div class="panel">
        <h2>أدوات تانية في نفس القسم</h2>
        <ul>${related.map(r => `<li><a href="../${r.slug}/">${esc(r.name)}</a></li>`).join('')}</ul>
      </div>
      <div class="panel">
        <h2>ملاحظات</h2>
        <ul>
          <li>مفيش رفع للملفات: كل حاجة على جهازك.</li>
          <li>مجاني بالكامل ومن غير تسجيل.</li>
          <li>يشتغل على الموبايل والكمبيوتر.</li>
        </ul>
      </div>
    </aside>
  </div>
</main>
${footer('../../')}
<script>window.SITE_ROOT = '../../';</script>
<script src="../../assets/js/tools.js" defer></script>
</body>
</html>`;
}

/* ---------------- static pages ---------------- */
function aboutPage() {
  const items = TOOLS.map(t => `<li><a href="../tools/${t.slug}/">${esc(t.name)}</a> — ${esc(t.short)}</li>`).join('');
  return `${head({
    title: `عن الموقع — ${SITE_NAME}`,
    desc: `عن ${SITE_NAME}: موقع أدوات عربية مجانية تعمل بالكامل في المتصفح، بدون رفع ملفات وبدون تسجيل.`,
    canonical: url('/about/'),
    root: '../'
  })}
<body>
${header('about', '../')}
<main id="main" class="wrap" style="max-width:820px">
  <nav class="crumbs"><a href="../">الرئيسية</a><span aria-hidden="true">›</span><span>عن الموقع</span></nav>
  <h1>عن ${SITE_NAME}</h1>
  <div class="panel prose">
    <p>${SITE_NAME} موقع أدوات عربية مجانية، هدفه يخلي المهام اليومية على الملفات والصور والنصوص أسهل من غير برامج تتثبّت ومن غير حسابات.</p>
    <p>كل أداة هنا بتشتغل بالكامل جوه المتصفح: الكود بيفتح ملفك من جهازك ويعالجه في الصفحة نفسها، والنتيجة بتتحمّل على جهازك على طول. مفيش أي خطوة بترفع فيها الملف على سيرفر، وده اللي بيخلي استخدامه آمن على ملفات فيها بيانات شخصية.</p>
    <h2>المبدأ اللي بنشتغل بيه</h2>
    <ul>
      <li><strong>الخصوصية أولًا:</strong> ملفاتك مش بتسيب جهازك.</li>
      <li><strong>مجاني بالكامل:</strong> مفيش اشتراك ولا حد لعدد الاستخدامات ولا علامة مائية.</li>
      <li><strong>من غير تسجيل:</strong> تفتح الأداة وتستخدمها على طول.</li>
      <li><strong>بالعربي:</strong> واجهة عربية من اليمين للشمال وشرح واضح لكل أداة.</li>
    </ul>
    <h2>الأدوات المتاحة</h2>
    <ul>${items}</ul>
    <h2>الموقع بيتموّل إزاي؟</h2>
    <p>الموقع مجاني ومفتوح للجميع. لو ظهرت إعلانات في المستقبل، هتكون إعلانات خفيفة وواضحة، ومش هتغيّر إن كل الأدوات مجانية ومفيش رفع للملفات.</p>
  </div>
</main>
${footer('../')}
</body>
</html>`;
}

function privacyPage() {
  return `${head({
    title: `سياسة الخصوصية — ${SITE_NAME}`,
    desc: `سياسة الخصوصية في ${SITE_NAME}: الملفات بتتعالج على جهازك ومبتترفعش على أي سيرفر، ومفيش حسابات ولا تتبّع شخصي.`,
    canonical: url('/privacy/'),
    root: '../'
  })}
<body>
${header('privacy', '../')}
<main id="main" class="wrap" style="max-width:820px">
  <nav class="crumbs"><a href="../">الرئيسية</a><span aria-hidden="true">›</span><span>سياسة الخصوصية</span></nav>
  <h1>سياسة الخصوصية</h1>
  <div class="panel prose">
    <p>آخر تحديث: ${BUILD_DATE}</p>
    <h2>١) ملفاتك</h2>
    <p>كل الأدوات في ${SITE_NAME} بتشتغل جوه المتصفح. الملفات اللي بتختارها بتتقرأ من جهازك وبتتعالج في الصفحة نفسها، ومبتتبعتش لأي سيرفر ولا بتتخزن عندنا. أول ما تقفل الصفحة، كل حاجة بتتمسح من الذاكرة.</p>
    <h2>٢) مفيش حسابات</h2>
    <p>الموقع مش بيطلب تسجيل ولا إيميل ولا رقم موبايل، ومش بيستخدم كوكيز لتتبّعك بين المواقع.</p>
    <h2>٣) بيانات تقنية</h2>
    <p>زي أي موقع، مزوّد الاستضافة ممكن يسجّل بيانات تقنية أساسية (زي نوع المتصفح والصفحة اللي فتحتها) لأغراض الأمان وتشغيل الموقع. البيانات دي مش مرتبطة بملفاتك ولا بيكتب فيها محتوى.</p>
    <h2>٤) الإعلانات</h2>
    <p>لو ظهرت إعلانات على الموقع في المستقبل، ممكن تستخدم مزوّد إعلانات (زي Google AdSense) بسياسات خصوصية خاصة بيه. أي إعلان هيظهر بشكل واضح ومش هيتدخل في عمل الأدوات. ولو حصل ده هنحدّث الصفحة دي ونوضّح التفاصيل.</p>
    <h2>٥) روابط لمواقع تانية</h2>
    <p>الموقع ممكن يحتوي على روابط لمواقع خارجية، وإحنا مش مسؤولين عن سياسات الخصوصية فيها.</p>
    <h2>٦) تواصل</h2>
    <p>لأي سؤال عن الخصوصية، استخدم صفحة <a href="../contact/">اتصل بنا</a>.</p>
  </div>
</main>
${footer('../')}
</body>
</html>`;
}

function contactPage() {
  return `${head({
    title: `اتصل بنا — ${SITE_NAME}`,
    desc: `تواصل مع فريق ${SITE_NAME}: اقتراح أداة جديدة، الإبلاغ عن مشكلة، أو أي سؤال عن الموقع.`,
    canonical: url('/contact/'),
    root: '../'
  })}
<body>
${header('contact', '../')}
<main id="main" class="wrap" style="max-width:820px">
  <nav class="crumbs"><a href="../">الرئيسية</a><span aria-hidden="true">›</span><span>اتصل بنا</span></nav>
  <h1>اتصل بنا</h1>
  <div class="panel prose">
    <p>عندك اقتراح لأداة جديدة، أو لقيت أداة مش شغالة معاك؟ ابعتلنا وهنرد عليك.</p>
    <h2>واتساب</h2>
    <p>أسرع طريقة: <a href="https://wa.me/201060616148" target="_blank" rel="noopener">راسلنا على واتساب</a>.</p>
    <h2>إيميل</h2>
    <p><a href="mailto:ahmedalghazali215@gmail.com">ahmedalghazali215@gmail.com</a></p>
    <h2>قبل ما تبعت</h2>
    <ul>
      <li>اكتب اسم الأداة اللي فيها المشكلة.</li>
      <li>قول نوع الملف وصيغته وحجمه التقريبي.</li>
      <li>لو ظهرت رسالة خطأ، انسخ نصها.</li>
    </ul>
    <p class="hint">ملحوظة: إحنا مش بنطلب ملفاتك ولا محتاجينها. متبعتش أي ملف فيه بيانات شخصية.</p>
  </div>
</main>
${footer('../')}
</body>
</html>`;
}

function notFoundPage() {
  return `${head({
    title: `الصفحة غير موجودة — ${SITE_NAME}`,
    desc: 'الصفحة اللي بتدور عليها مش موجودة. ارجع للصفحة الرئيسية أو ابحث عن الأداة اللي محتاجها.',
    canonical: url('/404.html')
  })}
<body>
${header('')}
<main id="main" class="wrap" style="text-align:center;padding:70px 0">
  <h1>الصفحة مش موجودة</h1>
  <p class="hint">يمكن الرابط اتغيّر أو فيه خطأ في الكتابة.</p>
  <p style="margin-top:22px"><a class="btn btn-primary" href="./">الرجوع للرئيسية</a></p>
</main>
${footer('../')}
</body>
</html>`;
}

/* ---------------- assets ---------------- */
const HOME_JS = `// بحث الصفحة الرئيسية
(function () {
  var input = document.getElementById('q');
  var results = document.getElementById('results');
  var empty = document.getElementById('empty');
  if (!input || !results) return;
  var cards = Array.prototype.slice.call(results.querySelectorAll('.card'));
  var blocks = Array.prototype.slice.call(results.querySelectorAll('.cat-block'));
  var index = cards.map(function (c) {
    return { el: c, text: (c.textContent || '').toLowerCase() };
  });
  function apply() {
    var q = input.value.trim().toLowerCase();
    var shown = 0;
    index.forEach(function (item) {
      var hit = !q || item.text.indexOf(q) !== -1;
      item.el.hidden = !hit;
      if (hit) shown++;
    });
    blocks.forEach(function (b) {
      var any = b.querySelector('.card:not([hidden])');
      b.hidden = !any;
    });
    if (empty) empty.hidden = shown !== 0;
  }
  input.addEventListener('input', apply);
  input.addEventListener('search', apply);
  document.addEventListener('keydown', function (e) {
    if (e.key === '/' && document.activeElement !== input) { e.preventDefault(); input.focus(); }
  });
})();
`;

const FAVICON = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
<rect width="64" height="64" rx="16" fill="#0b6b5b"/>
<g fill="none" stroke="#ffffff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">
<path d="M39 17a10 10 0 0 0 12 12L29 51l-7-7 17-27z"/>
<path d="M16 48l5 5"/><path d="M11 53l5-5"/>
</g></svg>`;

const ADS_TXT = `# ملف ads.txt — بعد ما حساب AdSense يتقبل، شيل علامة # من السطر اللي تحت وحط رقم الناشر بتاعك.
# google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0
`;

const ROBOTS = `User-agent: *
Allow: /
Disallow: /404.html

Sitemap: ${SITE_URL}/sitemap.xml
`;

/* ---------------- write ---------------- */
function writeFile(rel, content) {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
}

fs.rmSync(OUT, { recursive: true, force: true });
writeFile('index.html', homePage());
TOOLS.forEach(t => writeFile(`tools/${t.slug}/index.html`, toolPage(t)));
writeFile('about/index.html', aboutPage());
writeFile('privacy/index.html', privacyPage());
writeFile('contact/index.html', contactPage());
writeFile('404.html', notFoundPage());
writeFile('robots.txt', ROBOTS);
writeFile('ads.txt', ADS_TXT);
writeFile('assets/favicon.svg', FAVICON);
writeFile('assets/css/style.css', fs.readFileSync(path.join(SRC, 'style.css'), 'utf8'));
writeFile('assets/js/home.js', HOME_JS);

const JS_PARTS = ['core.js', 'pdf.js', 'pdf2.js', 'img.js', 'img2.js', 'text.js', 'text2.js']
  .map(f => fs.readFileSync(path.join(SRC, 'js', f), 'utf8'));
writeFile('assets/js/tools.js', JS_PARTS.join('\n'));

// sitemap
const urls = [
  { loc: url('/'), pri: '1.0' },
  ...Object.keys(CATS).map(k => ({ loc: url(`/#${k}`), pri: '0.7' })),
  ...TOOLS.map(t => ({ loc: url(`/tools/${t.slug}/`), pri: '0.9' })),
  { loc: url('/about/'), pri: '0.4' },
  { loc: url('/privacy/'), pri: '0.3' },
  { loc: url('/contact/'), pri: '0.4' }
];
writeFile('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls.map(u => `  <url><loc>${u.loc}</loc><lastmod>${BUILD_DATE}</lastmod><changefreq>monthly</changefreq><priority>${u.pri}</priority></url>`).join('\n')}
</urlset>
`);

// _headers-ish meta for surge: no need. Copy libs
fs.mkdirSync(path.join(OUT, 'assets/lib'), { recursive: true });
for (const f of fs.readdirSync('/tmp/build/site/assets/lib')) {
  fs.copyFileSync(path.join('/tmp/build/site/assets/lib', f), path.join(OUT, 'assets/lib', f));
}

console.log('built', TOOLS.length, 'tools ->', OUT);
