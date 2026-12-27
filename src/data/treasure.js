// صيد الكنز (نسخة المراحل المترابطة)
// المرحلة 1 لغز مستقل، وكل مرحلة بعدها (2 و3 و4) مبنية على "السر" اللي طلع من اللي قبلها،
// والمرحلة 5 (القفل الأخير) محتاجة الأسرار الأربعة كلهم.
// كل لغز بيتولّد بالكود وإجابته بتتحسب بالكود، فمفيش خطر سؤال غلط.

const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1))
const pick = (arr) => arr[Math.floor(Math.random() * arr.length)]

// بيمنع اختلاط اتجاه الأرقام والرموز جوه الجمل العربي
const ltr = (s) => '\u2066' + s + '\u2069'

export function shuffle(arr) {
  const a = [...arr]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

// بيوحّد الكتابة: أرقام عربي ← إنجليزي، ويشيل الحركات والمسافات ويوحّد الهمزات
export function normalize(text) {
  return String(text)
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 1632))
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 1776))
    .replace(/[\u064B-\u065F\u0640]/g, '')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/\s+/g, '')
    .toLowerCase()
}

export const ALPHABET = [
  'ا', 'ب', 'ت', 'ث', 'ج', 'ح', 'خ', 'د', 'ذ', 'ر', 'ز', 'س', 'ش', 'ص',
  'ض', 'ط', 'ظ', 'ع', 'غ', 'ف', 'ق', 'ك', 'ل', 'م', 'ن', 'ه', 'و', 'ي',
]

export const stories = [
  {
    id: 'pharaoh',
    icon: '🏺',
    name: 'كنز الفرعون',
    color: '#d97706',
    intro:
      'دخلتوا هرم قديم ولقيتوا خريطة بتقول إن كنز الفرعون مخبّي في آخر قاعة. كل قاعة مقفولة بلغز، وكل مفتاح بتلاقوه بيحمل سر منقوش عليه. الأسرار دي مرتبطة ببعض: سر كل قاعة هو مفتاح لغز القاعة اللي بعدها، والقفل الأخير مش هيتفتح غير بالأسرار كلها. الوقت بيجري، والهرم هيقفل عليكم لو الوقت خلص!',
    stages: ['باب المقبرة', 'ممر الأفاعي', 'غرفة الحراس', 'قاعة النجوم', 'صندوق الفرعون'],
    scenes: [
      'أول باب في المقبرة عليه نقوش غريبة، ولازم تحلّوها عشان يتفتح.',
      'ممر ضيق مليان أفاعي منحوتة على الحيطان. السر اللي لقيتوه في الباب الأول هو مفتاح الشفرة هنا.',
      'حراس الفرعون سابوا لغز عشان محدش يعدّي، وبيتكلم بلغة السر اللي معاكم.',
      'سقف القاعة مرسوم عليه نجوم، وكل نجمة بتخبّي سر مرتبط باللي قبلها.',
      'وصلتوا للصندوق! القفل الأخير بيطلب كل الأسرار اللي جمعتوها.',
    ],
    keys: ['مفتاح عنخ', 'مفتاح الصقر', 'مفتاح الجعران', 'مفتاح النيل', 'مفتاح الشمس'],
    suspects: ['الكاهن', 'الحارس', 'الكاتب', 'الخادم', 'الطبيب'],
    loot: 'قناع الفرعون الذهبي',
    chest: 'صندوق الفرعون',
  },
  {
    id: 'pirates',
    icon: '🏴‍☠️',
    name: 'كنز القراصنة',
    color: '#0e7490',
    intro:
      'وصلتوا لجزيرة مهجورة كان القراصنة بيخبّوا فيها كنزهم. كل مكان على الجزيرة مقفول بلغز، وكل مفتاح عليه سر منقوش. القبطان القديم ربط الألغاز ببعض: سر كل مكان هو مفتاح اللغز اللي بعده، وصندوقه الأخير مش هيتفتح غير بالأسرار كلها. افتحوه قبل ما المد يطلع ويغرق الجزيرة!',
    stages: ['الشاطئ', 'الكهف المظلم', 'سفينة الأشباح', 'برج المنارة', 'صندوق القراصنة'],
    scenes: [
      'على الشاطئ صخرة منقوش عليها لغز من القبطان القديم.',
      'الكهف ضلمة، والرموز اللي على الحيطان مش هتتفك غير بالسر اللي لقيتوه على الشاطئ.',
      'سفينة غرقانة نصها، ولغزها مكتوب بالفحم ومربوط بسر الكهف.',
      'المنارة القديمة نورها بيدور، وفي آخرها لغز بيكمّل اللي قبله.',
      'وصلتوا لصندوق القراصنة! القفل الأخير بيطلب كل الأسرار.',
    ],
    keys: ['مفتاح البوصلة', 'مفتاح المرساة', 'مفتاح الجمجمة', 'مفتاح اللؤلؤ', 'مفتاح القبطان'],
    suspects: ['الطباخ', 'الملاح', 'القبطان', 'المراقب', 'الجاسوس'],
    loot: 'مفتاح الصندوق',
    chest: 'صندوق القراصنة',
  },
  {
    id: 'castle',
    icon: '🏰',
    name: 'كنز القلعة',
    color: '#7c3aed',
    intro:
      'قلعة قديمة بيقولوا إن ملكها خبّى كنزه في غرفة سرية، وسابلكم ألغاز مترابطة. كل غرفة بتديكم سر، والسر ده هو اللي هيفتح لغز الغرفة اللي بعدها، وخزنة الملك محتاجة الأسرار كلها. اجمعوها قبل ما الشمس تغرب وتتقفل القلعة!',
    stages: ['بوابة القلعة', 'المكتبة السرية', 'القبو المظلم', 'البرج العالي', 'غرفة الكنز'],
    scenes: [
      'بوابة القلعة الحديد عليها لغز من الحارس القديم.',
      'المكتبة السرية فيها كتاب مفتوح على صفحة رقمها هو السر اللي لقيتوه عند البوابة.',
      'القبو ضلمة وبارد، والحيطة المحفورة مربوطة بسر المكتبة.',
      'في البرج العالي لغز مكتوب على الشباك بيكمّل اللي قبله.',
      'غرفة الكنز! الخزنة بتطلب كل الأسرار اللي جمعتوها.',
    ],
    keys: ['مفتاح البوابة', 'مفتاح الكتاب', 'مفتاح الشمعة', 'مفتاح التاج', 'مفتاح الملك'],
    suspects: ['الحارس', 'الخادم', 'الأمير', 'الساحر', 'الفارس'],
    loot: 'التاج الذهبي',
    chest: 'خزنة الملك',
  },
  {
    id: 'space',
    icon: '🚀',
    name: 'كنز الفضاء',
    color: '#4f46e5',
    intro:
      'لقيتوا سفينة فضاء ضايعة من سنين، وفيها خزنة مليانة كنوز. كل جزء في السفينة مقفول بلغز، وكل شريحة بتحمل كود سري. أنظمة السفينة مترابطة: كود كل جزء هو مفتاح الجزء اللي بعده، وخزنة السفينة مش هتتفتح غير بالأكواد كلها. افتحوها قبل ما الأكسجين يخلص!',
    stages: ['حطام السفينة', 'غرفة الطاقة', 'مختبر الروبوتات', 'قمرة القيادة', 'خزنة الفضاء'],
    scenes: [
      'مدخل السفينة متضرر، والباب بيطلب كود.',
      'غرفة الطاقة أنوارها بتومض، ومش هتشتغل غير بالكود اللي طلع من المدخل.',
      'روبوت قديم سايب لغز على شاشته مربوط بكود الطاقة.',
      'قمرة القيادة عليها شاشة بتطلب إثبات إنكم بشر، وبتسأل عن كود الروبوت.',
      'وصلتوا للخزنة! القفل الأخير بيطلب كل الأكواد اللي جمعتوها.',
    ],
    keys: ['شريحة الدخول', 'شريحة الطاقة', 'شريحة الروبوت', 'شريحة الملاح', 'شريحة الخزنة'],
    suspects: ['المهندس', 'الطيار', 'القائد', 'العالِم', 'الروبوت'],
    loot: 'بطاقة الخزنة',
    chest: 'خزنة الفضاء',
  },
]

