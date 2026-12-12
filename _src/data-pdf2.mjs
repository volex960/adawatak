// أدوات PDF — الدفعة التانية
export const PDF_TOOLS2 = [
  {
    slug: 'tartib-safahat',
    cat: 'pdf',
    name: 'ترتيب صفحات PDF',
    short: 'غيّر ترتيب الصفحات أو اعكس الملف أو اختار صفحات معينة بالترتيب اللي تحبه.',
    desc: 'أعد ترتيب صفحات ملف PDF أونلاين: اكتب ترتيب الصفحات اللي عايزه أو اعكس الملف كله، والنتيجة ملف جديد بالترتيب الجديد من غير رفع أي بيانات.',
    keywords: 'ترتيب صفحات pdf, اعادة ترتيب pdf, عكس ترتيب الصفحات, reorder pdf',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد — والترتيب بيتحدد بالأرقام</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field">
  <label for="order">الترتيب الجديد</label>
  <input type="text" id="order" placeholder="مثال: 3,1,2,5-7">
  <p class="hint">الأرقام بالترتيب اللي تكتبه هي ترتيب الصفحات في الملف الجديد. لو سبتها فاضية الملف هيطلع زي ما هو.</p>
</div>
<div class="btn-row" style="margin-top:0">
  <button class="btn btn-ghost btn-sm" id="reverse" type="button">اعكس الترتيب</button>
</div>`,
    run: 'ترتيب الصفحات',
    how: [
      'بتكتب أرقام الصفحات بالترتيب اللي عايزه، والأداة بتنسخ كل صفحة لمكانها الجديد في ملف واحد.',
      'الأرقام بتقبل المديات: 5-7 معناها الصفحات 5 و6 و7.',
      'لو كتبت رقم صفحة مرتين، بتتحسب مرة واحدة، ولو نسيت صفحات مش هتظهر في النتيجة.'
    ],
    faq: [
      ['ممكن أكرر صفحة أكتر من مرة؟', 'حاليًا كل صفحة بتتحسب مرة واحدة. لو محتاج تكرار، ادمج الملف مع نفسه أو قسّمه الأول.'],
      ['بيأثر على جودة الصفحات؟', 'لأ، الصفحات بتتنقل زي ما هي بدون إعادة رسم أو ضغط.'],
      ['ينفع أرتب ملف ٢٠٠ صفحة؟', 'أيوه، بس هتحتاج تكتب الأرقام أو تستخدم زر العكس.']
    ]
  },
  {
    slug: 'alama-maiya-pdf',
    cat: 'pdf',
    name: 'علامة مائية على PDF',
    short: 'حط نص عربي أو إنجليزي على صفحات الملف بشفافية وزاوية تختارها.',
    desc: 'أضف علامة مائية على ملفات PDF أونلاين: نص عربي أو إنجليزي، بحجم وشفافية وزاوية تحددها، على كل الصفحات أو صفحات معينة.',
    keywords: 'علامة مائية pdf, watermark pdf, كتابة على pdf, حماية الملف باسم',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field">
  <label for="text">نص العلامة</label>
  <input type="text" id="text" value="نسخة تجريبية" maxlength="60">
</div>
<div class="field-row">
  <div class="field">
    <label for="size">حجم الخط</label>
    <input type="number" id="size" value="46" min="10" max="160" step="2">
  </div>
  <div class="field">
    <label for="opacity">الشفافية: <b id="opacityVal">18%</b></label>
    <input type="range" id="opacity" min="5" max="70" step="5" value="18">
  </div>
</div>
<div class="field-row">
  <div class="field">
    <label for="angle">الزاوية</label>
    <select id="angle">
      <option value="45" selected>مايل 45°</option>
      <option value="0">أفقي</option>
      <option value="-45">مايل -45°</option>
    </select>
  </div>
  <div class="field">
    <label for="range">الصفحات (اختياري)</label>
    <input type="text" id="range" placeholder="فاضي = كل الصفحات">
  </div>
</div>`,
    run: 'إضافة العلامة',
    how: [
      'النص بيترسم في المتصفح على canvas، فالعربي بيطلع متصل وشكله صح زي أي برنامج تصميم.',
      'الرسم بيتحول لصورة شفافة وبتتحط في نص كل صفحة بالزاوية والشفافية اللي تختارها.',
      'العلامة بتتحفظ جوه الملف، فهتظهر في أي قارئ وبتتطبع مع الملف.'
    ],
    faq: [
      ['العربي بيطلع صح؟', 'أيوه، لأن الرسم بيتم في المتصفح الأول وبعدين بيتحول لصورة — مفيش مشكلة في تشكيل الحروف.'],
      ['ممكن أمسح العلامة بعد كده؟', 'العلامة بتتحفظ جوه الصفحة، فمسحها محتاج برنامج تعديل PDF. احتفظ بنسخة من الملف الأصلي.'],
      ['بتأثر على حجم الملف؟', 'بتزوّد حجم صغير جدًا، لأن الصورة بتتكرر مرة واحدة بس لكل صفحة.']
    ]
  },
  {
    slug: 'istikhraj-nas-pdf',
    cat: 'pdf',
    name: 'استخراج النص من PDF',
    short: 'طلّع كل الكلام اللي في ملف PDF كنص قابل للنسخ والتعديل.',
    desc: 'استخرج النص من ملفات PDF أونلاين: كل الصفحات أو مدى معين، والناتج ملف نصي تقدر تنسخه أو تعدّل عليه. من غير رفع الملف.',
    keywords: 'استخراج نص من pdf, pdf to text, تحويل pdf الى نص, نسخ نص pdf',
    libs: ['pdfjs'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد — الناتج ملف نصي .txt</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field">
  <label for="range">الصفحات (اختياري)</label>
  <input type="text" id="range" placeholder="مثال: 1-5 — فاضي = كل الصفحات">
</div>
<div class="field">
  <label for="preview">معاينة</label>
  <textarea id="preview" readonly placeholder="النص هيظهر هنا بعد الاستخراج..."></textarea>
</div>
<div class="btn-row" style="margin-top:0">
  <button class="btn btn-ghost btn-sm" id="copy" type="button">نسخ النص</button>
</div>`,
    run: 'استخراج النص',
    how: [
      'الأداة بتقرأ طبقات النص المخزنة في الملف باستخدام pdf.js، وبتجمعها صفحة صفحة.',
      'بتظهر معاينة أول جزء من النص، وتقدر تنزّل الملف النصي كامل أو تنسخه.',
      'الملفات الماسحة (صور) مفيهاش طبقة نص، فالناتج هيبقى فاضي — محتاجة برنامج OCR.'
    ],
    faq: [
      ['ليه النص طلع فاضي؟', 'الملف على الأغلب صورة ماسحة بدون طبقة نص. الأداة دي بتستخرج النص الموجود فعلاً في الملف، مش بتقرأ الصور.'],
      ['العربي بيطلع صح؟', 'النص بيطلع بترتيب القراءة اللي الملف بيخزنه، وأحيانًا سطور مختلطة في ملفات مصممة بشكل معقد. راجع الناتج قبل ما تستخدمه.'],
      ['فيه حد لعدد الصفحات؟', 'لأ، بس الملفات الكبيرة جدًا بتاخد وقت أطول.']
    ]
  },
  {
    slug: 'istikhraj-suwar-pdf',
    cat: 'pdf',
    name: 'استخراج الصور من PDF',
    short: 'طلّع الصور المدمجة جوه ملف PDF كملفات PNG منفصلة.',
    desc: 'استخرج الصور من ملف PDF أونلاين: الأداة بتجيب الصور المدمجة في الصفحات وتنزّلها كملفات PNG في ملف مضغوط واحد.',
    keywords: 'استخراج صور من pdf, pdf images, صور pdf, استخراج الصور',
    libs: ['pdfjs', 'jszip'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد — الناتج صور PNG في ZIP</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field">
  <label for="minSize">أقل مقاس للصورة (بكسل)</label>
  <select id="minSize">
    <option value="0" selected>كل الصور</option>
    <option value="120">تجاهل الصور الصغيرة (أقل من 120)</option>
    <option value="300">الصور الكبيرة بس (أكبر من 300)</option>
  </select>
</div>`,
    run: 'استخراج الصور',
    how: [
      'الأداة بتمشي على عناصر الرسم في كل صفحة وتلقط الصور المدمجة (مش بترسم الصفحة كلها).',
      'كل صورة بتتحول لـ PNG بحجمها الأصلي اللي جوه الملف، والصور المكررة بتتحسب مرة واحدة.',
      'لو الملف صفحاته ماسحة (صورة لكل صفحة)، النتيجة هتكون صورة لكل صفحة.'
    ],
    faq: [
      ['ليه طلعت صور أقل من المتوقع؟', 'الصور اللي مرسومة كأشكال أو أيقونات متجهة (vector) مش صور مدمجة، فمش بتتستخرج. جرّب أداة «PDF إلى صور» لو عايز كل صفحة كصورة.'],
      ['الصور بجودتها الأصلية؟', 'أيوه، بنفس دقة الصورة المخزنة جوه الملف.'],
      ['بيشتغل مع الملفات الكبيرة؟', 'أيوه، بس خد وقت أطول لأن كل صفحة بتتحلل.']
    ]
  },
  {
    slug: 'himayat-pdf',
    cat: 'pdf',
    name: 'حماية PDF بباسورد',
    short: 'اقفل الملف بكلمة سر بتختارها، مع تحكم في الطباعة والنسخ.',
    desc: 'احمِ ملف PDF بكلمة سر أونلاين بتشفير AES-256. تحدد الباسورد وتسمح أو تمنع الطباعة والنسخ، والملف يتقفل قبل ما يتحفظ على جهازك.',
    keywords: 'حماية pdf, باسورد pdf, تشفير pdf, password pdf',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد — التشفير بيتم على جهازك</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field">
  <label for="pass">كلمة السر</label>
  <input type="password" id="pass" autocomplete="new-password" placeholder="اكتب كلمة سر قوية">
  <p class="hint">مفيش أي مكان بيحفظ الكلمة دي. لو نسيتها، الملف مش هيتفتح — احفظها في مكان آمن.</p>
</div>
<label class="check"><input type="checkbox" id="allowPrint" checked> السماح بالطباعة</label>
<label class="check"><input type="checkbox" id="allowCopy"> السماح بنسخ النص</label>`,
    run: 'قفل الملف',
    how: [
      'الملف بيتقفل بتشفير AES-256 (المعيار الحديث) جوه المتصفح، ومفتاح التشفير بيتولد من كلمة السر اللي كتبتها.',
      'الصلاحيات اللي تختارها بتتحدد جوه الملف: الطباعة والنسخ.',
      'الملف المقفول بيتفتح عادي بكلمة السر في أي قارئ PDF حديث.'
    ],
    faq: [
      ['الكلمة بتتبعت لأي مكان؟', 'لأ. كل حاجة بتتم في الصفحة على جهازك، والملف بيتحفظ مقفول قبل ما ينزل.'],
      ['نسيت كلمة السر، أعمل إيه؟', 'مفيش استرجاع. ده الهدف من التشفير نفسه — احتفظ بنسخة من الملف الأصلي وكلمة السر.'],
      ['بيشتغل على الموبايل؟', 'أيوه، والملف المقفول بيتفتح في قارئ PDF على الموبايل بكلمة السر.']
    ]
  },
  {
    slug: 'izalat-basword-pdf',
    cat: 'pdf',
    name: 'إزالة باسورد PDF',
    short: 'افتح ملف مقفول بكلمة السر وطلّع نسخة من غير قفل.',
    desc: 'شيل كلمة السر من ملف PDF أونلاين: اكتب الباسورد اللي تعرفه، والأداة تطلّع نسخة مفتوحة تقدر تطبعها أو تعدّلها.',
    keywords: 'ازالة باسورد pdf, فك تشفير pdf, remove pdf password, unlock pdf',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF المقفول هنا</p>
  <p class="hint">محتاج كلمة السر اللي الملف اتقفل بيها</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field">
  <label for="pass">كلمة السر</label>
  <input type="password" id="pass" autocomplete="off" placeholder="كلمة سر الملف">
</div>
<p class="hint">الأداة دي مش بتكسر تشفير. بتستخدم كلمة السر اللي معاك عشان تطلّع نسخة من غير قفل — استخدمها في ملفاتك أنت.</p>`,
    run: 'إزالة القفل',
    how: [
      'الأداة بتفتح الملف بكلمة السر وتعيد بناء نسخة جديدة من غير تشفير.',
      'الصفحات والمحتوى بيفضلوا زي ما هم، والقفل بس هو اللي بيتشال.',
      'لو كلمة السر غلط، الأداة بتقولك على طول ومش بتعمل أي ملف.'
    ],
    faq: [
      ['بتشتغل على أي ملف مقفول؟', 'على الملفات المقفولة بكلمة سر بتعرفها. مش بتكسر تشفير ملف مش معاك كلمته.'],
      ['الجودة بتتأثر؟', 'لأ، المحتوى بيتنقل زي ما هو بدون إعادة رسم.'],
      ['الملف الجديد بيتحفظ فين؟', 'على جهازك، زي أي تحميل عادي.']
    ]
  },
  {
    slug: 'tawqi-pdf',
    cat: 'pdf',
    name: 'توقيع PDF',
    short: 'ارسم توقيعك بالماوس أو اللمس وحطه على الصفحة اللي تختارها.',
    desc: 'وقّع ملفات PDF أونلاين: ارسم التوقيع بإيدك على الشاشة، اختار الصفحة ومكان التوقيع وحجمه، والملف يتحفظ موقّع من غير رفع.',
    keywords: 'توقيع pdf, sign pdf, توقيع الكتروني, حط توقيع على ملف',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<p class="file-meta" id="meta"></p>
<div class="field">
  <label>توقيعك (ارسم هنا)</label>
  <div class="canvas-wrap" id="padWrap" style="display:block">
    <canvas id="pad" width="700" height="220" style="width:100%;background:#fff;border-radius:10px;cursor:crosshair"></canvas>
  </div>
  <div class="btn-row" style="margin-top:8px">
    <button class="btn btn-ghost btn-sm" id="clearSig" type="button">مسح التوقيع</button>
  </div>
</div>
<div class="field-row">
  <div class="field">
    <label for="page">الصفحة</label>
    <input type="number" id="page" value="1" min="1" step="1">
  </div>
  <div class="field">
    <label for="pos">المكان</label>
    <select id="pos">
      <option value="br" selected>أسفل يمين</option>
      <option value="bl">أسفل شمال</option>
      <option value="bc">أسفل وسط</option>
      <option value="tr">أعلى يمين</option>
      <option value="tl">أعلى شمال</option>
    </select>
  </div>
  <div class="field">
    <label for="width">عرض التوقيع (نقطة)</label>
    <input type="number" id="width" value="160" min="40" max="500" step="10">
  </div>
</div>`,
    run: 'توقيع الملف',
    how: [
      'بترسم توقيعك بالماوس أو بصبعك على الشاشة، والأداة بتحوّله لصورة شفافة.',
      'بتختار الصفحة والمكان وحجم التوقيع، والتوقيع بيتحط فوق الصفحة في المكان ده.',
      'الملف بيتحفظ على جهازك، والتوقيع بيفضل جزء من الملف في أي قارئ.'
    ],
    faq: [
      ['التوقيع قانوني؟', 'ده توقيع مرئي على الملف (زي الطباعة والتوقيع بالقلم). التوقيع الرقمي المعتمد بشهادة يحتاج خدمة توقيع متخصصة.'],
      ['ممكن أوقّع أكتر من صفحة؟', 'حاليًا صفحة واحدة في كل مرة. لو محتاج أكتر، كرر العملية على الملف الناتج.'],
      ['التوقيع بيتحفظ في مكان؟', 'لأ، الرسم بيفضل في الصفحة وبيمسح أول ما تقفل التاب.']
    ]
  },
  {
    slug: 'ma-lomat-pdf',
    cat: 'pdf',
    name: 'معلومات ملف PDF',
    short: 'اعرف عدد الصفحات ومقاسها وحجم الملف والبيانات المكتوبة جواه.',
    desc: 'اعرض تفاصيل ملف PDF: عدد الصفحات، مقاس أول صفحة، حجم الملف، والعنوان والمؤلف والبرنامج اللي عمل الملف — كله في المتصفح بدون رفع.',
    keywords: 'معلومات pdf, عدد صفحات pdf, pdf info, تفاصيل ملف pdf',
    libs: ['pdf-lib'],
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب ملف PDF هنا</p>
  <p class="hint">ملف واحد — قراءة بس، مفيش تعديل</p>
  <input type="file" id="files" accept="application/pdf,.pdf" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار ملف</button>
</div>
<div id="info" class="stats" style="margin-top:16px"></div>
<p class="file-meta" id="meta"></p>`,
    run: 'قراءة المعلومات',
    how: [
      'الأداة بتقرأ بنية الملف وتطلع عدد الصفحات ومقاساتها والبيانات الوصفية اللي الملف بيحملها.',
      'لو الملف مقفول بكلمة سر، الأداة بتقولك كده وبتعرض عدد الصفحات بس.',
      'مفيش أي تعديل على الملف، ومفيش رفع لأي سيرفر.'
    ],
    faq: [
      ['بيوريني محتوى الصفحات؟', 'لأ، ده ملف تعريفي بالملف نفسه. لمحتوى الصفحات استخدم أداة «استخراج النص» أو «PDF إلى صور».'],
      ['ليه بعض البيانات فاضية؟', 'كتير من البرامج مش بتكتب بيانات وصفية في الملف، وده طبيعي.'],
      ['بيشتغل مع الملفات المقفولة؟', 'بيعرض عدد الصفحات والحجم، لكن مش هيقدر يقرأ بيانات مقفولة.']
    ]
  }
];
