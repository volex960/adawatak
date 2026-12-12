// أدوات النصوص — الدفعة التانية
export const TEXT_TOOLS2 = [
  {
    slug: 'izalat-tashkeel',
    cat: 'text',
    name: 'إزالة التشكيل من النص',
    short: 'شيل الحركات والتشكيل من النص العربي في ثانية.',
    desc: 'أداة إزالة التشكيل من النص العربي: تشيل الفتحة والضمة والكسرة والسكون والشدة والتنوين والتطويل، وتخلي النص نضيف للنسخ أو البحث.',
    keywords: 'ازالة التشكيل, حذف الحركات, تشكيل عربي, remove arabic diacritics',
    ui: `<div class="field">
  <label for="txt">النص المشكّل</label>
  <textarea id="txt" placeholder="الصق النص اللي فيه تشكيل هنا..."></textarea>
</div>
<label class="check"><input type="checkbox" id="tatweel" checked> شيل التطويل (ــــ)</label>
<div class="field">
  <label for="out">الناتج</label>
  <textarea id="out" readonly></textarea>
</div>
<div class="btn-row">
  <button class="btn btn-ghost btn-sm" id="copy" type="button">نسخ الناتج</button>
  <button class="btn btn-ghost btn-sm" id="useAsInput" type="button">اعتماد الناتج كنص جديد</button>
</div>
<p class="file-meta" id="meta"></p>`,
    how: [
      'الأداة بتشيل رموز التشكيل العربية (من U+064B لـ U+0652) وعلامات التنوين والشدة.',
      'التطويل (الكشيدة) بيتشال لو الخيار مفعّل، لأن كتير من الأنظمة بتستخدمه للتنسيق بس.',
      'بتشوف عدد الحروف اللي اتشالت، والنتيجة بتتحدث لحظيًا.'
    ],
    faq: [
      ['بيأثر على الحروف نفسها؟', 'لأ، بيتشال التشكيل بس والحروف والمسافات بتفضل زي ما هي.'],
      ['ليه بشيل التشكيل؟', 'عشان البحث أو التنسيق أو النسخ في أنظمة مش بتتعامل كويس مع الحركات.'],
      ['بيشتغل مع الإنجليزي؟', 'النص الإنجليزي بيفضل زي ما هو، مفيش عليه تغيير.']
    ]
  },
  {
    slug: 'tartib-asr',
    cat: 'text',
    name: 'ترتيب الأسطر',
    short: 'رتّب قائمة أبجديًا أو بالعكس أو حسب طول السطر.',
    desc: 'أداة ترتيب الأسطر: ترتيب أبجدي عربي أو إنجليزي، تصاعدي أو تنازلي، أو حسب طول السطر — مع خيار حذف الفراغات.',
    keywords: 'ترتيب اسطر, ترتيب ابجدي, sort lines, ترتيب قائمة',
    ui: `<div class="field">
  <label for="txt">القائمة</label>
  <textarea id="txt" placeholder="سطر لكل عنصر..."></textarea>
</div>
<div class="field-row">
  <div class="field">
    <label for="mode">طريقة الترتيب</label>
    <select id="mode">
      <option value="az" selected>أبجدي (أ ← ي / A ← Z)</option>
      <option value="za">أبجدي بالعكس</option>
      <option value="len">حسب طول السطر (الأقصر الأول)</option>
      <option value="lenDesc">حسب طول السطر (الأطول الأول)</option>
      <option value="shuffle">ترتيب عشوائي</option>
    </select>
  </div>
</div>
<label class="check"><input type="checkbox" id="dropEmpty" checked> شيل الأسطر الفاضية</label>
<label class="check"><input type="checkbox" id="trim" checked> شيل المسافات الزايدة من الأطراف</label>
<div class="field">
  <label for="out">الناتج</label>
  <textarea id="out" readonly></textarea>
</div>
<div class="btn-row">
  <button class="btn btn-ghost btn-sm" id="copy" type="button">نسخ الناتج</button>
  <button class="btn btn-ghost btn-sm" id="useAsInput" type="button">اعتماد الناتج كقائمة جديدة</button>
</div>`,
    how: [
      'الترتيب الأبجدي بيستخدم مقارنة عربية صحيحة، فالألف والهمزة والأسماء العربية بتترتب زي المتوقع.',
      'ترتيب الطول بيعتمد على عدد الحروف في السطر، والعشوائي بيخلط الترتيب في كل مرة.',
      'النتيجة بتتحدث تلقائي مع أي تغيير في الخيارات.'
    ],
    faq: [
      ['بيفرّق بين الحروف الكبيرة والصغيرة؟', 'الترتيب بيتم بشكل غير حسّاس لحالة الأحرف، فالنتيجة أقرب لترتيب القوائم المعتاد.'],
      ['بيشيل التكرار؟', 'لأ، فيه أداة مخصوصة لإزالة الأسطر المكررة.'],
      ['بيشتغل على قوائم كبيرة؟', 'أيوه، آلاف الأسطر بتترتب في أجزاء من الثانية.']
    ]
  },
  {
    slug: 'aqsam-arqam',
    cat: 'text',
    name: 'تحويل الأرقام العربية',
    short: 'حوّل بين ١٢٣ العربية و123 الإنجليزية في أي نص.',
    desc: 'أداة تحويل الأرقام في النصوص: من الأرقام العربية (١٢٣) للإنجليزية (123) والعكس، مع خيار تحويل الأرقام الفارسية.',
    keywords: 'تحويل ارقام عربية, ارقام هندية, ١٢٣ الى 123, تحويل الارقام',
    ui: `<div class="field">
  <label for="txt">النص</label>
  <textarea id="txt" placeholder="اكتب أو الصق النص اللي فيه أرقام..."></textarea>
</div>
<div class="field-row">
  <div class="field">
    <label for="mode">نوع التحويل</label>
    <select id="mode">
      <option value="toLatin" selected>من العربي (١٢٣) للإنجليزي (123)</option>
      <option value="toArabic">من الإنجليزي (123) للعربي (١٢٣)</option>
    </select>
  </div>
</div>
<div class="field">
  <label for="out">الناتج</label>
  <textarea id="out" readonly></textarea>
</div>
<div class="btn-row">
  <button class="btn btn-ghost btn-sm" id="copy" type="button">نسخ الناتج</button>
  <button class="btn btn-ghost btn-sm" id="useAsInput" type="button">اعتماد الناتج كنص جديد</button>
</div>
<p class="file-meta" id="meta"></p>`,
    how: [
      'التحويل بيتم حرف بحرف بين مجموعتين من الأرقام، من غير ما يلمس باقي النص.',
      'بيتعامل كمان مع الأرقام الفارسية (۱۲۳) لأنها بتظهر كتير في نصوص منسوخة.',
      'بيوريك عدد الأرقام اللي اتحولت.'
    ],
    faq: [
      ['بيغيّر شكل النص التاني؟', 'لأ، الحروف والرموز والمسافات بتفضل زي ما هي بالحرف.'],
      ['ليه الأرقام العربية بتظهر مقلوبة في بعض البرامج؟', 'دي مشكلة اتجاه نص في البرنامج نفسه. الأرقام في الناتج صح، جرّب تلصقها في محرر يدعم الاتجاه من اليمين.'],
      ['بيشتغل مع الأرقام في التواريخ؟', 'أيوه، أي رقم في النص بيتحول.']
    ]
  },
  {
    slug: 'base64',
    cat: 'text',
    name: 'تشفير وفك Base64',
    short: 'حوّل النص لـ Base64 أو فك تشفير نص Base64.',
    desc: 'أداة Base64 أونلاين: تشفير أي نص عربي أو إنجليزي إلى Base64 وفك تشفير Base64 إلى نص، مع دعم كامل للحروف العربية (UTF-8).',
    keywords: 'base64, تشفير base64, فك base64, تحويل نص base64',
    ui: `<div class="field">
  <label for="txt">النص</label>
  <textarea id="txt" placeholder="اكتب النص أو الصق Base64 هنا..."></textarea>
</div>
<div class="btn-row" id="ops" style="margin-top:0">
  <button class="btn btn-ghost btn-sm" data-op="encode" type="button">تشفير إلى Base64</button>
  <button class="btn btn-ghost btn-sm" data-op="decode" type="button">فك التشفير</button>
</div>
<div class="field">
  <label for="out">الناتج</label>
  <textarea id="out" readonly></textarea>
</div>
<div class="btn-row">
  <button class="btn btn-ghost btn-sm" id="copy" type="button">نسخ الناتج</button>
  <button class="btn btn-ghost btn-sm" id="useAsInput" type="button">اعتماد الناتج كنص جديد</button>
</div>
<p class="file-meta" id="meta"></p>`,
    run: '',
    how: [
      'التشفير بيتم على بايتات النص بترميز UTF-8، فالعربي بيطلع Base64 صحيح ومقروء في أي نظام.',
      'فك التشفير بيرجّع النص الأصلي، ولو النص مش Base64 صحيح بيظهرلك رسالة واضحة.',
      'كل حاجة بتتم في الصفحة، مفيش أي إرسال لأي سيرفر.'
    ],
    faq: [
      ['Base64 تشفير آمن؟', 'لأ، ده ترميز مش تشفير. أي حد يقدر يفكّه، استخدمه للنقل والتخزين بس مش لحماية أسرار.'],
      ['بيشتغل مع العربي؟', 'أيوه، الترميز UTF-8 وبيرجع العربي زي ما هو بالظبط.'],
      ['ليه الناتج فيه = في الآخر؟', 'دي حشوة Base64 القياسية لتكميل عدد البايتات، وطبيعي وجودها.']
    ]
  }
];