export const tools = [
  { id: 'flash', icon: '🔦', name: 'مصباح', desc: 'يكشف تلميح مجاني' },
  { id: 'sand', icon: '⏳', name: 'ساعة رملية', desc: 'بتزوّد 45 ثانية' },
  { id: 'shield', icon: '🛡️', name: 'درع', desc: 'يلغي أول فخ' },
]

export const HINT_COSTS = [40, 70, 100]

export const TYPE_INFO = {
  numbers: { icon: '🔢', title: 'لغز الأرقام' },
  cipher: { icon: '🔤', title: 'فك الشفرة' },
  order: { icon: '🧩', title: 'رتّب العناصر' },
  logic: { icon: '🧠', title: 'لغز المنطق' },
  odd: { icon: '🔎', title: 'دوّر على المختلف' },
  map: { icon: '🗺️', title: 'اتبع الخريطة' },
  memory: { icon: '🎵', title: 'ذاكرة الألوان' },
  group: { icon: '✋', title: 'لغز جماعي' },
  finale: { icon: '🔐', title: 'القفل الأخير' },
}

const h = (text, fx) => ({ text, fx: fx || null })

// ---------- 1) أرقام ----------
// بنبني متتالية كاملة (20 حد)، وبنعرض أول كام حد.
// من غير سر: السؤال عن الحد اللي بعد الظاهر. بالسر: السؤال عن الحد رقم (س + 5).
function buildSeq(kind, d) {
  const all = []
  let shown
  let h1
  let h2
  let h3
  if (kind === 'quad') {
    const a = rnd(1, d >= 5 ? 4 : 3)
    const b = rnd(0, 5)
    const c = rnd(0, 9)
    for (let n = 1; n <= 20; n++) all.push(a * n * n + b * n + c)
    shown = 6
    h1 = 'اطرح كل رقم من اللي بعده، وبعدين اطرح الفروق دي من بعض.'
    h2 = 'الفروق نفسها مش ثابتة، لكن فروق الفروق ثابتة وقيمتها ' + 2 * a + '.'
    h3 = 'الحد رقم n = ' + a + ' × n² + ' + b + ' × n + ' + c + '.'
  } else if (kind === 'alt') {
    const s = rnd(2, 6)
    const m = rnd(2, 3)
    const minus = d >= 4 && Math.random() < 0.5
    const k = minus ? rnd(1, 3) : rnd(3, 9)
    const j = rnd(1, 4)
    const ops = d >= 5 ? [['×', m], ['+', k], ['−', j]] : [['×', m], [minus ? '−' : '+', k]]
    const apply = (x, op) => (op[0] === '×' ? x * op[1] : op[0] === '+' ? x + op[1] : x - op[1])
    all.push(s)
    for (let i = 1; i < 20; i++) all.push(apply(all[i - 1], ops[(i - 1) % ops.length]))
    // لو طلع أي رقم صفر أو سالب، ابدأ من جديد بقاعدة تانية
    if (all.some((x) => x < 1)) return buildSeq(kind, d)
    shown = ops.length === 3 ? 7 : 6
    h1 = 'الأرقام مش بتتغير بنفس الطريقة كل مرة. دوّر هل في أكتر من عملية بتتكرر بالتبادل.'
    h2 = 'العمليات بتتكرر بالترتيب ده: ' + ops.map((o) => o[0] + ' ' + o[1]).join(' ثم ') + '.'
    h3 = 'ابدأ من ' + s + ' وطبّق العمليات دي بالتبادل واحدة واحدة لحد الحد المطلوب.'
  } else if (kind === 'trib') {
    all.push(rnd(1, 4), rnd(1, 4), rnd(1, 4))
    while (all.length < 20) all.push(all[all.length - 1] + all[all.length - 2] + all[all.length - 3])
    shown = 6
    h1 = 'الرقم بيتكوّن من أرقام قبله. جرّب تجمع أكتر من رقمين.'
    h2 = 'كل رقم (من الرابع) هو مجموع التلاتة أرقام اللي قبله.'
    h3 = 'اكتب الأرقام واحد واحد، وكل رقم هو مجموع آخر 3 أرقام، لحد الحد المطلوب.'
  } else if (kind === 'cubes') {
    const n0 = rnd(1, 3)
    const c = rnd(-3, 6)
    for (let i = 0; i < 20; i++) all.push(Math.pow(n0 + i, 3) + c)
    shown = 5
    const base = n0 === 1 ? 'مكعب ترتيب الرقم' : 'مكعب (ترتيب الرقم + ' + (n0 - 1) + ')'
    const adj = c > 0 ? ' زائد ' + c : c < 0 ? ' ناقص ' + -c : ''
    h1 = 'الأرقام بتكبر بسرعة والفروق كمان بتكبر. فكّر في القوى (مربعات أو مكعبات).'
    h2 = 'كل رقم = ' + base + adj + '.'
    h3 = 'الحد رقم n = مكعب ' + (n0 - 1 === 0 ? 'n' : '(n + ' + (n0 - 1) + ')') + adj + '.'
  } else {
    const a = rnd(2, 15)
    const dd = rnd(3, 9)
    const g = rnd(1, 4)
    const r = rnd(2, 3)
    for (let n = 1; n <= 20; n++) {
      all.push(n % 2 === 1 ? a + ((n - 1) / 2) * dd : g * Math.pow(r, n / 2 - 1))
    }
    shown = 7
    h1 = 'الأرقام اللي في الأماكن الفردية ليها قاعدة، والزوجية ليها قاعدة تانية. افصلهم.'
    h2 = 'الأماكن الزوجية (التاني والرابع والسادس...) كل رقم فيها هو اللي قبله مضروب في ' + r + '.'
    h3 = 'الأماكن الفردية بتزيد ' + dd + ' كل مرة، والزوجية بتتضرب في ' + r + ' كل مرة.'
  }
  return { all, shown, h1, h2, h3 }
}

