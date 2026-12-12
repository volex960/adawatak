// أدوات النصوص
export const TEXT_TOOLS = [
  {
    slug: 'add-kalimat',
    cat: 'text',
    name: 'عد الكلمات والأحرف',
    short: 'اعرف عدد الكلمات والأحرف والأسطر وزمن القراءة.',
    desc: 'أداة عد الكلمات والأحرف أونلاين: عدد الكلمات، الحروف بالمسافات وبدونها، الأسطر، الفقرات، وزمن القراءة التقريبي — بالعربي والإنجليزي.',
    keywords: 'عد الكلمات, عدد الحروف, word counter, حساب الكلمات',
    ui: `<div class="field">
  <label for="txt">النص</label>
  <textarea id="txt" placeholder="الصق أو اكتب النص هنا..."></textarea>
</div>
<div class="btn-row">
  <button class="btn btn-ghost btn-sm" id="paste" type="button">لصق من الحافظة</button>
  <button class="btn btn-ghost btn-sm" id="clear" type="button">مسح</button>
</div>
<div class="stats" id="stats"></div>`,
    how: [
      'العد بيتم لحظيًا وأنت بتكتب: كل حاجة بتتحسب في المتصفح من غير ما تبعت النص لأي مكان.',
      'الكلمات بتتحسب بتقسيم النص على المسافات والأسطر، والحروف بتتحسب بالمسافات وبدونها.',
      'زمن القراءة محسوب على سرعة 200 كلمة في الدقيقة، وزمن الكلام التقريبي على 130 كلمة في الدقيقة.'
    ],
    faq: [
      ['العد بيشتغل مع العربي؟', 'أيوه، التقسيم بيعتمد على المسافات اللي بتفصل الكلمات في العربي والإنجليزي.'],
      ['النص بيتخزن في مكان؟', 'لأ، النص بيفضل في الصفحة عندك وبيمسح أول ما تقفل التاب.'],
      ['بيعد الرموز والأرقام ككلمات؟', 'الأرقام والرموز الملزوقة بكلمة بتتحسب جزء منها، والرموز المنفصلة بتتحسب كلمة مستقلة.']
    ]
  },
  {
    slug: 'tahwil-halat',
    cat: 'text',
    name: 'تحويل حالة الأحرف',
    short: 'حوّل النص لكابيتال أو سمول أو أول حرف كابيتال.',
    desc: 'حوّل حالة الأحرف في النص أونلاين: كله كابيتال، كله سمول، أول حرف من كل كلمة كابيتال، أو أول حرف من الجملة. مع نسخ بضغطة.',
    keywords: 'تحويل حالة الاحرف, uppercase, lowercase, capitalize text',
    ui: `<div class="field">
  <label for="txt">النص الأصلي</label>
  <textarea id="txt" placeholder="اكتب أو الصق النص هنا..."></textarea>
</div>
<div class="btn-row" id="ops">
  <button class="btn btn-ghost btn-sm" data-op="upper" type="button">كابيتال (ABC)</button>
  <button class="btn btn-ghost btn-sm" data-op="lower" type="button">سمول (abc)</button>
  <button class="btn btn-ghost btn-sm" data-op="title" type="button">أول حرف كابيتال</button>
  <button class="btn btn-ghost btn-sm" data-op="sentence" type="button">أول حرف من الجملة</button>
  <button class="btn btn-ghost btn-sm" data-op="toggle" type="button">عكس الحالة</button>
</div>
<div class="field">
  <label for="out">النتيجة</label>
  <textarea id="out" readonly></textarea>
</div>
<div class="btn-row">
  <button class="btn btn-ghost btn-sm" id="copy" type="button">نسخ النتيجة</button>
  <button class="btn btn-ghost btn-sm" id="useAsInput" type="button">اعتماد النتيجة كنص جديد</button>
</div>`,
    how: [
      'كل زرار بيطبّق تحويل على النص كله وبيحط النتيجة في الخانة التانية.',
      'الحروف العربية ملهاش حالة (كابيتال/سمول)، فالأداة بتتعامل مع الحروف اللاتينية والأرقام والرموز اللي معاها.',
      'بتقدر تنسخ النتيجة أو تخليها هي النص الجديد وتكمل عليها.'
    ],
    faq: [
      ['ليه النص العربي مش بيتغير؟', 'لأن العربي مفيهوش حروف كبيرة وصغيرة. التحويل بيأثر على الحروف اللاتينية بس.'],
      ['التحويل بيمسح التشكيل؟', 'لأ، التشكيل وعلامات الترقيم بتفضل زي ما هي.'],
      ['ممكن أحوّل نص طويل جدًا؟', 'أيوه، مفيش حد أقصى غير حجم ذاكرة الصفحة.']
    ]
  },
  {
    slug: 'izalat-tikrar',
    cat: 'text',
    name: 'إزالة الأسطر المكررة',
    short: 'شيل الأسطر المتكررة والفراغات الزايدة من أي قائمة.',
    desc: 'أداة إزالة الأسطر المكررة: بتنضّف القوائم من التكرار والفراغات الزايدة، مع خيار تجاهل حالة الأحرف والترتيب الأبجدي.',
    keywords: 'ازالة التكرار, حذف الاسطر المكررة, remove duplicate lines, تنقية قائمة',
    ui: `<div class="field">
  <label for="txt">القائمة (سطر لكل عنصر)</label>
  <textarea id="txt" placeholder="الصق القائمة هنا..."></textarea>
</div>
<label class="check"><input type="checkbox" id="trim" checked> شيل المسافات الزايدة من بداية ونهاية كل سطر</label>
<label class="check"><input type="checkbox" id="ignoreCase"> اعتبر الأحرف الكبيرة والصغيرة نفس الحاجة</label>
<label class="check"><input type="checkbox" id="dropEmpty" checked> شيل الأسطر الفاضية</label>
<label class="check"><input type="checkbox" id="sort"> رتّب النتيجة أبجديًا</label>
<div class="field">
  <label for="out">النتيجة</label>
  <textarea id="out" readonly></textarea>
</div>
<div class="btn-row">
  <button class="btn btn-ghost btn-sm" id="copy" type="button">نسخ النتيجة</button>
  <button class="btn btn-ghost btn-sm" id="useAsInput" type="button">اعتماد النتيجة كقائمة جديدة</button>
</div>
<p class="file-meta" id="meta"></p>`,
    how: [
      'الأداة بتقرأ النص سطر سطر، وبتشيل السطر لو اتكرر قبل كده.',
      'الترتيب محفوظ زي ما هو: أول ظهور لكل سطر هو اللي بيفضل في مكانه.',
      'في الآخر بتوريك عدد الأسطر الأصلية وعدد اللي اتشال.'
    ],
    faq: [
      ['الترتيب بيتغير؟', 'لأ، إلا لو فعّلت «رتّب أبجديًا».'],
      ['بيتعامل مع العربي والإنجليزي؟', 'أيوه، والمقارنة بتتجاهل حالة الأحرف لما تختار الخيار ده.'],
      ['بيشيل التكرار جوه السطر الواحد؟', 'لأ، التكرار بيتشال على مستوى السطر كامل.']
    ]
  }
];
