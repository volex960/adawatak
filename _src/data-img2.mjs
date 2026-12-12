// أدوات الصور — الدفعة التانية
export const IMG_TOOLS2 = [
  {
    slug: 'damj-suwar',
    cat: 'img',
    name: 'دمج صور',
    short: 'اجمع كذا صورة في صورة واحدة جنب بعض أو فوق بعض أو في شبكة.',
    desc: 'ادمج الصور أونلاين في صورة واحدة: فوق بعض (طولي)، جنب بعض (عرضي)، أو شبكة أعمدة، مع تحكم في المسافة والخلفية.',
    keywords: 'دمج صور, جمع الصور, merge images, ضم صور في صورة',
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب صور هنا</p>
  <p class="hint">صورة أو أكتر — الترتيب هو ترتيب الدمج</p>
  <input type="file" id="files" accept="image/*" multiple hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار صور</button>
</div>
<ol class="filelist" id="list" aria-live="polite"></ol>
<div class="btn-row"><button class="btn btn-ghost btn-sm" id="clear" type="button" hidden>مسح القائمة</button></div>
<div class="field-row">
  <div class="field">
    <label for="dir">طريقة الدمج</label>
    <select id="dir">
      <option value="v" selected>فوق بعض (طولي)</option>
      <option value="h">جنب بعض (عرضي)</option>
      <option value="grid">شبكة</option>
    </select>
  </div>
  <div class="field" id="colsField" hidden>
    <label for="cols">عدد الأعمدة</label>
    <input type="number" id="cols" value="2" min="1" max="6" step="1">
  </div>
  <div class="field">
    <label for="gap">المسافة بين الصور (بكسل)</label>
    <input type="number" id="gap" value="0" min="0" max="200" step="4">
  </div>
</div>
<div class="field-row">
  <div class="field">
    <label for="bg">لون الخلفية</label>
    <input type="text" id="bg" value="#ffffff" placeholder="#ffffff">
  </div>
  <div class="field">
    <label for="align">محاذاة الصور</label>
    <select id="align">
      <option value="center" selected>في الوسط</option>
      <option value="start">من البداية</option>
      <option value="stretch">تمديد بعرض الصورة الأكبر</option>
    </select>
  </div>
</div>`,
    run: 'دمج الصور',
    how: [
      'الأداة بتقرأ أبعاد كل صورة وترسمهم على canvas واحد بالترتيب اللي في القائمة.',
      'في الدمج الطولي بيتم تمديد العرض لأعرض صورة، وفي العرضي بيتم تمديد الطول لأطول صورة، والشبكة بتوزعهم على الأعمدة اللي تختارها.',
      'الناتج PNG بجودة كاملة (أو JPEG لو الصور كبيرة جدًا) وبيتحمّل على جهازك.'
    ],
    faq: [
      ['الصور بأحجام مختلفة، بتتعامل إزاي؟', 'بتتحاذى في الوسط أو من البداية حسب اختيارك، وبتتحط بحجمها الأصلي من غير تشويه.'],
      ['فيه حد لعدد الصور؟', 'عمليًا ٢٠–٣٠ صورة حسب مقاساتها وذاكرة جهازك.'],
      ['بيشتغل مع الشفافية؟', 'أيوه، صور PNG الشفافة بتحافظ على شفافيتها والناتج PNG.']
    ]
  },
  {
    slug: 'tadwir-suwar',
    cat: 'img',
    name: 'تدوير صورة',
    short: 'لف الصورة 90 أو 180 أو 270 درجة أو اعكسها أفقي ورأسي.',
    desc: 'دوّر الصور أونلاين بزاوية 90 أو 180 أو 270 درجة، واعكسها أفقيًا أو رأسيًا. يقبل مجموعة صور مرة واحدة بدون رفع.',
    keywords: 'تدوير صورة, عكس صورة, rotate image, قلب صورة',
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب صور هنا</p>
  <p class="hint">صورة أو أكتر</p>
  <input type="file" id="files" accept="image/*" multiple hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار صور</button>
</div>
<ol class="filelist" id="list" aria-live="polite"></ol>
<div class="btn-row"><button class="btn btn-ghost btn-sm" id="clear" type="button" hidden>مسح القائمة</button></div>
<div class="field-row">
  <div class="field">
    <label for="angle">الزاوية</label>
    <select id="angle">
      <option value="90" selected>90° (مع عقارب الساعة)</option>
      <option value="180">180°</option>
      <option value="270">270°</option>
    </select>
  </div>
  <div class="field">
    <label for="flip">عكس</label>
    <select id="flip">
      <option value="none" selected>بدون</option>
      <option value="h">أفقي (مراية)</option>
      <option value="v">رأسي</option>
    </select>
  </div>
  <div class="field">
    <label for="format">الصيغة</label>
    <select id="format">
      <option value="same" selected>نفس صيغة الأصل</option>
      <option value="image/jpeg">JPG</option>
      <option value="image/png">PNG</option>
    </select>
  </div>
</div>`,
    run: 'تدوير الصور',
    how: [
      'الأداة بترسم الصورة على canvas جديد بمقاسات مقلوبة (العرض والطول بيتبدلوا في 90 و270).',
      'العكس بيتم بضرب الإحداثيات في -1، فالصورة بتطلع مراية بدون فقد جودة.',
      'الناتج بيحمل بنفس الصيغة الأصلية أو بالصيغة اللي تختارها.'
    ],
    faq: [
      ['الجودة بتتأثر؟', 'لأ في PNG. في JPG بيتم إعادة ضغط بجودة عالية.'],
      ['بيصحح صور الموبايل المقلوبة؟', 'أيوه، ده أشهر استخدام للأداة.'],
      ['ممكن أدوّر وأعكس في نفس الوقت؟', 'أيوه، الزاوية والعكس بيتطبقوا مع بعض.']
    ]
  },
  {
    slug: 'alama-maiya-suwar',
    cat: 'img',
    name: 'علامة مائية على صورة',
    short: 'حط نص عربي على صورتك في المكان والحجم اللي تختاره.',
    desc: 'أضف علامة مائية نصية على صورك أونلاين: نص عربي أو إنجليزي، بتحديد المكان والحجم واللون والشفافية. بدون رفع الصور لأي سيرفر.',
    keywords: 'علامة مائية على صورة, watermark image, كتابة على صورة, حماية صور',
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب صورة هنا</p>
  <p class="hint">صورة واحدة في المرة</p>
  <input type="file" id="files" accept="image/*" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار صورة</button>
</div>
<p class="file-meta" id="meta"></p>
<div id="editor" hidden>
  <div class="field">
    <label for="text">نص العلامة</label>
    <input type="text" id="text" value="© اسمك" maxlength="60">
  </div>
  <div class="field-row">
    <div class="field">
      <label for="pos">المكان</label>
      <select id="pos">
        <option value="br" selected>أسفل يمين</option>
        <option value="bl">أسفل شمال</option>
        <option value="bc">أسفل وسط</option>
        <option value="tr">أعلى يمين</option>
        <option value="tl">أعلى شمال</option>
        <option value="center">في النص</option>
      </select>
    </div>
    <div class="field">
      <label for="size">حجم الخط (% من العرض)</label>
      <input type="number" id="size" value="5" min="1" max="20" step="1">
    </div>
  </div>
  <div class="field-row">
    <div class="field">
      <label for="color">لون النص</label>
      <input type="text" id="color" value="#ffffff">
    </div>
    <div class="field">
      <label for="opacity">الشفافية: <b id="opacityVal">85%</b></label>
      <input type="range" id="opacity" min="20" max="100" step="5" value="85">
    </div>
  </div>
  <label class="check"><input type="checkbox" id="shadow" checked> ظل خفيف ورا النص (يبان على أي لون)</label>
</div>`,
    run: 'إضافة العلامة',
    how: [
      'النص بيترسم على الصورة نفسها بالحجم النسبي لعرض الصورة، فبيبان بنفس الشكل على أي مقاس.',
      'الظل الخفيف بيخلي النص مقروء على الخلفيات الفاتحة والغامقة.',
      'الناتج بيتحمل بنفس صيغة الصورة الأصلية وبجودة عالية.'
    ],
    faq: [
      ['النص العربي بيطلع صح؟', 'أيوه، الرسم بيتم في المتصفح اللي بيعرض العربي بشكل صحيح.'],
      ['ممكن أمسح العلامة بعدين؟', 'لأ، العلامة بتتحرق في الصورة. احتفظ بالأصل.'],
      ['بيشتغل مع صور كتير؟', 'صورة واحدة في المرة حاليًا.']
    ]
  },
  {
    slug: 'tahwil-heic',
    cat: 'img',
    name: 'تحويل صور HEIC',
    short: 'حوّل صور الآيفون HEIC إلى JPG أو PNG تفتح على أي جهاز.',
    desc: 'حوّل صور HEIC من الآيفون إلى JPG أو PNG أونلاين. التحويل بيتم جوه المتصفح، وصورك مش بتترفع على أي سيرفر.',
    keywords: 'تحويل heic, heic الى jpg, صور الايفون, heic to png',
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب صور HEIC هنا</p>
  <p class="hint">صور الآيفون (HEIC/HEIF) — التحويل بياخد لحظة أول مرة</p>
  <input type="file" id="files" accept=".heic,.heif,image/heic,image/heif" multiple hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار صور</button>
</div>
<ol class="filelist" id="list" aria-live="polite"></ol>
<div class="btn-row"><button class="btn btn-ghost btn-sm" id="clear" type="button" hidden>مسح القائمة</button></div>
<div class="field-row">
  <div class="field">
    <label for="format">الصيغة الناتجة</label>
    <select id="format">
      <option value="image/jpeg" selected>JPG</option>
      <option value="image/png">PNG</option>
    </select>
  </div>
  <div class="field" id="qualityField">
    <label for="quality">الجودة: <b id="qualityVal">90%</b></label>
    <input type="range" id="quality" min="50" max="100" step="5" value="90">
  </div>
</div>`,
    run: 'تحويل الصور',
    how: [
      'المتصفحات العادية مش بتفتح HEIC، فالأداة بتحمّل مشغّل libheif (نسخة WebAssembly) وتفك الصورة بيه.',
      'الصورة بتتحول لـ canvas وبعدين لـ JPG أو PNG، وبتتحمل على جهازك.',
      'المشغّل بيحمّل مرة واحدة بس في أول استخدام، وبعدها التحويل بيبقى سريع.'
    ],
    faq: [
      ['ليه أول تحويل بياخد وقت؟', 'لأن مشغّل HEIC (حوالي ٢ ميجا) بيتحمّل مرة واحدة. بعدها بيبقى محفوظ في المتصفح.'],
      ['بيحافظ على بيانات الصورة (EXIF)؟', 'لأ، الصورة الناتجة فيها الصورة نفسها بدون بيانات الكاميرا والموقع.'],
      ['ينفع لصور Live Photo؟', 'بيحوّل الصورة الثابتة. فيديو اللايف مش بيتحول.']
    ]
  }
];