function genNumbers(d, secret) {
  const pool =
    d <= 3 ? ['quad', 'alt', 'trib']
    : d === 4 ? ['quad', 'alt', 'trib', 'cubes']
    : ['interleave', 'cubes', 'quad', 'alt']
  const kind = pick(pool)
  const seq = buildSeq(kind, d)
  const askIdx = secret ? secret + 5 : seq.shown + 1
  const terms = seq.all.slice(0, seq.shown)
  return {
    type: 'numbers',
    kind: 'text',
    prompt: secret
      ? 'على الباب تسلسل أرقام. اكتب الحد رقم (س + 5) في التسلسل، حيث «س» هو آخر سر لقيتوه في دفتر الأسرار 📜، والحد رقم 1 هو أول رقم ظاهر.'
      : 'على الباب تسلسل أرقام. إيه الرقم اللي بعده؟',
    display: terms.join(' ، ') + ' ، ؟',
    answer: String(seq.all[askIdx - 1]),
    placeholder: 'اكتب الرقم',
    hints: [h(seq.h1), h(seq.h2), h(seq.h3)],
    meta: { terms, kind, all: seq.all, askIdx, secret },
  }
}

// ---------- 2) شفرة ----------
const W4 = ['نجوم', 'خاتم', 'جوهر', 'خنجر', 'عقرب', 'زمرد', 'شراع', 'كهوف']
const W5 = ['صندوق', 'فرعون', 'مفتاح', 'ياقوت', 'سرداب', 'جواهر', 'ثعبان', 'خريطه', 'جزيره', 'بوصله', 'مرساه']
const W6 = ['قراصنه', 'تعويذه', 'مغامره']

function shiftBy(word, fn) {
  return word
    .split('')
    .map((ch, i) => ALPHABET[(((ALPHABET.indexOf(ch) + fn(i)) % 28) + 28) % 28])
    .join('')
}
function mirrorWord(word) {
  return word
    .split('')
    .map((ch) => ALPHABET[27 - ALPHABET.indexOf(ch)])
    .join('')
}
const revWord = (w) => w.split('').reverse().join('')

