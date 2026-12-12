// أدوات PDF
export const PDF_TOOLS = [
  {
    slug: 'damj-pdf',
    cat: 'pdf',
    name: 'دمج ملفات PDF',
    short: 'اجمع أكتر من ملف PDF في ملف واحد بالترتيب اللي تختاره.',
    desc: 'ادمج ملفات PDF أونلاين مجانًا في ملف واحد وحدد ترتيب الصفحات. كل حاجة بتحصل جوه متصفحك من غير رفع الملفات على أي سيرفر.',
    keywords: 'دمج pdf, ضم ملفات pdf, merge pdf, تجميع pdf',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملفات PDF هنا</p>
  <p class="hint">أو اختارهم من جهازك — الترتيب هنا هو ترتيب الملف النهائي</p>
  <input type="file" id="files" accept="application/pdf,.pdf" multiple hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملفات</button>
</div>
<ol class="filelist" id="list" aria-live="polite"></ol>
<div class="btn-row"><button class="btn btn-ghost btn-sm" id="clear" type="button" hidden>مسح القائمة</button></div>`,
    run: 'دمج الملفات',
    how: [
      'بتختار ملفين PDF أو أكتر، وتظبط ترتيبهم بالأسهم اللي جنب كل ملف.',
      'الأداة بتقرأ صفحات كل ملف وتنسخها بالترتيب في ملف واحد جديد باستخدام مكتبة pdf-lib اللي بتشتغل جوه المتصفح.',
      'مفيش أي رفع: الملفات بتتقرأ من جهازك بالكامل، والنتيجة بتتحمّل من المتصفح على طول.'
    ],
    faq: [
      ['هل الملفات بتترفع على سيرفر؟', 'لأ. كل العمليات بتتم جوه المتصفح على جهازك، ومفيش أي بيانات بتتبعت لأي مكان.'],
      ['فيه حد أقصى لعدد الملفات أو حجمها؟', 'مفيش حد أقصى ثابت، بس الملفات الكبيرة بتحتاج ذاكرة أكتر في جهازك. عمليًا عشرات الملفات بتشتغل عادي على موبايل حديث.'],
      ['بيرتب الصفحات إزاي؟', 'بترتيب الملفات في القائمة. تقدر تحرّك أي ملف لفوق أو لتحت قبل ما تدوس دمج.']
    ]
  },
  {
    slug: 'taqsim-pdf',
    cat: 'pdf',
    name: 'تقسيم ملف PDF',
    short: 'اطلع صفحات معينة في ملف جديد، أو فك الملف لملفات منفصلة.',
    desc: 'قسّم ملف PDF أونلاين: اختار صفحات محددة، أو كل صفحة في ملف لوحدها، أو قسّم كل عدد صفحات. النتيجة ملف واحد أو ملف مضغوط ZIP.',
    keywords: 'تقسيم pdf, فصل صفحات pdf, split pdf, استخراج صفحات',
    libs: ['pdf-lib', 'jszip'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد بس</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field">
  <label for="mode">طريقة التقسيم</label>
  <select id="mode">
    <option value="range">صفحات مختارة في ملف واحد</option>
    <option value="each">كل صفحة في ملف لوحدها (ZIP)</option>
    <option value="every">تقسيم كل عدد صفحات (ZIP)</option>
  </select>
</div>
<div class="field" id="rangeField">
  <label for="range">الصفحات</label>
  <input type="text" id="range" value="1-3" placeholder="مثال: 1-3,5,8-10">
  <p class="hint">اكتب أرقام الصفحات بالشكل ده: 1-3,5,8-10 — ولو فاضي هيتاخد الملف كله.</p>
</div>
<div class="field" id="everyField" hidden>
  <label for="every">كل كام صفحة</label>
  <input type="number" id="every" value="2" min="1" step="1">
</div>`,
    run: 'تقسيم الملف',
    how: [
      'بتختار الملف، والأداة بتقرأ عدد صفحاته وتظهرهولك.',
      'بتحدد الصفحات اللي عايزها (مثال: 1-3,5) أو تسيبها فاضية، وتختار هل النتيجة ملف واحد ولا ملفات منفصلة.',
      'لو النتيجة أكتر من ملف، بتتجمّع في ملف ZIP واحد بضغطة تحميل واحدة.'
    ],
    faq: [
      ['إيه شكل كتابة أرقام الصفحات؟', 'شرطة (-) معناها مدى، وفاصلة (,) بتفصل بين المديات. مثال: 1-3,5,9-12 معناها الصفحات 1 و2 و3 و5 و9 لـ12.'],
      ['الترتيب بيتحفظ؟', 'أيوه، الصفحات بتطلع بنفس الترتيب اللي كتبته.'],
      ['بيشتغل مع الملفات الماسحة (سكانر)؟', 'أيوه، لأنه بيشتغل على الصفحات نفسها مش على النص، فمش فارق إذا كان الملف نص أو صورة.']
    ]
  },
  {
    slug: 'daght-pdf',
    cat: 'pdf',
    name: 'ضغط ملف PDF',
    short: 'قلّل حجم ملف PDF بجودة تختارها بنفسك.',
    desc: 'اضغط ملفات PDF أونلاين وقلّل حجمها. وضع خفيف بيحافظ على النص، ووضع قوي بيحوّل الصفحات لصور بجودة تختارها لتصغير الحجم أكتر.',
    keywords: 'ضغط pdf, تصغير حجم pdf, compress pdf, تقليل حجم الملف',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد — والنتيجة هتظهر بحجمها الجديد</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field">
  <label for="mode">وضع الضغط</label>
  <select id="mode">
    <option value="light">خفيف — يحافظ على النص والصفحات زي ما هي</option>
    <option value="strong">قوي — يحوّل الصفحات لصور (حجم أقل بكتير)</option>
  </select>
</div>
<div id="strongOpts" hidden>
  <div class="field">
    <label for="quality">جودة الصورة: <b id="qualityVal">70%</b></label>
    <input type="range" id="quality" min="35" max="90" step="5" value="70">
  </div>
  <div class="field">
    <label for="scale">دقة العرض: <b id="scaleVal">1.5×</b></label>
    <input type="range" id="scale" min="1" max="2.5" step="0.25" value="1.5">
    <p class="hint">دقة أعلى = وضوح أكتر وحجم أكبر.</p>
  </div>
</div>`,
    run: 'ضغط الملف',
    how: [
      'الوضع الخفيف بيعيد بناء الملف من غير بيانات زايدة، وبيحافظ على النص قابل للتحديد والبحث.',
      'الوضع القوي بيرسم كل صفحة كصورة JPEG بالجودة اللي تختارها ويعيد بناء PDF منها — ده بيقلل الحجم بشكل كبير في الملفات المليانة صور، بس النص مش هيبقى قابل للتحديد.',
      'الأداة بتوريك الحجم قبل وبعد، وتنزّل النتيجة لو الحجم فعلاً قل.'
    ],
    faq: [
      ['ليه الوضع القوي بيشيل النص؟', 'لأنه بيحوّل الصفحة لصورة. ده أسرع طريق لتقليل الحجم في الملفات الماسحة أو اللي فيها صور كتير. لو محتاج النص يفضل قابل للتحديد، استخدم الوضع الخفيف.'],
      ['الملف ممكن يكبر بدل ما يصغر؟', 'ممكن يحصل في الوضع الخفيف لو الملف أصلاً مضغوط كويس. الأداة بتقولك الحجمين قبل التحميل، ومش بتنزّل حاجة إلا لما توافق.'],
      ['بيشتغل على الملفات المحمية بباسورد؟', 'لأ، لازم تشيل الباسورد الأول من الملف قبل الضغط.']
    ]
  },
  {
    slug: 'pdf-ila-suwar',
    cat: 'pdf',
    name: 'PDF إلى صور',
    short: 'حوّل كل صفحة من ملف PDF لصورة PNG أو JPG.',
    desc: 'حوّل PDF لصور أونلاين بجودة تختارها. كل صفحة بتطلع صورة PNG أو JPG، وتقدر تنزّلهم كلهم في ملف ZIP واحد.',
    keywords: 'pdf الى صور, pdf to image, تحويل pdf png, pdf jpg',
    libs: ['pdfjs', 'jszip'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد — هيطلعلك صورة لكل صفحة</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field-row">
  <div class="field">
    <label for="format">صيغة الصور</label>
    <select id="format"><option value="png">PNG (أوضح للنص)</option><option value="jpeg">JPG (حجم أقل)</option></select>
  </div>
  <div class="field">
    <label for="scale">الجودة</label>
    <select id="scale">
      <option value="1">عادية (1×)</option>
      <option value="1.5" selected>أعلى (1.5×)</option>
      <option value="2">عالية (2×)</option>
      <option value="3">طباعة (3×)</option>
    </select>
  </div>
</div>
<div class="field">
  <label for="range">الصفحات (اختياري)</label>
  <input type="text" id="range" placeholder="مثال: 1-5 — سيبها فاضية لكل الصفحات">
</div>`,
    run: 'تحويل لصور',
    how: [
      'الأداة بتفتح الملف بمحرك عرض PDF جوه المتصفح (pdf.js) وترسم كل صفحة على canvas.',
      'كل صفحة بتتحول لصورة بالصيغة والجودة اللي تختارها، والصفحات كلها بتتجمع في ZIP.',
      'بتقدر تحدد مدى صفحات معين لو مش عايز الملف كله.'
    ],
    faq: [
      ['ليه PNG أوضح من JPG؟', 'PNG بدون فقد في الجودة، فالنص بيطلع حاد. JPG أصغر بس بيضيّع تفاصيل دقيقة.'],
      ['الملف الماسح بيتحول صح؟', 'أيوه، الملف الماسح أصلاً صور، فالتحويل بيطلع نسخة مطابقة بنفس الدقة اللي تختارها.'],
      ['بيشتغل على الموبايل؟', 'أيوه، بس الملفات الكبيرة (مئات الصفحات) بتحتاج وقت أطول وذاكرة أكتر.']
    ]
  },
  {
    slug: 'suwar-ila-pdf',
    cat: 'pdf',
    name: 'صور إلى PDF',
    short: 'اجمع صور JPG أو PNG أو WebP في ملف PDF واحد.',
    desc: 'حوّل صورك لملف PDF أونلاين: اختار الصور ورتّبها، وحدد مقاس الصفحة والهوامش. النتيجة ملف PDF جاهز للطباعة أو الإرسال.',
    keywords: 'صور الى pdf, jpg to pdf, تحويل الصور pdf, تجميع صور pdf',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب الصور هنا</p>
  <p class="hint">JPG أو PNG أو WebP — الترتيب هو ترتيب الصفحات</p>
  <input type="file" id="files" accept="image/*" multiple hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار صور</button>
</div>
<ol class="filelist" id="list" aria-live="polite"></ol>
<div class="btn-row"><button class="btn btn-ghost btn-sm" id="clear" type="button" hidden>مسح القائمة</button></div>
<div class="field-row">
  <div class="field">
    <label for="size">مقاس الصفحة</label>
    <select id="size">
      <option value="fit">بمقاس الصورة (من غير هوامش)</option>
      <option value="a4" selected>A4</option>
      <option value="letter">Letter</option>
    </select>
  </div>
  <div class="field">
    <label for="margin">الهامش (مم)</label>
    <input type="number" id="margin" value="10" min="0" max="50" step="1">
  </div>
</div>`,
    run: 'تكوين ملف PDF',
    how: [
      'بتختار الصور وترتبها، والأداة بتحوّل أي صيغة (WebP مثلاً) لصيغة PDF يقدر يقراها.',
      'كل صورة بتتحط في صفحة لوحدها، والصورة بتتمدد جوه الصفحة بنفس نسبها من غير ما تتشوه.',
      'بتقدر تختار مقاس A4 أو Letter أو إن الصفحة تاخد مقاس الصورة نفسها.'
    ],
    faq: [
      ['الصور بتطلع مقلوبة أو مشوهة؟', 'لأ، الأداة بتحافظ على نسبة العرض للارتفاع وبتوسّط الصورة في الصفحة.'],
      ['WebP مدعوم؟', 'أيوه، بيتحول تلقائيًا في المتصفح قبل ما يدخل الملف.'],
      ['ممكن أضيف صور كتير؟', 'أيوه، مفيش حد أقصى، بس خلي بالك من حجم الملف النهائي وذاكرة جهازك.']
    ]
  },
  {
    slug: 'tadwir-safahat',
    cat: 'pdf',
    name: 'تدوير صفحات PDF',
    short: 'عدّل اتجاه الصفحات المقلوبة 90 أو 180 أو 270 درجة.',
    desc: 'دوّر صفحات PDF أونلاين: كل الصفحات أو صفحات مختارة، بزاوية 90 أو 180 أو 270 درجة. الملف بيتحفظ من غير أي رفع.',
    keywords: 'تدوير pdf, rotate pdf, تعديل اتجاه صفحات',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field-row">
  <div class="field">
    <label for="angle">زاوية التدوير</label>
    <select id="angle">
      <option value="90">90 درجة (مع عقارب الساعة)</option>
      <option value="180">180 درجة</option>
      <option value="270">270 درجة</option>
    </select>
  </div>
  <div class="field">
    <label for="range">الصفحات (اختياري)</label>
    <input type="text" id="range" placeholder="مثال: 1,3-5 — فاضي = كل الصفحات">
  </div>
</div>`,
    run: 'تدوير الصفحات',
    how: [
      'الأداة بتغيّر خاصية الدوران المسجلة في كل صفحة، من غير ما تعيد رسم المحتوى.',
      'يعني الجودة بتفضل زي ما هي تمامًا، والحجم مش بيكبر.',
      'لو الصفحة متدورة قبل كده، التدوير بيتضاف على الزاوية الموجودة.'
    ],
    faq: [
      ['هل بيأثر على جودة الملف؟', 'لأ، لأن الأداة بتغيّر اتجاه العرض بس، مش بترسم الصفحة من جديد.'],
      ['ممكن أدوّر صفحات معينة بس؟', 'أيوه، اكتب أرقامها في خانة الصفحات وسيب الباقي زي ما هو.'],
      ['ليه بعض القارئات مش بتظهر الدوران؟', 'الملف الجديد بيتحفظ بخاصية الدوران القياسية، وأي قارئ حديث بيحترمها. لو ظهرت مشكلة، افتحه في متصفحك أو Acrobat.']
    ]
  },
  {
    slug: 'tarqim-safahat',
    cat: 'pdf',
    name: 'ترقيم صفحات PDF',
    short: 'أضف أرقام الصفحات في المكان والحجم اللي يناسبك.',
    desc: 'أضف أرقام الصفحات على ملف PDF أونلاين: تحدد المكان (أسفل أو أعلى، يمين أو وسط أو شمال)، ورقم البداية وحجم الخط.',
    keywords: 'ترقيم pdf, اضافه ارقام صفحات pdf, page numbers pdf',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field-row">
  <div class="field">
    <label for="pos">مكان الرقم</label>
    <select id="pos">
      <option value="bc" selected>أسفل — في الوسط</option>
      <option value="br">أسفل — يمين</option>
      <option value="bl">أسفل — شمال</option>
      <option value="tc">أعلى — في الوسط</option>
      <option value="tr">أعلى — يمين</option>
      <option value="tl">أعلى — شمال</option>
    </select>
  </div>
  <div class="field">
    <label for="start">رقم البداية</label>
    <input type="number" id="start" value="1" min="0" step="1">
  </div>
</div>
<div class="field-row">
  <div class="field">
    <label for="size">حجم الخط</label>
    <input type="number" id="size" value="12" min="6" max="36" step="1">
  </div>
  <div class="field">
    <label for="fmt">شكل الرقم</label>
    <select id="fmt">
      <option value="n" selected>رقم بس (1)</option>
      <option value="n_of_m">رقم من الإجمالي (1 من 10)</option>
    </select>
  </div>
</div>`,
    run: 'إضافة الأرقام',
    how: [
      'الأداة بترسم الرقم على كل صفحة في المكان اللي تختاره، وبتستخدم خط PDF قياسي عشان الحجم يفضل صغير.',
      'رقم البداية بيتحسب من الصفحة الأولى، فلو الملف جزء من كتاب تقدر تبدأ من 15 مثلاً.',
      'ممكن تختار شكل «1 من 10» لو محتاج توضح الإجمالي.'
    ],
    faq: [
      ['هل الأرقام بتتضاف كطبقة منفصلة؟', 'الأرقام بتترسم جوه الصفحة نفسها، فبتظهر في أي قارئ وبتتطبع مع الملف.'],
      ['بيشتغل مع الملفات العربية؟', 'أيوه، لأن الأرقام بتتكتب بخط قياسي ومحتوى الملف الأصلي مش بيتلمس.'],
      ['ممكن أرقّم من صفحة معينة بس؟', 'حاليًا الترقيم بيمشي على كل الصفحات من رقم البداية اللي تحدده. لو محتاج صفحات معينة، قسّم الملف الأول وبعدين رقّم الجزء اللي عايزه.']
    ]
  }
];
