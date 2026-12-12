// أدوات الصور
export const IMG_TOOLS = [
  {
    slug: 'tahwil-suwar',
    cat: 'img',
    name: 'تحويل صيغ الصور',
    short: 'حوّل بين JPG وPNG وWebP بجودة تختارها.',
    desc: 'حوّل صيغة الصور أونلاين بين JPG وPNG وWebP. تقدر تحوّل صورة أو مجموعة صور مرة واحدة، وتنزّل النتيجة فردية أو في ملف ZIP.',
    keywords: 'تحويل صور, jpg to png, png to jpg, webp, تحويل صيغ الصور',
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب صور هنا</p>
  <p class="hint">JPG أو PNG أو WebP أو GIF — صورة أو أكتر</p>
  <input type="file" id="files" accept="image/*" multiple hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار صور</button>
</div>
<ol class="filelist" id="list" aria-live="polite"></ol>
<div class="btn-row"><button class="btn btn-ghost btn-sm" id="clear" type="button" hidden>مسح القائمة</button></div>
<div class="field-row">
  <div class="field">
    <label for="format">الصيغة المطلوبة</label>
    <select id="format">
      <option value="image/jpeg" selected>JPG</option>
      <option value="image/png">PNG</option>
      <option value="image/webp">WebP</option>
    </select>
  </div>
  <div class="field" id="qualityField">
    <label for="quality">الجودة: <b id="qualityVal">85%</b></label>
    <input type="range" id="quality" min="40" max="100" step="5" value="85">
  </div>
</div>`,
    run: 'تحويل الصور',
    how: [
      'الصورة بتترسم على canvas جوه المتصفح وبتتصدّر بالصيغة الجديدة عن طريق واجهة المتصفح نفسها.',
      'لما تحوّل لـ JPG بيتم وضع خلفية بيضاء مكان الشفافية، لأن JPG مش بيدعم الشفافية.',
      'لو عندك أكتر من صورة، النتيجة كلها بتتجمع في ZIP بضغطة واحدة.'
    ],
    faq: [
      ['الشفافية بتفضل موجودة؟', 'في PNG وWebP أيوه. في JPG لأ، وبتتحول لخلفية بيضاء.'],
      ['WebP بيتحول صح؟', 'أيوه، المتصفحات الحديثة بتقرأ WebP وبتصدّره عادي.'],
      ['بيقلل الجودة؟', 'لو اخترت جودة أقل من 100% في JPG أو WebP بيحصل ضغط. PNG دائمًا بدون فقد.']
    ]
  },
  {
    slug: 'taghyir-maqas',
    cat: 'img',
    name: 'تغيير مقاس صورة',
    short: 'كبّر أو صغّر الصورة بالبكسل أو بالنسبة مع الحفاظ على النسب.',
    desc: 'غيّر مقاس الصور أونلاين بالبكسل أو بالنسبة المئوية، مع خيار الحفاظ على النسبة الأصلية. يدعم مجموعة صور مرة واحدة.',
    keywords: 'تغيير مقاس صورة, resize image, تصغير صورة, تكبير صورة',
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
    <label for="width">العرض (بكسل)</label>
    <input type="number" id="width" min="1" step="1" placeholder="مثال: 1200">
  </div>
  <div class="field">
    <label for="height">الارتفاع (بكسل)</label>
    <input type="number" id="height" min="1" step="1" placeholder="مثال: 800">
  </div>
</div>
<label class="check"><input type="checkbox" id="keep" checked> الحفاظ على نسبة العرض للارتفاع</label>
<p class="hint">لو حطيت قيمة واحدة بس، التانية بتتحسب تلقائي لما يكون الخيار فوق مفعّل.</p>
<div class="field-row">
  <div class="field">
    <label for="format">صيغة النتيجة</label>
    <select id="format">
      <option value="same" selected>نفس صيغة الأصل</option>
      <option value="image/jpeg">JPG</option>
      <option value="image/png">PNG</option>
      <option value="image/webp">WebP</option>
    </select>
  </div>
  <div class="field" id="qualityField" hidden>
    <label for="quality">الجودة: <b id="qualityVal">88%</b></label>
    <input type="range" id="quality" min="40" max="100" step="5" value="88">
  </div>
</div>`,
    run: 'تغيير المقاس',
    how: [
      'الأداة بتقرأ أبعاد الصورة الأصلية وتظهرها، وبتعيد رسمها على canvas بالمقاس الجديد.',
      'لو خلّيت «الحفاظ على النسبة» مفعّل وحطيت قيمة واحدة، البُعد التاني بيتحسب بنفس نسبة الأصل عشان الصورة متتشوهش.',
      'التصغير بيتم بجودة عالية، والتكبير فوق المقاس الأصلي بيقلل الحدة شوية لأن التفاصيل مش موجودة أصلاً.'
    ],
    faq: [
      ['التكبير بيرجع التفاصيل؟', 'لأ. التكبير بيزوّد عدد البكسلات بس، والتفاصيل اللي مش موجودة في الأصل مش بتظهر.'],
      ['ممكن أغيّر مقاس كذا صورة مرة واحدة؟', 'أيوه، نفس المقاس بيتطبق على كل الصور في القائمة.'],
      ['المقاس الأصلي بيظهر فين؟', 'جنب كل صورة في القائمة، وبعد التنفيذ بتظهر الأبعاد القديمة والجديدة.']
    ]
  },
  {
    slug: 'qas-suwar',
    cat: 'img',
    name: 'قص صورة',
    short: 'اقتطع الجزء اللي محتاجه من الصورة بالسحب أو بالأرقام.',
    desc: 'قص الصور أونلاين بالسحب على الصورة أو بإدخال الأبعاد. مقاسات جاهزة زي المربع و16:9، والنتيجة بجودتها الأصلية.',
    keywords: 'قص صورة, crop image, اقتطاع صورة, قص الصور اونلاين',
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب صورة هنا</p>
  <p class="hint">صورة واحدة — بعدها اسحب الماوس على الجزء اللي عايزه</p>
  <input type="file" id="files" accept="image/*" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار صورة</button>
</div>
<p class="file-meta" id="meta"></p>
<div id="editor" hidden>
  <div class="btn-row" style="margin:0 0 10px">
    <button class="btn btn-ghost btn-sm" type="button" data-preset="free">حر</button>
    <button class="btn btn-ghost btn-sm" type="button" data-preset="1:1">مربع 1:1</button>
    <button class="btn btn-ghost btn-sm" type="button" data-preset="16:9">16:9</button>
    <button class="btn btn-ghost btn-sm" type="button" data-preset="4:5">4:5</button>
    <button class="btn btn-ghost btn-sm" type="button" data-preset="reset">تحديد الكل</button>
  </div>
  <div class="canvas-wrap" id="wrap">
    <canvas id="cv"></canvas>
    <div class="sel" id="sel" hidden></div>
  </div>
  <div class="field-row" style="margin-top:14px">
    <div class="field"><label for="cx">X</label><input type="number" id="cx" value="0" min="0" step="1"></div>
    <div class="field"><label for="cy">Y</label><input type="number" id="cy" value="0" min="0" step="1"></div>
    <div class="field"><label for="cw">العرض</label><input type="number" id="cw" value="0" min="1" step="1"></div>
    <div class="field"><label for="ch">الارتفاع</label><input type="number" id="ch" value="0" min="1" step="1"></div>
  </div>
</div>`,
    run: 'قص الصورة',
    how: [
      'الصورة بتتعرض بحجم مناسب للشاشة، وأنت بتسحب مستطيل على الجزء اللي عايزه.',
      'الأرقام بتتحول تلقائي لمقاس الصورة الأصلي، فالنتيجة بتطلع بجودة كاملة مش بحجم العرض.',
      'المقاسات الجاهزة (1:1 و16:9 و4:5) بتخلي المستطيل بنسبة ثابتة وأنت بتسحب.'
    ],
    faq: [
      ['القص بيقلل الجودة؟', 'لأ، الأداة بتقص البكسلات الأصلية من غير إعادة ضغط إلا لو اخترت صيغة مختلفة.'],
      ['ممكن أرجع للتحديد الأصلي؟', 'أيوه، دوس «تحديد الكل» وبعدها اسحب من جديد.'],
      ['بيشتغل على الموبايل باللمس؟', 'أيوه، السحب باللمس مدعوم.']
    ]
  },
  {
    slug: 'izalat-khalfiya',
    cat: 'img',
    name: 'إزالة خلفية صورة',
    short: 'امسح الخلفية بلون واحد (أبيض أو غيره) وطلّع صورة PNG شفافة.',
    desc: 'شيل خلفية الصورة أونلاين: دوس على لون الخلفية والأداة بتمسحه وتطلعلك صورة PNG بخلفية شفافة. مناسبة للصور بلون خلفية موحّد.',
    keywords: 'ازالة خلفية, remove background, خلفية شفافة, png شفاف',
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب صورة هنا</p>
  <p class="hint">أفضل نتيجة مع خلفية بلون واحد (أبيض، أزرق، أخضر...) — بعد التحميل دوس على الخلفية</p>
  <input type="file" id="files" accept="image/*" hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار صورة</button>
</div>
<p class="file-meta" id="meta"></p>
<div id="editor" hidden>
  <div class="canvas-wrap" id="wrap"><canvas id="cv"></canvas></div>
  <div class="field-row" style="margin-top:14px">
    <div class="field">
      <label for="tol">حساسية المسح: <b id="tolVal">32</b></label>
      <input type="range" id="tol" min="4" max="120" step="2" value="32">
      <p class="hint">كل ما تزوّد، بيمسح ألوان أبعد عن اللون اللي دوست عليه.</p>
    </div>
    <div class="field">
      <label for="mode">طريقة المسح</label>
      <select id="mode">
        <option value="flood" selected>من نقطة الضغط (متصل بس)</option>
        <option value="global">نفس اللون في الصورة كلها</option>
      </select>
    </div>
  </div>
  <label class="check"><input type="checkbox" id="edge" checked> تنعيم الحواف (حواف أقل خشونة)</label>
</div>`,
    run: 'إزالة الخلفية',
    how: [
      'بتدوس على لون الخلفية في الصورة، والأداة بتقرأ لون البكسل في المكان ده.',
      'وضع «من نقطة الضغط» بيمسح المناطق المتصلة بنفس اللون (زي خلفية استوديو)، ووضع «نفس اللون» بيمسح اللون من الصورة كلها.',
      'الحساسية بتحدد قد إيه اللون لازم يكون قريب عشان يتمسح، والتنعيم بيقلل الخشونة على الحواف. النتيجة PNG بخلفية شفافة.'
    ],
    faq: [
      ['بيشتغل مع أي صورة؟', 'أحسن نتيجة مع خلفية لونها قريب من الموحّد (أبيض، أزرق، رمادي فاتح). الصور بخلفيات معقدة أو إضاءة متدرجة محتاجة أدوات ذكاء اصطناعي.'],
      ['ليه الحواف فيها بقايا لون؟', 'زوّد الحساسية شوية أو فعّل التنعيم. لو الخلفية متدرجة، جرّب الوضع التاني.'],
      ['الشفافية بتتحفظ؟', 'أيوه، النتيجة PNG وبتفتح بخلفية شفافة في أي برنامج يدعم PNG.']
    ]
  },
  {
    slug: 'daght-suwar',
    cat: 'img',
    name: 'ضغط صورة',
    short: 'قلّل حجم الصور بجودة ومقاس تحددهما.',
    desc: 'اضغط الصور أونلاين وقلّل حجمها قبل ما تبعتها أو ترفعها. تختار الجودة وأقصى عرض، والأداة بتوريك الحجم قبل وبعد.',
    keywords: 'ضغط صورة, تصغير حجم صورة, compress image, ضغط الصور',
    ui: `<div class="drop" id="drop">
  <p class="big">اسحب صور هنا</p>
  <p class="hint">صورة أو أكتر — الأداة بتوريك الحجم قبل وبعد</p>
  <input type="file" id="files" accept="image/*" multiple hidden>
  <button class="btn btn-ghost" id="pick" type="button">اختيار صور</button>
</div>
<ol class="filelist" id="list" aria-live="polite"></ol>
<div class="btn-row"><button class="btn btn-ghost btn-sm" id="clear" type="button" hidden>مسح القائمة</button></div>
<div class="field-row">
  <div class="field">
    <label for="quality">الجودة: <b id="qualityVal">70%</b></label>
    <input type="range" id="quality" min="30" max="95" step="5" value="70">
  </div>
  <div class="field">
    <label for="maxw">أقصى عرض (بكسل)</label>
    <select id="maxw">
      <option value="0" selected>من غير تغيير</option>
      <option value="1920">1920 (Full HD)</option>
      <option value="1280">1280 (HD)</option>
      <option value="1080">1080 (سوشيال)</option>
      <option value="800">800 (ويب سريع)</option>
    </select>
  </div>
  <div class="field">
    <label for="format">الصيغة</label>
    <select id="format">
      <option value="image/jpeg" selected>JPG</option>
      <option value="image/webp">WebP (أصغر عادة)</option>
    </select>
  </div>
</div>`,
    run: 'ضغط الصور',
    how: [
      'الأداة بتعيد تصدير الصورة بالجودة اللي تختارها، وبتصغّر المقاس لو حطيت أقصى عرض.',
      'بتشوف الحجم الأصلي والحجم الجديد لكل صورة، وتنزّل اللي تحبه.',
      'WebP غالبًا بيطلع أصغر من JPG بنفس الجودة، بس مش كل البرامج القديمة بتفتحه.'
    ],
    faq: [
      ['الجودة قد إيه مناسبة؟', '70–80% كافية لمعظم صور الويب. للأرشيف أو الطباعة خليك 90%+.'],
      ['الضغط بيغيّر أبعاد الصورة؟', 'بس لو اخترت «أقصى عرض». لو سبتها «من غير تغيير» الأبعاد بتفضل زي ما هي.'],
      ['الصورة ممكن تطلع أكبر؟', 'نادرًا، لو الصورة الأصلية مضغوطة جدًا. الأداة بتوريك الحجمين قبل التحميل.']
    ]
  }
];