function genCipher(d, secret) {
  if (secret) {
    const word = pick([...W5, ...W6])
    const encoded = shiftBy(word, (i) => secret * (i + 1))
    return {
      type: 'cipher',
      kind: 'text',
      prompt:
        'الكلمة دي مشفّرة بالسر. الحرف رقم n في الكلمة الأصلية اتحرك (س × n) خطوة لقدّام في الأبجدية: الأول اتحرك س، والتاني 2×س، والتالت 3×س وهكذا. «س» هو آخر سر لقيتوه في دفتر الأسرار 📜. ارجع لورا بنفس العدد لكل حرف عشان تفك الكلمة.',
      display: encoded.split('').join(' '),
      alphabet: true,
      answer: word,
      placeholder: 'اكتب الكلمة بعد فك الشفرة',
      hints: [
        h('فك كل حرف لوحده بشريط الحروف: الأول ارجع بيه س، والتاني ارجع بيه 2×س، وهكذا (والعدّ بيلف بعد الياء للألف).'),
        h('أول حرف في الكلمة الأصلية هو: ' + word[0]),
        h('أول حرفين: ' + word.slice(0, 2)),
      ],
      meta: { encoded, s: secret, mode: 'secret' },
    }
  }

  const pool = d <= 3 ? [...W4, ...W5] : d === 4 ? W5 : [...W5, ...W6]
  const modes =
    d <= 3 ? ['inc', 'alt', 'hidden']
    : d === 4 ? ['inc', 'alt', 'hidden', 'mirror']
    : ['mirror', 'shiftRev', 'inc', 'alt', 'hidden']
  const mode = pick(modes)
  const word = pick(pool)
  let s = rnd(2, 7)
  let encoded
  let prompt
  let hints
  const firstHints = [
    h('أول حرف في الكلمة الأصلية هو: ' + word[0]),
    h('أول حرفين: ' + word.slice(0, 2)),
  ]

  if (mode === 'inc') {
    encoded = shiftBy(word, (i) => s + i)
    prompt =
      'الكلمة دي مشفّرة. أول حرف اتحرك ' + s + ' خطوة لقدّام في الأبجدية، والتاني ' + (s + 1) + '، والتالت ' + (s + 2) +
      ' وهكذا (كل حرف خطوة زيادة عن اللي قبله). ارجع لورا بنفس العدد لكل حرف عشان تفك الكلمة.'
    hints = [h('فك كل حرف لوحده بشريط الحروف تحت، وابدأ بأول حرف: ارجع ' + s + ' خطوة.'), ...firstHints]
  } else if (mode === 'alt') {
    encoded = shiftBy(word, (i) => (i % 2 === 0 ? s : -s))
    prompt =
      'الكلمة دي مشفّرة. الحروف اللي ترتيبها فردي (الأول والتالت والخامس...) اتحركت ' + s +
      ' خطوة لقدّام، والحروف اللي ترتيبها زوجي (التاني والرابع...) اتحركت ' + s +
      ' خطوة لورا. اعكس ده عشان تفك الكلمة.'
    hints = [h('الحرف الأول ارجع بيه ' + s + ' لورا، والتاني اتقدّم بيه ' + s + '، وهكذا بالتبادل.'), ...firstHints]
  } else if (mode === 'hidden') {
    s = rnd(3, 24)
    encoded = shiftBy(word, () => s)
    prompt =
      'الكلمة دي مشفّرة بإزاحة ثابتة مجهولة (كل الحروف اتحركت نفس العدد من الخطوات لقدّام). ' +
      'كل اللي نعرفه إن أول حرف في الكلمة الأصلية هو «' + word[0] +
      '». اكتشف الإزاحة وفك باقي الكلمة.'
    hints = [
      h('قارن أول حرف مشفّر بالحرف «' + word[0] + '» في شريط الحروف، الفرق بينهم هو الإزاحة.'),
      h('الإزاحة هي ' + s + ' خطوة. ارجع بيها لكل حرف.'),
      h('أول حرفين: ' + word.slice(0, 2)),
    ]
  } else if (mode === 'mirror') {
    encoded = revWord(mirrorWord(word))
    prompt =
      'الكلمة دي مشفّرة على مرحلتين: كل حرف اتبدّل بحرفه المقابل من الناحية التانية للأبجدية (ا↔ي ، ب↔و ، ت↔ه ، ث↔ن ...)، ' +
      'وبعدين الكلمة كلها اتعكست (آخر حرف بقى أول حرف). اعمل العكس.'
    hints = [h('ابدأ بعكس الكلمة، وبعدين بدّل كل حرف بالحرف المقابل (الحرف رقم n يقابله رقم 29 − n).'), ...firstHints]
  } else {
    s = rnd(3, 10)
    encoded = revWord(shiftBy(word, () => s))
    prompt =
      'الكلمة دي مشفّرة على مرحلتين: كل حرف اتحرك ' + s + ' خطوة لقدّام في الأبجدية، وبعدين الكلمة كلها اتعكست. اعمل العكس.'
    hints = [h('اعكس الكلمة الأول، وبعدين ارجع ' + s + ' خطوة لورا لكل حرف.'), ...firstHints]
  }

  return {
    type: 'cipher',
    kind: 'text',
    prompt,
    display: encoded.split('').join(' '),
    alphabet: true,
    answer: word,
    placeholder: 'اكتب الكلمة بعد فك الشفرة',
    hints,
    meta: { encoded, s, mode },
  }
}

// ---------- القفل الأخير: محتاج الأسرار الأربعة ----------
function genFinale(secrets) {
  const word = pick(W5)
  const delta = (i) => {
    const sec = secrets[i % 4]
    return sec % 2 === 0 ? sec : -sec
  }
  const encoded = revWord(shiftBy(word, delta))
  return {
    type: 'finale',
    kind: 'text',
    prompt:
      'القفل الأخير! الكلمة مشفّرة بالأسرار الأربعة اللي جمعتوها (س1 وس2 وس3 وس4 في دفتر الأسرار 📜). ' +
      'الحرف رقم 1 في الكلمة الأصلية اتحرك حسب س1، والتاني حسب س2، والتالت حسب س3، والرابع حسب س4، والخامس رجع لـ س1. ' +
      'لو السر زوجي الحرف اتحرك لقدّام بقدر السر، ولو فردي اتحرك لورا بقدر السر. وبعد كده الكلمة كلها اتعكست. فكّوا الشفرة.',
    display: encoded.split('').join(' '),
    alphabet: true,
    answer: word,
    placeholder: 'اكتب كلمة السر النهائية',
    hints: [
      h('اعكس الكلمة المشفّرة الأول عشان ترجع لترتيبها الأصلي، وبعدين فك كل حرف بالسر بتاعه (زوجي: ارجع لورا، فردي: اتقدّم).'),
      h('أول حرف في الكلمة الأصلية هو: ' + word[0]),
      h('أول حرفين: ' + word.slice(0, 2)),
    ],
    meta: { encoded, secrets },
  }
}

// ---------- 3) ترتيب ----------
const PLANETS_BY_SIZE = ['المشتري', 'زحل', 'أورانوس', 'نبتون', 'الأرض', 'الزهرة', 'المريخ', 'عطارد']
const MONTHS = ['يناير', 'فبراير', 'مارس', 'أبريل', 'مايو', 'يونيو', 'يوليو', 'أغسطس', 'سبتمبر', 'أكتوبر', 'نوفمبر', 'ديسمبر']

function pickKeepOrder(list, count) {
  const idx = shuffle(list.map((_, i) => i)).slice(0, count).sort((a, b) => a - b)
  return idx.map((i) => list[i])
}

function finishOrder(correct, rule, hint1, meta) {
  let items = shuffle(correct)
  let guard = 0
  while (items.join('|') === correct.join('|') && guard++ < 50) items = shuffle(correct)
  return {
    type: 'order',
    kind: 'order',
    prompt: rule + ' دوس على العناصر بالترتيب الصح.',
    items,
    correct,
    hints: [
      h(hint1),
      h('أول عنصر هو: ' + correct[0], { reveal: 1 }),
      h('أول عنصرين: ' + correct[0] + ' ثم ' + correct[1], { reveal: 2 }),
    ],
    meta,
  }
}

function genOrder(d, secret) {
  if (secret) {
    const count = d <= 3 ? 6 : 7
    const set = new Set()
    while (set.size < count) set.add(rnd(10, 99))
    const correct = [...set].sort((x, y) => (x % secret) - (y % secret) || x - y).map(String)
    return finishOrder(
      correct,
      'رتّب الأرقام دي حسب الباقي لما تقسم كل رقم على «س» (آخر سر في دفتر الأسرار 📜)، من الأصغر باقي للأكبر. لو باقيين اتساووا، الرقم الأصغر ييجي الأول.',
      'احسب باقي قسمة كل رقم على السر واكتبه جنبه، وبعدين رتّب. والأرقام اللي باقيها واحد رتّبها من الأصغر للأكبر.',
      { kind: 'modsort', secret }
    )
  }

  const kinds =
    d <= 3 ? ['expr', 'digsum', 'months', 'byLast']
    : ['expr', 'digsum', 'months', 'byLast', 'planetsSize']
  const kind = pick(kinds)
  let reverse = Math.random() < 0.5
  const count = d <= 3 ? 5 : d === 4 ? 6 : 7
  let base
  let ruleUp
  let ruleDown
  let hint1

  if (kind === 'expr') {
    const used = new Set()
    const list = []
    let guard = 0
    while (list.length < count && guard++ < 800) {
      const f = rnd(0, 3)
      let text
      let val
      if (f === 0) {
        const a = rnd(3, 12), b = rnd(3, 12)
        text = a + ' × ' + b
        val = a * b
      } else if (f === 1) {
        const a = rnd(5, 40), b = rnd(2, 9), c = rnd(2, 9)
        text = a + ' + ' + b + ' × ' + c
        val = a + b * c
      } else if (f === 2) {
        const a = rnd(40, 99), b = rnd(10, 39)
        text = a + ' − ' + b
        val = a - b
      } else {
        const a = rnd(3, 9), b = rnd(3, 9)
        const c = rnd(1, a * b - 1)
        text = a + ' × ' + b + ' − ' + c
        val = a * b - c
      }
      if (!used.has(val)) {
        used.add(val)
        list.push({ text: ltr(text), val })
      }
    }
    list.sort((x, y) => x.val - y.val)
    base = list.map((x) => x.text)
    ruleUp = 'رتّب العمليات دي من الأصغر ناتج للأكبر (انتبه: الضرب قبل الجمع والطرح).'
    ruleDown = 'رتّب العمليات دي من الأكبر ناتج للأصغر (انتبه: الضرب قبل الجمع والطرح).'
    hint1 = 'احسب ناتج كل عملية لوحدها الأول (الضرب قبل الجمع)، وبعدين رتّب النواتج.'
  } else if (kind === 'digsum') {
    const used = new Set()
    const list = []
    let guard = 0
    while (list.length < count && guard++ < 1500) {
      const n = rnd(100, d >= 4 ? 9999 : 999)
      const sum = String(n).split('').reduce((a, b) => a + Number(b), 0)
      if (!used.has(sum)) {
        used.add(sum)
        list.push({ text: String(n), val: sum })
      }
    }
    list.sort((x, y) => x.val - y.val)
    base = list.map((x) => x.text)
    ruleUp = 'رتّب الأرقام حسب مجموع أرقام كل رقم (مثلاً 305 مجموع أرقامه 8)، من الأصغر مجموعاً للأكبر.'
    ruleDown = 'رتّب الأرقام حسب مجموع أرقام كل رقم (مثلاً 305 مجموع أرقامه 8)، من الأكبر مجموعاً للأصغر.'
    hint1 = 'اكتب مجموع أرقام كل رقم جنبه، وبعدين رتّب المجاميع.'
  } else if (kind === 'months') {
    reverse = false
    const idxs = shuffle(MONTHS.map((_, i) => i)).slice(0, count)
    const start = pick(idxs)
    idxs.sort((a, b) => ((a - start + 12) % 12) - ((b - start + 12) % 12))
    base = idxs.map((i) => MONTHS[i])
    const rule =
      'رتّب الشهور دي بادئ من شهر ' + MONTHS[start] + ' وكمّل بالترتيب الطبيعي للسنة (لو وصلت ديسمبر ارجع ليناير).'
    ruleUp = rule
    ruleDown = rule
    hint1 = 'ابدأ بالشهر المطلوب وعدّ الشهور اللي بعده واحد واحد، ولو وصلت ديسمبر كمّل من يناير.'
  } else if (kind === 'byLast') {
    const used = new Set()
    const list = []
    for (const w of shuffle([...W4, ...W5, ...W6])) {
      const last = w[w.length - 1]
      if (list.length < count && !used.has(last)) {
        used.add(last)
        list.push({ text: w, val: ALPHABET.indexOf(last) })
      }
    }
    list.sort((x, y) => x.val - y.val)
    base = list.map((x) => x.text)
    ruleUp = 'رتّب الكلمات دي أبجدياً (ا، ب، ت، ث...) حسب آخر حرف في كل كلمة، مش أول حرف.'
    ruleDown = 'رتّب الكلمات دي عكس الأبجدية (من الياء للألف) حسب آخر حرف في كل كلمة، مش أول حرف.'
    hint1 = 'تجاهل أول الكلمة، وبص على آخر حرف في كل كلمة بس.'
  } else {
    base = pickKeepOrder(PLANETS_BY_SIZE, count)
    ruleUp = 'رتّب الكواكب من الأكبر حجماً للأصغر.'
    ruleDown = 'رتّب الكواكب من الأصغر حجماً للأكبر.'
    hint1 = 'ابدأ بالكواكب الغازية العملاقة (المشتري وزحل)، وبعدين الصخرية. والأرض أكبر من الزهرة بشوية.'
  }

  const correct = reverse ? [...base].reverse() : base
  return finishOrder(correct, reverse ? ruleDown : ruleUp, hint1, { kind, reverse })
}

// ---------- 4) منطق ----------
// كل جملة إما عن الحرامي (set: واحد من مجموعة) أو عن صدق متكلم سابق (liar)
function evalStatements(sts, T) {
  const tr = []
  sts.forEach((s) => {
    if (s.kind === 'liar') tr.push(s.pol ? tr[s.target] : !tr[s.target])
    else tr.push(s.pol ? s.set.includes(T) : !s.set.includes(T))
  })
  return tr
}

export function solveLogic(statements, n, k = 1) {
  const valid = []
  for (let T = 0; T < n; T++) {
    if (evalStatements(statements, T).filter(Boolean).length === k) valid.push(T)
  }
  return valid
}

function randStatement(i, n) {
  if (i > 0 && Math.random() < 0.35) {
    return { kind: 'liar', target: rnd(0, i - 1), pol: Math.random() < 0.5 }
  }
  const size = Math.random() < 0.5 ? 1 : 2
  return { kind: 'set', set: shuffle([...Array(n).keys()]).slice(0, size), pol: Math.random() < 0.5 }
}

function genLogic(d, story, secret) {
  let n = d >= 5 ? 5 : 4
  let k = d >= 4 ? 2 : 1
  let names = shuffle(story.suspects).slice(0, n)
  let statements = null
  let thief = -1
  for (let need = d >= 4 ? 2 : 1; need >= 0 && !statements; need--) {
    for (let tries = 0; tries < 6000 && !statements; tries++) {
      const st = names.map((_, i) => randStatement(i, n))
      if (secret) {
        // جملة واحدة بتشاور على المتهم عن طريق السر
        st[rnd(0, n - 1)] = { kind: 'set', set: [secret % n], pol: Math.random() < 0.5, secret: true }
      }
      if (st.filter((s) => s.kind === 'liar').length < need) continue
      const valid = solveLogic(st, n, k)
      if (valid.length === 1) {
        statements = st
        thief = valid[0]
      }
    }
  }
  if (!statements) {
    n = 3
    k = 1
    names = names.slice(0, 3)
    statements = [
      { kind: 'set', set: [1], pol: true },
      { kind: 'set', set: [1], pol: false },
      { kind: 'set', set: [1], pol: false },
    ]
    thief = 1
  }
  const nm = (idx, by) => (idx === by ? 'أنا' : names[idx])
  const lines = statements.map((s, by) => {
    let text
    if (s.secret) {
      text =
        'الحرامي ' + (s.pol ? 'هو' : 'مش') + ' المتهم رقم (الباقي من قسمة السر «س» على ' + n + ') + 1'
    } else if (s.kind === 'liar') {
      text = names[s.target] + (s.pol ? ' بيقول الحقيقة' : ' بيكذب')
    } else if (s.set.length === 1) {
      text = 'الحرامي ' + (s.pol ? 'هو ' : 'مش ') + nm(s.set[0], by)
    } else {
      text = s.pol
        ? 'الحرامي إما ' + nm(s.set[0], by) + ' أو ' + nm(s.set[1], by)
        : 'الحرامي مش ' + nm(s.set[0], by) + ' ولا ' + nm(s.set[1], by)
    }
    return { speaker: names[by], text }
  })
  const others = shuffle([...Array(n).keys()].filter((i) => i !== thief))
  const howMany = k === 1 ? 'واحد بس منكم بيقول الحقيقة' : 'اتنين بس منكم بيقولوا الحقيقة'
  const numbered = names.map((x, i) => i + 1 + ') ' + x).join(' ، ')
  return {
    type: 'logic',
    kind: 'logic',
    prompt:
      'واحد منكم سرق ' + story.loot + '. كل واحد قال جملة، و' + howMany + '، وكل الباقي بيكذبوا. ' +
      (secret ? 'المتهمين مرقّمين كده: ' + numbered + '. «س» هو آخر سر لقيتوه في دفتر الأسرار 📜. ' : '') +
      'مين الحرامي؟',
    names,
    lines,
    answer: thief,
    hints: [
      h(
        (secret ? 'احسب الأول رقم المتهم اللي في الجملة اللي فيها السر. ' : '') +
          'وبعدين افترض إن كل واحد هو الحرامي واحد واحد، وعدّ كام جملة بتطلع صح. لازم العدد يطابق اللي في اللغز بالظبط.'
      ),
      h('مش ده الحرامي: ' + names[others[0]], { elim: [others[0]] }),
      h('كمان مش ده الحرامي: ' + names[others[1]], { elim: [others[0], others[1]] }),
    ],
    meta: { statements, k, secret },
  }
}

// ---------- 5) المختلف ----------
const ODD_PAIRS = [
  ['😀', '😃'],
  ['😊', '🙂'],
  ['🕐', '🕜'],
  ['🔶', '🔸'],
  ['🟦', '🔷'],
  ['🍅', '🍎'],
  ['🐶', '🐕'],
  ['🌕', '🌝'],
]

function genOdd(d, secret) {
  const size = d <= 3 ? 7 : 8
  const pair = pick(ODD_PAIRS)
  const flip = Math.random() < 0.5
  const base = flip ? pair[1] : pair[0]
  const odd = flip ? pair[0] : pair[1]

  if (secret) {
    // في كل صف رمز مختلف، بس المطلوب واحد بس: اللي في الصف رقم (س − 2)
    const cells = Array(size * size).fill(base)
    const oddCols = []
    for (let r = 0; r < size; r++) {
      const c = rnd(0, size - 1)
      cells[r * size + c] = odd
      oddCols.push(c)
    }
    const row = secret - 2
    const col = oddCols[row - 1] + 1
    return {
      type: 'odd',
      kind: 'odd',
      prompt:
        'في كل صف فيه رمز مختلف، بس اللغز عايز واحد بس: المختلف اللي في الصف رقم (س − 2) (العد من فوق)، حيث «س» هو آخر سر لقيتوه في دفتر الأسرار 📜. الغلط بيتحسب!',
      size,
      cells,
      answer: (row - 1) * size + (col - 1),
      hints: [
        h('احسب رقم الصف الأول (السر ناقص 2)، وركّز في الصف ده بس وتجاهل الباقي.'),
        h('الصف المطلوب هو رقم ' + row + ' (العد من فوق).', { row }),
        h('الصف ' + row + ' والعمود رقم ' + col + ' (العد من الشمال).', { row, col }),
      ],
      meta: { row, col, secret },
    }
  }

  const idx = rnd(0, size * size - 1)
  const cells = Array.from({ length: size * size }, (_, i) => (i === idx ? odd : base))
  const row = Math.floor(idx / size) + 1
  const col = (idx % size) + 1
  return {
    type: 'odd',
    kind: 'odd',
    prompt: 'كل الرموز شبه بعض جداً إلا واحد بس مختلف بشوية صغيرة. دوس عليه! (الغلط بيتحسب)',
    size,
    cells,
    answer: idx,
    hints: [
      h('الرمز المختلف شبه الباقي جداً، قارن الرموز بالراحة صف صف.'),
      h('هو في الصف رقم ' + row + ' (العد من فوق).', { row }),
      h('الصف ' + row + ' والعمود رقم ' + col + ' (العد من الشمال).', { row, col }),
    ],
    meta: { row, col },
  }
}

// ---------- 6) خريطة (أوامر نسبية: لفّ يمين / شمال / للخلف) ----------
const MAP_EMOJI = [
  '🍎', '🍌', '🍇', '🍉', '🍓', '🍒', '🥝', '🍋', '🥕', '🌽', '🍕', '🍔', '⚽', '🏀', '🎸', '🎲',
  '🚗', '✈️', '🚀', '⭐', '🌙', '☀️', '🌈', '🔔', '🎁', '🍩', '🎈', '🎯', '🎨', '🎧', '🎮', '🧩',
  '🔑', '💎', '🐱', '🐶', '🦁', '🐼', '🌵', '🍄',
]
// الاتجاهات بترتيب عقارب الساعة: فوق، يمين، تحت، شمال (زي ما بتتشاف على الشاشة)
const FACE = [
  { text: 'لفوق', dr: -1, dc: 0 },
  { text: 'لليمين', dr: 0, dc: 1 },
  { text: 'لتحت', dr: 1, dc: 0 },
  { text: 'للشمال', dr: 0, dc: -1 },
]

function genMap(d, secret) {
  const size = d <= 3 ? 5 : 6
  const walks = d <= 3 ? 4 : d === 4 ? 5 : 6
  const cells = shuffle(MAP_EMOJI).slice(0, size * size)
  const inb = (r, c) => r >= 0 && r < size && c >= 0 && c < size
  const pos = (idx) => 'صف ' + (Math.floor(idx / size) + 1) + ' وعمود ' + ((idx % size) + 1)
  for (let attempt = 0; attempt < 3000; attempt++) {
    let r = secret ? Math.floor((secret - 1) / size) : rnd(0, size - 1)
    let c = secret ? (secret - 1) % size : rnd(0, size - 1)
    let f = rnd(0, 3)
    const start = r * size + c
    const moves = [
      {
        text: secret
          ? 'ابدأ من الخانة رقم (س) ووشك ناحية ' + FACE[f].text
          : 'ابدأ من 🟢 ووشك ناحية ' + FACE[f].text,
      },
    ]
    const marks = []
    let ok = true
    for (let w = 0; w < walks; w++) {
      const turns = shuffle([
        { t: 'لفّ يمين', df: 1 },
        { t: 'لفّ شمال', df: 3 },
        { t: 'لفّ للخلف', df: 2 },
        { t: null, df: 0 },
      ])
      let done = false
      for (const tr of turns) {
        const nf = (f + tr.df) % 4
        let max = 0
        while (inb(r + FACE[nf].dr * (max + 1), c + FACE[nf].dc * (max + 1))) max++
        if (max >= 1) {
          const steps = rnd(1, Math.min(3, max))
          if (tr.t) moves.push({ text: tr.t })
          moves.push({ text: steps === 1 ? 'امشي خطوة واحدة' : steps === 2 ? 'امشي خطوتين' : 'امشي 3 خطوات' })
          r += FACE[nf].dr * steps
          c += FACE[nf].dc * steps
          f = nf
          marks.push(r * size + c)
          done = true
          break
        }
      }
      if (!done) {
        ok = false
        break
      }
    }
    const end = r * size + c
    if (!ok || end === start) continue
    const rules =
      '«لفّ يمين/شمال» بالنسبة لاتجاه وشك انت، مش بالنسبة للشاشة (فوق وتحت واليمين والشمال هنا هما اللي على الشاشة). ' +
      'دوس على المكان اللي هتوصله في الآخر.'
    return {
      type: 'map',
      kind: 'map',
      prompt: secret
        ? 'الخانات مرقّمة صف بعد صف: الخانة رقم 1 هي أول خانة فوق على الشمال، ورقم 2 اللي جنبها لليمين، وهكذا لحد آخر الصف وبعدين الصف اللي تحته. «س» هو آخر سر لقيتوه في دفتر الأسرار 📜، وهو رقم الخانة اللي هتبدأ منها (مفيش نقطة خضرا المرة دي). نفّذ الأوامر بالترتيب بالظبط. ' + rules
        : 'ابدأ من النقطة الخضرا 🟢 وانت واقف ووشك ناحية الاتجاه المكتوب، ونفّذ الأوامر بالترتيب بالظبط. ' + rules,
      size,
      cells,
      start: secret ? -1 : start,
      moves,
      answer: end,
      hints: [
        h(
          (secret ? 'الأول حدد الخانة اللي هتبدأ منها بالسر. ' : '') +
            'كل لفّة غيّر فيها اتجاه وشك الأول، وبعدين امشي. اتابع اتجاهك بعد كل أمر.'
        ),
        secret
          ? h('هتبدأ من ' + pos(start) + ' (العد من فوق ومن الشمال).', { mark: start })
          : h('بعد المشية التانية هتبقى في ' + pos(marks[1]) + ' (العد من فوق ومن الشمال).', { mark: marks[1] }),
        h('قبل آخر مشية هتبقى في ' + pos(marks[walks - 2]) + '.', { mark: marks[walks - 2] }),
      ],
      meta: { marks, startIdx: start, secret },
    }
  }
  return genMap(d, secret)
}

// ---------- 7) ذاكرة ----------
export const PAD_COLORS = [
  { id: 0, name: 'أحمر', color: '#ef4444' },
  { id: 1, name: 'أخضر', color: '#22c55e' },
  { id: 2, name: 'أزرق', color: '#3b82f6' },
  { id: 3, name: 'أصفر', color: '#eab308' },
]

function genMemory(d, secret) {
  const skip = secret ? secret - 2 : 0
  const len = secret ? skip + 6 : d <= 3 ? 7 : d === 4 ? 8 : 10
  const seq = Array.from({ length: len }, () => rnd(0, 3))
  const expected = seq.slice(skip)
  return {
    type: 'memory',
    kind: 'memory',
    prompt: secret
      ? 'اتفرجوا على تسلسل الألوان كله، بس تجاهلوا أول (س − 2) لون، وكرروا الباقي بنفس الترتيب بالظبط. «س» هو آخر سر لقيتوه في دفتر الأسرار 📜. أي غلطة وتبدأوا الإدخال من الأول!'
      : 'اتفرجوا على تسلسل الألوان الطويل ده وبعدين كرروه بنفس الترتيب بالظبط. أي غلطة وتبدأوا الإدخال من الأول!',
    seq,
    expected,
    hints: [
      h('هنعيد عليك العرض تاني.', { replay: true }),
      h('عرض تاني، وركّز: أول لون مطلوب هو ' + PAD_COLORS[expected[0]].name + '.', { replay: true }),
      h('عرض أخير، وأول لونين مطلوبين: ' + PAD_COLORS[expected[0]].name + ' ثم ' + PAD_COLORS[expected[1]].name + '.', { replay: true }),
    ],
    meta: { skip, secret },
  }
}

// ---------- 8) جماعي (الإشارات بتعتمد على بعض) ----------
function genGroup(d, secret) {
  const n = d <= 3 ? 4 : 5
  const digits = []
  const clues = []
  for (let i = 0; i < n; i++) {
    let v = rnd(0, 9)
    let expr = null
    if (secret && i === 0) {
      while (v === secret) v = rnd(0, 9)
      if (v % secret === 0 && v / secret >= 2 && Math.random() < 0.5) expr = '[س] × ' + v / secret
      else if (v > secret) expr = '[س] + ' + (v - secret)
      else expr = '[س] − ' + (secret - v)
    } else if (i > 0 && Math.random() < 0.85) {
      const j = rnd(0, i - 1)
      const dj = digits[j]
      const j2 = i > 1 ? pick([...Array(i).keys()].filter((x) => x !== j)) : -1
      const d2 = j2 >= 0 ? digits[j2] : 0
      for (const f of shuffle(['add', 'sub', 'mul', 'two', 'prod', 'diff'])) {
        if (f === 'add' && v - dj >= 1) expr = '[' + (j + 1) + '] + ' + (v - dj)
        else if (f === 'sub' && dj - v >= 1) expr = '[' + (j + 1) + '] − ' + (dj - v)
        else if (f === 'mul' && dj >= 1 && v % dj === 0 && v / dj >= 2) expr = '[' + (j + 1) + '] × ' + v / dj
        else if (f === 'two' && j2 >= 0) {
          const s = dj + d2
          if (s - v >= 1) expr = '[' + (j + 1) + '] + [' + (j2 + 1) + '] − ' + (s - v)
          else if (v - s >= 1) expr = '[' + (j + 1) + '] + [' + (j2 + 1) + '] + ' + (v - s)
        } else if (f === 'prod' && j2 >= 0 && dj >= 2 && d2 >= 2 && dj * d2 === v) {
          expr = '[' + (j + 1) + '] × [' + (j2 + 1) + ']'
        } else if (f === 'diff' && j2 >= 0 && v - (dj - d2) >= 1) {
          expr = '[' + (j + 1) + '] − [' + (j2 + 1) + '] + ' + (v - (dj - d2))
        }
        if (expr) break
      }
    }
    if (!expr) {
      let a
      let b
      do {
        a = rnd(2, 9)
        b = rnd(2, 9)
      } while (a * b < v)
      const c = a * b - v
      expr = c === 0 ? a + ' × ' + b : a + ' × ' + b + ' − ' + c
    }
    digits.push(v)
    clues.push({ expr, order: i + 1 })
  }
  const answer = digits.join('')
  return {
    type: 'group',
    kind: 'group',
    prompt:
      'كود الباب من ' + n + ' أرقام. كل إشارة (بتظهر لواحد ولمدة 6 ثواني وتختفي) بتدّي رقم واحد من الكود بالترتيب. ' +
      'لو لقيتوا رقم بين أقواس زي [2] جوه إشارة، معناه «رقم الإشارة 2»، وصاحبها لازم يقولكم عليه.' +
      (secret ? ' وكلمة [س] معناها السر: آخر سر لقيتوه في دفتر الأسرار 📜.' : '') +
      ' اتفقوا ورتّبوا الكلام واكتبوا الكود.',
    clues,
    answer,
    placeholder: 'اكتب الكود (' + n + ' أرقام)',
    hints: [
      h('ابدأوا بالإشارات اللي مفيهاش أقواس [ ] (أو اللي فيها السر بس)، وبعدين ركّبوا الباقي واحدة واحدة.'),
      h('أول رقم في الكود هو ' + digits[0] + '.', { digit: 1 }),
      h('أول رقمين: ' + digits[0] + ' و' + digits[1] + '.', { digit: 2 }),
    ],
    meta: { secret },
  }
}

// secret: سر المرحلة اللي فاتت (أو null)، secrets: الأسرار الأربعة (للقفل الأخير)
export function genPuzzle(type, d, story, secret = null, secrets = []) {
  const p =
    type === 'numbers' ? genNumbers(d, secret)
    : type === 'cipher' ? genCipher(d, secret)
    : type === 'order' ? genOrder(d, secret)
    : type === 'logic' ? genLogic(d, story, secret)
    : type === 'odd' ? genOdd(d, secret)
    : type === 'map' ? genMap(d, secret)
    : type === 'memory' ? genMemory(d, secret)
    : type === 'finale' ? genFinale(secrets)
    : genGroup(d, secret)
  return { ...p, level: d, info: TYPE_INFO[type] }
}

// مغامرة كاملة: 4 ألغاز مترابطة + القفل الأخير.
// المرحلة 1 مستقلة، وكل مرحلة (2 لـ 4) بتستخدم سر المرحلة اللي قبلها، والخامسة بتستخدم الأربعة.
export function buildAdventure(story) {
  const types = shuffle(['numbers', 'cipher', 'order', 'logic', 'odd', 'map', 'memory', 'group']).slice(0, 4)
  const levels = [3, 3, 4, 4]
  const tokens = []
  const puzzles = []
  for (let i = 0; i < 4; i++) {
    const secret = i === 0 ? null : tokens[i - 1]
    const p = genPuzzle(types[i], levels[i], story, secret)
    const token = rnd(3, 9)
    tokens.push(token)
    puzzles.push({ ...p, token, usesSecret: secret !== null, usesAll: false })
  }
  puzzles.push({ ...genPuzzle('finale', 5, story, null, tokens), token: null, usesSecret: false, usesAll: true })
  return puzzles
}