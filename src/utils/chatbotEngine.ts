import { INSTAGRAM_URL, TELEGRAM_URL } from '../data/translations';
import { resolveReplyLanguage, type ChatLangMode, type Lang } from './i18nHelpers';

export type TopicId =
  | 'math'
  | 'unitConvert'
  | 'rebarWeight'
  | 'concreteVolume'
  | 'dateTime'
  | 'greeting'
  | 'howAreYou'
  | 'thanks'
  | 'goodbye'
  | 'emailTemplate'
  | 'about'
  | 'aiCourse'
  | 'prompts'
  | 'telegram'
  | 'retainingWall'
  | 'reboundHammer'
  | 'blockwork'
  | 'concreteMix'
  | 'curingSlump'
  | 'foundations'
  | 'rebarSteel'
  | 'slabBeamColumn'
  | 'soilGeotech'
  | 'surveying'
  | 'software'
  | 'codes'
  | 'electrical'
  | 'studyCareer'
  | 'uod'
  | 'fallback';

export interface LocalReply {
  text: string;
  lang: Lang;
  topic: TopicId;
}

type StaticTopicId = Exclude<
  TopicId,
  'math' | 'unitConvert' | 'rebarWeight' | 'concreteVolume' | 'dateTime'
>;

const TOPIC_PATTERNS: Array<{ id: StaticTopicId; regex: RegExp }> = [
  {
    id: 'aiCourse',
    regex:
      /کۆرس|دورە|دورة|ai\s*course|prompt\s*course|دەست\s*پێبکەم|ابدأ|دەستپێکرنا|ژیریی دەستکرد|الذكاء الاصطناعي|\bcourse\b/i,
  },
  {
    id: 'prompts',
    regex: /پرۆمت|برومت|prompt|تێک پرۆمت|tech prompt|chatgpt|gemini|claude/i,
  },
  {
    id: 'telegram',
    regex: /تێلێگرام|تيليجرام|telegram|تێلگرام|instagram|ئینستاگرام|انستغرام|@eng\.zana_|contact|پەیوەندی|تواصل|لینک|رابط|\blink\b/i,
  },
  {
    id: 'retainingWall',
    regex: /retaining|پاڵپشت|استنادي|جدار استنادي|overturning|sliding|weep hole|cantilever|دیواری پاڵپشت/i,
  },
  {
    id: 'reboundHammer',
    regex: /rebound|hammer|ڕیباوند|هامەر|شمدت|مطرقة الارتداد|تێستی کۆنکریت|فحص الخرسانة|\bndt\b|schmidt/i,
  },
  {
    id: 'blockwork',
    regex: /blockwork|masonry|بلوک|بلوك|مباني|mortar|plumb|مونة/i,
  },
  {
    id: 'concreteMix',
    regex: /concrete\s*mix|mix\s*ratio|1:2:4|1:1\.5:3|\bm20\b|\bm25\b|\bm30\b|\bc25\b|\bc30\b|w\/c|water.?cement|تێکەڵەی کۆنکریت|خلطة خرسان|نسبة خلط/i,
  },
  {
    id: 'curingSlump',
    regex: /\bcuring\b|slump|ئاودان|معالجة الخرسانة|هبوط|28\s*day|28\s*ڕۆژ|28\s*يوم/i,
  },
  {
    id: 'foundations',
    regex: /foundation|footing|بناغە|أساس|اساس|قواعد|raft|mat\s*foundation|pile\s*foundation|strip\s*footing|isolated/i,
  },
  {
    id: 'rebarSteel',
    regex: /rebar|stirrup|lap\s*splice|concrete\s*cover|ئاسن|تسليح|حديد|کەڤەر|غطاء خرسان|fy420|fy500|b60/i,
  },
  {
    id: 'slabBeamColumn',
    regex: /\bslab\b|\bbeam\b|\bcolumn\b|سەقف|سقف|بلاطة|ستوون|عمود|کمر|جسر|one.?way|two.?way|bending\s*moment|shear\s*force|مۆمێنت|عزم/i,
  },
  {
    id: 'soilGeotech',
    regex: /soil|geotech|compaction|proctor|bearing\s*capacity|settlement|خاک|تربة|دەکک|دمك|هەبوون|atterberg|spt\b/i,
  },
  {
    id: 'surveying',
    regex: /survey|total\s*station|auto\s*level|benchmark|theodolite|ڕووپێو|مساحة|توتال ستیشن|ليفل|elevation|cut\s*&?\s*fill/i,
  },
  {
    id: 'software',
    regex: /autocad|etabs|sap2000|\bsafe\b|revit|civil\s*3d|primavera|robot|matlab|بەرنامە|برامج|سوفتویر|excel/i,
  },
  {
    id: 'codes',
    regex: /\baci\b|asce|eurocode|\bastm\b|iraqi\s*code|bs\s*8110|building\s*code|engineering\s*code|structural\s*code|کۆدی ئەندازیاری|کۆدی بینا|كود هندسي|كود البناء|مواصفات هندسية/i,
  },
  {
    id: 'electrical',
    regex: /electrical|کارەبا|كهرباء|voltage|current|\bohm\b|\bmep\b|ئۆم|circuit|breaker|transformer|earthing|grounding|3\s*phase|phase/i,
  },
  {
    id: 'studyCareer',
    regex: /\bstudy\b|\bexam\b|\binterview\b|\bcv\b|\bresume\b|\bjob\b|\bcareer\b|خوێندن|تاقیکردنەوە|امتحان|وظيفة|سی\s*ڤی|مقابلة|کارکردن وەک ئەندازیار/i,
  },
  {
    id: 'uod',
    regex: /\buod\b|university\s+of\s+duhok|زانکۆی\s*دهۆک|زانکۆی\s*دھۆک|جامعة\s*دهوك/i,
  },
  {
    id: 'about',
    regex: /ئەندازیار\s*زانا|المهندس\s*زانا|\bzana\b|who are you|من أنت|تۆ کێیت|دەربارەی\s*(تۆ|خۆت|ئەندازیار|زانا)|about\s*(you|zana|eng\.?\s*zana)|عن\s*(نفسك|زانا|المهندس)/i,
  },
  {
    id: 'emailTemplate',
    regex: /\bemail\b|ئیمەیڵ|ئیمەیل|إيميل|رسالة رسمية|نموونەی ئیمەیڵ|write an email/i,
  },
  {
    id: 'howAreYou',
    regex: /چۆنیت|چۆنی|چاوانی|چەوایە|باشی|كيف حالك|شلونك|how are you|what'?s up/i,
  },
  {
    id: 'thanks',
    regex: /سوپاس|سپاس|دەست خۆش|زۆر سوپاس|شكرا|شكراً|يعطيك العافية|thank|thx|appreciate/i,
  },
  {
    id: 'goodbye',
    regex: /خوات لەگەڵ|ماڵئاوا|مع السلامة|وداعا|bye|goodbye|see you/i,
  },
  {
    id: 'greeting',
    regex: /^(سڵاو|سلاو|سلام|مرحبا|أهلا|اهلا|hello|hi|hey|salam|slaw)(?:$|[\s!,.،؟?])/i,
  },
];

/**
 * Safe recursive-descent arithmetic evaluator (no eval / new Function).
 * Supports +, -, *, /, ^, and parentheses.
 */
export function evaluateSafeMath(input: string): string | null {
  const cleaned = input
    .trim()
    .replace(/×/g, '*')
    .replace(/÷/g, '/')
    .replace(/−/g, '-')
    .replace(/[=?؟]/g, '')
    .trim();

  if (!/^[0-9+\-*/^().\s]+$/.test(cleaned)) return null;
  if (!/[+\-*/^]/.test(cleaned) || !/[0-9]/.test(cleaned)) return null;

  const expr = cleaned.replace(/\s+/g, '');
  let pos = 0;

  const parseExpression = (): number => {
    let val = parseTerm();
    while (pos < expr.length && (expr[pos] === '+' || expr[pos] === '-')) {
      const op = expr[pos++];
      const right = parseTerm();
      val = op === '+' ? val + right : val - right;
    }
    return val;
  };

  const parseTerm = (): number => {
    let val = parsePower();
    while (pos < expr.length && (expr[pos] === '*' || expr[pos] === '/')) {
      const op = expr[pos++];
      const right = parsePower();
      if (op === '/') {
        if (right === 0) return NaN;
        val /= right;
      } else {
        val *= right;
      }
    }
    return val;
  };

  const parsePower = (): number => {
    let base = parseUnary();
    if (pos < expr.length && expr[pos] === '^') {
      pos++;
      const exp = parsePower();
      base = Math.pow(base, exp);
    }
    return base;
  };

  const parseUnary = (): number => {
    if (expr[pos] === '+') {
      pos++;
      return parseUnary();
    }
    if (expr[pos] === '-') {
      pos++;
      return -parseUnary();
    }
    return parsePrimary();
  };

  const parsePrimary = (): number => {
    if (expr[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (expr[pos] !== ')') return NaN;
      pos++;
      return val;
    }
    const start = pos;
    while (pos < expr.length && /[0-9.]/.test(expr[pos])) {
      pos++;
    }
    if (start === pos) return NaN;
    return Number(expr.slice(start, pos));
  };

  const result = parseExpression();
  if (pos !== expr.length || !Number.isFinite(result)) {
    return null;
  }

  return Number.isInteger(result) ? String(result) : result.toFixed(4).replace(/\.?0+$/, '');
}

/**
 * Checks for common civil/structural unit conversions.
 */
function tryUnitConversion(input: string, lang: Lang): string | null {
  const match = input
    .trim()
    .toLowerCase()
    .match(
      /([0-9]+(?:\.[0-9]+)?)\s*(m2|m3|sqft|ft3|km|mi|bar|kpa|m|cm|mm|ft|in|mpa|psi|kn|kg|lb|t|c|f)\s+(?:to|بۆ|إلى|الى|in)\s+(m2|m3|sqft|ft3|km|mi|bar|kpa|m|cm|mm|ft|in|mpa|psi|kn|kg|lb|t|c|f)/i
    );
  if (!match) return null;

  const value = Number(match[1]);
  const from = match[2].toLowerCase();
  const to = match[3].toLowerCase();
  if (!Number.isFinite(value)) return null;

  const key = `${from}->${to}`;
  const factors: Record<string, number> = {
    'm->ft': 3.28084,
    'ft->m': 0.3048,
    'm->cm': 100,
    'cm->m': 0.01,
    'm->mm': 1000,
    'mm->m': 0.001,
    'cm->mm': 10,
    'mm->cm': 0.1,
    'ft->in': 12,
    'in->ft': 1 / 12,
    'in->mm': 25.4,
    'mm->in': 1 / 25.4,
    'km->mi': 0.621371,
    'mi->km': 1.60934,
    'm2->sqft': 10.7639,
    'sqft->m2': 0.092903,
    'm3->ft3': 35.3147,
    'ft3->m3': 0.0283168,
    'mpa->psi': 145.0377,
    'psi->mpa': 1 / 145.0377,
    'mpa->kpa': 1000,
    'kpa->mpa': 0.001,
    'bar->kpa': 100,
    'kpa->bar': 0.01,
    'bar->psi': 14.5038,
    'psi->bar': 1 / 14.5038,
    'kn->kg': 101.9716,
    'kg->kn': 0.00980665,
    'kg->lb': 2.20462,
    'lb->kg': 0.453592,
    't->kg': 1000,
    'kg->t': 0.001,
  };

  let converted: number | null = null;
  if (key in factors) {
    converted = value * factors[key];
  } else if (key === 'c->f') {
    converted = (value * 9) / 5 + 32;
  } else if (key === 'f->c') {
    converted = ((value - 32) * 5) / 9;
  }

  if (converted === null) return null;
  const formatted = converted.toFixed(3).replace(/\.?0+$/, '');

  if (lang === 'ku') return `ئەنجام: ${value} ${from.toUpperCase()} = ${formatted} ${to.toUpperCase()}`;
  if (lang === 'ar') return `النتيجة: ${value} ${from.toUpperCase()} = ${formatted} ${to.toUpperCase()}`;
  return `Result: ${value} ${from.toUpperCase()} = ${formatted} ${to.toUpperCase()}`;
}

/**
 * Calculates theoretical steel rebar weight per meter using d² / 162.
 */
function tryRebarWeight(input: string, lang: Lang): string | null {
  const lower = input.toLowerCase();
  if (!/(rebar|bar|steel|ئاسن|تسليح|حديد|weight|کێش|وزن|ø|phi)/i.test(lower)) return null;
  const match = lower.match(/\b(6|8|10|12|14|16|18|20|22|25|28|32)\s*mm\b/);
  if (!match) return null;

  const d = Number(match[1]);
  const weightPerMeter = (d * d) / 162;
  const weight12m = weightPerMeter * 12;

  if (lang === 'ku') {
    return `کێشی شیشی ئاسن (${d}mm) بە یاسای d²/162:\n• یەک مەتر: ${weightPerMeter.toFixed(3)} kg/m\n• شیشێکی 12 مەتری: ${weight12m.toFixed(2)} kg`;
  }
  if (lang === 'ar') {
    return `وزن حديد التسليح قطر (${d}mm) حسب المعادلة d²/162:\n• لكل متر طولي: ${weightPerMeter.toFixed(3)} kg/m\n• للسيخ الكامل (12م): ${weight12m.toFixed(2)} kg`;
  }
  return `Rebar weight for Ø${d}mm using d²/162:\n• Per meter: ${weightPerMeter.toFixed(3)} kg/m\n• Full 12m bar: ${weight12m.toFixed(2)} kg`;
}

/**
 * Estimates concrete wet/dry volume and 1:2:4 mix quantities (e.g., "concrete 4x5x0.2").
 */
function tryConcreteVolume(input: string, lang: Lang): string | null {
  const lower = input.toLowerCase();
  if (!/(concrete|volume|کۆنکریت|خرسان|بۆی|قەبارە|حجم)/i.test(lower)) return null;
  const match = lower.match(/([0-9]+(?:\.[0-9]+)?)\s*[x×*]\s*([0-9]+(?:\.[0-9]+)?)\s*[x×*]\s*([0-9]+(?:\.[0-9]+)?)/);
  if (!match) return null;

  const l = Number(match[1]);
  const w = Number(match[2]);
  const h = Number(match[3]);
  if (!Number.isFinite(l) || !Number.isFinite(w) || !Number.isFinite(h) || l <= 0 || w <= 0 || h <= 0) {
    return null;
  }

  const wetVol = l * w * h;
  const dryVol = wetVol * 1.54;
  // Nominal 1:2:4 (sum = 7 parts); 1 bag cement (50kg) ≈ 0.035 m³
  const cementVol = dryVol * (1 / 7);
  const cementBags = Math.ceil(cementVol / 0.035);
  const sandVol = dryVol * (2 / 7);
  const aggVol = dryVol * (4 / 7);

  if (lang === 'ku') {
    return `خەمڵاندنی قەبارەی کۆنکریت (${l}×${w}×${h} m) بە ڕێژەی 1:2:4:\n• قەبارەی تەڕ: ${wetVol.toFixed(2)} m³\n• قەبارەی وشک (×1.54): ${dryVol.toFixed(2)} m³\n• چیمەنتۆ: ~${cementBags} کیسە (50kg)\n• لم: ${sandVol.toFixed(2)} m³ | چەو: ${aggVol.toFixed(2)} m³`;
  }
  if (lang === 'ar') {
    return `تقدير كميات الخرسانة (${l}×${w}×${h} م) بنسبة 1:2:4:\n• الحجم الرطب: ${wetVol.toFixed(2)} m³\n• الحجم الجاف (×1.54): ${dryVol.toFixed(2)} m³\n• الأسمنت: ~${cementBags} كيس (50 كجم)\n• الرمل: ${sandVol.toFixed(2)} m³ | الحصى: ${aggVol.toFixed(2)} m³`;
  }
  return `Concrete estimate (${l}×${w}×${h} m, 1:2:4 mix):\n• Wet volume: ${wetVol.toFixed(2)} m³\n• Dry volume (×1.54): ${dryVol.toFixed(2)} m³\n• Cement: ~${cementBags} bags (50kg)\n• Sand: ${sandVol.toFixed(2)} m³ | Aggregate: ${aggVol.toFixed(2)} m³`;
}

/**
 * Answers current date or time questions locally.
 */
function tryDateTime(input: string, lang: Lang): string | null {
  if (!/(what time|current time|today'?s date|what day|بەروار|کاتی ئێستا|ئەمڕۆ چ|كم الساعة|تاريخ اليوم|اليوم أي)/i.test(input)) {
    return null;
  }
  const now = new Date();
  const locale = lang === 'ar' ? 'ar-IQ' : lang === 'ku' ? 'ckb-IQ' : 'en-GB';
  const dateStr = now.toLocaleDateString(locale, { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });
  const timeStr = now.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' });
  if (lang === 'ku') return `بەروار و کاتی ئێستا:\n• ${dateStr}\n• کات: ${timeStr}`;
  if (lang === 'ar') return `التاريخ والوقت الحالي:\n• ${dateStr}\n• الساعة: ${timeStr}`;
  return `Current date & time:\n• ${dateStr}\n• Time: ${timeStr}`;
}

function detectTopic(message: string): StaticTopicId {
  const cleaned = message.trim();
  for (const entry of TOPIC_PATTERNS) {
    if (entry.regex.test(cleaned)) {
      return entry.id;
    }
  }
  return 'fallback';
}

const RESPONSES: Record<StaticTopicId, Record<Lang, string>> = {
  greeting: {
    ku: 'سڵاو و ڕێز! من چات بوتی کوردیی ئەندازیار زانام (@eng.zana_).\nهەر پرسیارێکت هەیە دەربارەی ئەندازیاریی شارستانی، پێکهاتەیی، کارەبا، حیسابات، گۆڕینی یەکە، کۆرسی AI یان زانیاریی گشتی دەتوانیت لێم بپرسیت!',
    ar: 'أهلاً وسهلاً! أنا المساعد الذكي للمهندس زانا (@eng.zana_).\nيمكنك سؤالي عن الهندسة المدنية والإنشائية، الكهرباء، الحسابات وتحويل الوحدات، دورة الذكاء الاصطناعي أو أي موضوع عام!',
    en: 'Hello! I am the assistant for Eng. Zana (@eng.zana_).\nAsk me anything about civil & structural engineering, electrical basics, quick calculations, unit conversions, the AI course, or general knowledge!',
  },
  howAreYou: {
    ku: 'زۆر باشم سوپاس، ئامادەم بۆ وەڵامدانەوەی پرسیارە ئەندازیاری و گشتییەکانت! چیت پێویستە؟',
    ar: 'بخير والحمد لله، وجاهز لمساعدتك في أي سؤال هندسي أو عام! بماذا أساعدك؟',
    en: "I'm doing great and ready to help! What engineering or general question can I answer for you?",
  },
  thanks: {
    ku: 'سەرچاوان! خۆشحاڵم ئەگەر سوودی هەبووبێت. بۆ فێرکاریی زیاتر دەتوانیت سەردانی تێلێگرام بکەیت: ' + TELEGRAM_URL,
    ar: 'على الرحب والسعة! يسعدني أن أساعدك. لمزيد من الشروحات تابع قناة تيليجرام: ' + TELEGRAM_URL,
    en: "You're very welcome! For more tutorials and prompts, check Telegram: " + TELEGRAM_URL,
  },
  goodbye: {
    ku: 'خوات لەگەڵ! هیوای سەرکەوتنت بۆ دەخوازم لە خوێندن و کاردا.',
    ar: 'مع السلامة! أتمنى لك كل التوفيق في دراستك وعملك.',
    en: 'Goodbye! Wishing you great success in your studies and engineering projects.',
  },
  emailTemplate: {
    ku: 'نموونەی ئیمەیڵی فەرمیی ئەندازیاری:\n\nبابەت: داواکاری بۆ [ڕاهێنان / کار / پشکنینی پرۆژە]\nسڵاو بەڕێز [ناو]،\nمن [ناوی تۆ] ـم، قوتابی/ئەندازیاری شارستانی لە [زانکۆ/کۆمپانیا]. خۆشحاڵ دەبم دەرفەتێکم هەبێت بۆ [ئامانج].\nلەگەڵ ڕێزدا،\n[ناوی تۆ] — [ژمارەی تەلەفۆن]',
    ar: 'نموذج بريد إلكتروني هندسي رسمي:\n\nالموضوع: طلب [تدريب / توظيف / مراجعة مشروع]\nتحية طيبة أستاذ [الاسم]،\nأنا [اسمك]، مهندس/طالب هندسة مدنية في [الجامعة/الشركة]. يسعدني التواصل بخصوص [الهدف].\nمع خالص التقدير،\n[اسمك] — [رقم الهاتف]',
    en: 'Quick formal engineering email template:\n\nSubject: Inquiry regarding [Internship / Position / Project Review]\nDear [Name],\nI am [Your Name], a Civil Engineering student/engineer at [University/Company]. I am writing to inquire about [purpose]. I have attached my CV for your review.\nBest regards,\n[Your Name] | [Phone]',
  },
  about: {
    ku: 'ئەندازیار زانا (@eng.zana_) ئەندازیاری پێکهاتەیی و قوتابیی ئەندازیاریی شارستانییە لە زانکۆی دهۆک (UoD).\n• 53+ پۆست و فێرکاری ئەندازیاری\n• 1,691+ شوێنکەوتوو لە ئینستاگرام\n• 2.2K+ بینەری مانگانە\nتێلێگرام: ' + TELEGRAM_URL,
    ar: 'المهندس زانا (@eng.zana_) مهندس إنشائي وطالب هندسة مدنية في جامعة دهوك (UoD).\n• أكثر من 53 منشوراً وشرحاً هندسياً\n• أكثر من 1,691 متابعاً\n• أكثر من 2.2K مشاهدة شهرية\nتيليجرام: ' + TELEGRAM_URL,
    en: 'Eng. Zana (@eng.zana_) is a Structural Engineer and Civil Engineering student at the University of Duhok (UoD).\n• 53+ educational posts & tips\n• 1,691+ followers\n• 2.2K+ monthly views\nTelegram: ' + TELEGRAM_URL,
  },
  aiCourse: {
    ku: 'بۆ دەستپێکردنی «کۆرسی AI بۆ ئەندازیاران» و «تێک پرۆمت»:\n1. بەشداربە لە تێلێگرام: ' + TELEGRAM_URL + '\n2. تەوەرەکان: پرۆمت ئێنجینێرینگ، ئۆتۆمیشنی ڕاپۆرت، و ڕێکخستنی خوێندنی زانکۆ.\n3. دەتوانیت نموونەی پرۆمتەکان ڕاستەوخۆ لە بەشی کۆرسی AI کۆپی بکەیت.',
    ar: 'لبدء «دورة الذكاء الاصطناعي للمهندسين»:\n1. انضم إلى تيليجرام: ' + TELEGRAM_URL + '\n2. المحاور: هندسة الأوامر، أتمتة التقارير الهندسية، وتنظيم الدراسة.\n3. يمكنك نسخ أوامر جاهزة مباشرة من قسم دورة AI في الصفحة.',
    en: 'To start the AI Course for Engineers:\n1. Join Telegram: ' + TELEGRAM_URL + '\n2. Tracks: Prompt Engineering, Engineering Automation, and Study Workflows.\n3. Ready-to-copy Tech Prompts are available right above in the AI Course section.',
  },
  prompts: {
    ku: 'فۆرموڵای زێڕینی پرۆمتی ئەندازیاری:\n• Role: ڕۆڵی AI دیاری بکە (بۆ نموونە: ئەندازیاری پێکهاتەیی).\n• Context: زانیاریی پرۆژە و کۆد (بۆ نموونە: ACI 318).\n• Constraints: یەکە و سنوورەکان (kN, m, MPa).\n• Format: خشتە، هەنگاو، یان چێکلیست.\n\nتێک پرۆمتی زیاتر: ' + TELEGRAM_URL,
    ar: 'هيكل الأمر الهندسي الفعّال (Tech Prompt):\n• Role: تحديد الدور الهندسي.\n• Context: ذكر المعطيات والكود المعتمد (مثل ACI 318).\n• Constraints: تحديد الوحدات والقيود.\n• Format: طلب جدول أو خطوات أو قائمة فحص.\n\nالمزيد في تيليجرام: ' + TELEGRAM_URL,
    en: 'Strong engineering prompt formula:\n• Role: Assign expertise (e.g., Structural Engineer).\n• Context: Geometry, materials, and code (e.g., ACI 318).\n• Constraints: Units & limits (kN, m, MPa).\n• Format: Step-by-step derivation, table, or checklist.\n\nMore prompts: ' + TELEGRAM_URL,
  },
  telegram: {
    ku: 'لینکە فەرمییەکانی ئەندازیار زانا:\n• تێلێگرام: ' + TELEGRAM_URL + '\n• ئینستاگرام: ' + INSTAGRAM_URL + ' (@eng.zana_)',
    ar: 'الروابط الرسمية:\n• تيليجرام: ' + TELEGRAM_URL + '\n• إنستغرام: ' + INSTAGRAM_URL + ' (@eng.zana_)',
    en: 'Official links:\n• Telegram: ' + TELEGRAM_URL + '\n• Instagram: ' + INSTAGRAM_URL + ' (@eng.zana_)',
  },
  retainingWall: {
    ku: 'خاڵە سەرەکییەکانی دیواری پاڵپشت (Retaining Wall):\n1. Overturning: بە گشتی FS ≥ 2.0.\n2. Sliding: بە گشتی FS ≥ 1.5.\n3. Bearing Capacity: فشاری خاک ≤ فشاری ڕێگەپێدراو.\n4. Weep Holes: بۆ دەرچوونی ئاوی ژێر خاک و کەمکردنەوەی فشار.\n5. ئاسنی سەرەکی لە ڕووی کشاندا (Tension Face) دادەنرێت.',
    ar: 'أساسيات الجدار الاستنادي (Retaining Wall):\n1. الانقلاب (Overturning): معامل أمان FS ≥ 2.0 عادةً.\n2. الانزلاق (Sliding): معامل أمان FS ≥ 1.5 عادةً.\n3. قدرة تحمل التربة: عدم تجاوز الإجهاد المسموح.\n4. فتحات التصريف (Weep Holes) لتقليل ضغط الماء.\n5. وضع التسليح الرئيسي في جهة الشد.',
    en: 'Cantilever Retaining Wall stability checks:\n1. Overturning: typically FS ≥ 2.0.\n2. Sliding: typically FS ≥ 1.5.\n3. Bearing capacity: keep max soil pressure within allowable limit.\n4. Weep Holes: essential to relieve hydrostatic pressure.\n5. Place primary vertical rebar on the tension (backfill) face.',
  },
  reboundHammer: {
    ku: 'تێستی کۆنکریت بە ڕیباوند هامەر (Schmidt Rebound Hammer):\n• ڕووی کۆنکریت ساف و پاک بکەرەوە.\n• ئامێرەکە بە تەواوی 90° (ستوونی) بگرە.\n• 10 خوێندنەوە وەربگرە و بەها شازەکان لاببە.\n• تێستێکی خێرای نا-وێرانکەرە (NDT)؛ بۆ دڵنیایی لەگەڵ Core Test بەکاردێت.',
    ar: 'فحص الخرسانة بمطرقة الارتداد:\n• تنعيم وتنظيف سطح الخرسانة.\n• توجيه المطرقة بزاوية عمودية 90°.\n• أخذ 10 قراءات واستبعاد القيم الشاذة.\n• فحص غير إتلافي (NDT) ويُدعم باختبار الكور عند الحاجة.',
    en: 'Schmidt Rebound Hammer testing:\n• Grind and clean the test zone smooth.\n• Hold strictly perpendicular (90°) to concrete.\n• Take 10 readings and discard outliers.\n• Fast NDT estimate—pair with Core Tests for critical verification.',
  },
  blockwork: {
    ku: 'ڕێنماییەکانی کاری بلوک (Blockwork — 15.9K بینەر):\n• پێش دانان بلوک تەڕ بکە.\n• لە هەموو ڕیزێکدا هێڵی کشراو و ترازوو (Spirit Level) بپشکنە.\n• پەیوەستیی ڕیزەکان (Bond) و بۆشایی یەکسان بپارێزە.\n• دوای کارکردن ئاودان (Curing) بکە.',
    ar: 'نصائح أعمال البلوك (15.9K مشاهدة):\n• ترطيب البلوك قبل البناء.\n• ضبط الميزان وخيط الشاقول في كل صف.\n• الحفاظ على الترابط السليم (Bonding) وسمك الفواصل.\n• المعالجة بالماء بعد البناء لتجنب التشققات.',
    en: 'Blockwork / Masonry site tips (15.9K views):\n• Pre-wet blocks before laying.\n• Verify plumb and level on every course.\n• Maintain uniform mortar joints & staggered bonding.\n• Cure properly to reduce shrinkage cracks.',
  },
  concreteMix: {
    ku: 'ڕێژەکانی تێکەڵەی کۆنکریت (بە نزیکەیی):\n• M15 (1:2:4) — چیمەنتۆ:لم:چەو (بۆ کاری سادە و blinding).\n• M20 (1:1.5:3) — بۆ کاری ستراکچەری سووک.\n• M25 (1:1:2) — بەکارهێنانی گشتی لە بینادا.\n• ڕێژەی ئاو بۆ چیمەنتۆ (w/c): بە گشتی 0.45 بۆ 0.55؛ ئاوی زیاد بەرگری کۆنکریت دادەبەزێنێت!',
    ar: 'نسب خلط الخرسانة الشائعة (تقريبياً):\n• M15 (1:2:4) — للخرسانة العادية وطبقة النظافة.\n• M20 (1:1.5:3) — للعناصر الإنشائية البسيطة.\n• M25 (1:1:2) — للاستخدام الإنشائي الشائع.\n• نسبة الماء للأسمنت (w/c): غالباً 0.45–0.55؛ زيادة الماء تضعف المقاومة.',
    en: 'Nominal concrete mix ratios (cement : sand : aggregate):\n• M15 (1:2:4) — plain concrete / blinding.\n• M20 (1:1.5:3) — light structural elements.\n• M25 (1:1:2) — common RCC (higher grades use mix design).\n• Keep w/c ratio controlled (~0.45–0.55); excess water sharply reduces strength.',
  },
  curingSlump: {
    ku: 'ئاودان (Curing) و تێستی Slump:\n• Slump Test: بۆ پێوانەی ئاسانیی کارکردنی کۆنکریت (Workability) پێش تێکردن.\n• Curing: لانیکەم 7 ڕۆژ بۆ چیمەنتۆی ئاسایی (14 ڕۆژ باشترە لە کەشوهەوای گەرمدا).\n• تێکڕای گەیشتن بە بەرگری: 7 ڕۆژ ≈ 65%–70%، 28 ڕۆژ = 100%ی بەرگریی دیزاین.',
    ar: 'المعالجة (Curing) واختبار الهبوط (Slump):\n• Slump Test: لقياس قابلية تشغيل الخرسانة الطازجة قبل الصب.\n• المعالجة بالماء: 7 أيام على الأقل (و14 يوماً أفضل في الأجواء الحارة).\n• تطور المقاومة: حوالي 65%–70% عند 7 أيام، و100% عند 28 يوماً.',
    en: 'Concrete Curing & Slump Test:\n• Slump Test measures fresh concrete workability before placing.\n• Cure continuously for at least 7 days (14 days recommended in hot climates).\n• Typical strength gain: ~65–70% at 7 days, full design strength at 28 days.',
  },
  foundations: {
    ku: 'جۆرە سەرەکییەکانی بناغە (Foundations):\n• Isolated Footing: بۆ یەک ستوون لە خاکی بەهێزدا.\n• Combined Footing: کاتێک دوو ستوون لەیەک نزیکن.\n• Strip Footing: بۆ ژێر دیوارە هەڵگرەکان.\n• Raft / Mat Foundation: بۆ بارێکی قورس یان خاکی تا ڕادەیەک لاواز.\n• Pile Foundation: کاتێک چینی خاکی ڕوو لاوازە و بارەکە دەنێردرێتە قووڵایی.',
    ar: 'أهم أنواع الأساسات:\n• قواعد منفردة (Isolated): لعمود واحد على تربة جيدة.\n• قواعد مشتركة (Combined): عند تقارب عمودين.\n• أساسات شريطية (Strip): تحت الجدران الحاملة.\n• لبشة (Raft/Mat): للأحمال الكبيرة أو التربة الضعيفة نسبياً.\n• خوازيق (Piles): لنقل الأحمال إلى طبقات عميقة قوية.',
    en: 'Common foundation types:\n• Isolated Footing: single column on firm soil.\n• Combined Footing: two closely spaced columns or property-line edge.\n• Strip Footing: continuous under load-bearing walls.\n• Raft / Mat: heavy loads or lower bearing capacity.\n• Pile Foundation: transfers loads deep to competent strata.',
  },
  rebarSteel: {
    ku: 'زانیاریی خێرا لەسەر ئاسنی کۆنکریت (Rebar):\n• یاسای کێش: d² / 162 = kg/m (بۆ نموونە: «weight 16mm» بنووسە با بۆت حساب بکەم!).\n• Concrete Cover (ACI 318 بە نزیکەیی): بناغە لەگەڵ خاک = 75mm، ستوون و کمر = 40mm، سەقف = 20mm.\n• Lap Splice: زۆرجار 40d تا 60d بەپێی شوێن و گڕەیدی کۆنکریت و ئاسن.',
    ar: 'معلومات سريعة عن حديد التسليح:\n• الوزن النظري: d² / 162 = kg/m (اكتب مثلاً: «weight 16mm» لأحسبه لك!).\n• الغطاء الخرساني (ACI 318 تقريباً): الأساسات الملامسة للتربة 75mm، الأعمدة والكمرات 40mm، البلاطات 20mm.\n• طول التراكب (Lap Splice): عادةً 40d إلى 60d حسب الكود والخرسانة.',
    en: 'Quick rebar reference:\n• Weight formula: d² / 162 = kg/m (try typing "weight 16mm" for instant calculation!).\n• Typical ACI 318 cover: earth-cast footing 75mm, beams/columns 40mm, interior slabs 20mm.\n• Lap splice length is typically ~40d–60d depending on code, tension/compression, and concrete strength.',
  },
  slabBeamColumn: {
    ku: 'جیاوازیی توخمە سەرەکییەکان:\n• Slab (سەقف): ئەگەر Ly/Lx ≥ 2 ئەوا One-Way Slab، ئەگەر Ly/Lx < 2 ئەوا Two-Way Slab.\n• Beam (کمر): باری سەقف هەڵدەگرێت؛ دژە خواربوون (Flexure) و بڕین (Shear/Stirrups) دیزاین دەکرێت.\n• Column (ستوون): باری پەستان (Axial + Moment) دەگوازێتەوە بۆ بناغە.',
    ar: 'مقارنة العناصر الإنشائية الرئيسية:\n• البلاطة (Slab): إذا Ly/Lx ≥ 2 تكون باتجاه واحد، وأقل من 2 باتجاهين.\n• الكمرة (Beam): تقاوم الانحناء (Flexure) والقص (Shear) وتنقل الأحمال للأعمدة.\n• العمود (Column): ينقل الأحمال المحورية والعزوم إلى الأساسات.',
    en: 'Core structural elements:\n• Slab: Ly/Lx ≥ 2 behaves as One-Way; Ly/Lx < 2 behaves as Two-Way.\n• Beam: designed primarily for bending moment (flexure) and shear (stirrups).\n• Column: carries axial compression plus bending moments down to the footing.',
  },
  soilGeotech: {
    ku: 'چەمکە سەرەکییەکانی ئەندازیاریی خاک:\n• Bearing Capacity: توانای خاک بۆ هەڵگرتنی بار بێ داڕمان یان دابەزینی زیاد.\n• Compaction / Proctor Test: بۆ دۆزینەوەی باشترین شێ (OMC) و زۆرترین چڕی (MDD).\n• Settlement: دابەزینی ژێرخان کە دەبێت لە سنووری دیزایندا بێت.',
    ar: 'مفاهيم أساسية في ميكانيكا التربة:\n• Bearing Capacity: قدرة التربة على تحمل الأحمال بأمان.\n• Proctor Test: تحديد نسبة الرطوبة المثلى (OMC) والكثافة الجافة القصوى (MDD).\n• Settlement: الهبوط تحت الأساسات ويجب إبقاؤه ضمن الحدود المسموحة.',
    en: 'Soil & Geotechnical essentials:\n• Bearing Capacity: safe load soil can carry without shear failure.\n• Proctor Compaction Test: finds Optimum Moisture Content (OMC) and Max Dry Density (MDD).\n• Settlement: keep both total and differential settlement within allowable code limits.',
  },
  surveying: {
    ku: 'ئامێرە سەرەکییەکانی ڕووپێو (Surveying):\n• Auto Level: بۆ پێوانەی بەرزی و نزمی (Elevation) و کارکردن لەسەر سایت.\n• Total Station: بۆ گۆشە، دووری، و کۆردینات (X, Y, Z).\n• Benchmark (BM): خاڵێکی جێگیری بەرزیی ناسراو کە هەموو پێوانەکان لەسەری دەکێشرێن.',
    ar: 'أساسيات المساحة الهندسية:\n• Auto Level: لقياس المناسيب (Elevations) وأعمال الموقع.\n• Total Station: لقياس الزوايا والمسافات والإحداثيات (X, Y, Z).\n• Benchmark (BM): نقطة مرجعية ثابتة ومعروفة المنسوب.',
    en: 'Surveying essentials:\n• Auto Level: establishes elevations and cut/fill depths on site.\n• Total Station: measures horizontal/vertical angles, slope distances, and 3D coordinates.\n• Benchmark (BM): fixed known elevation reference controlling the site.',
  },
  software: {
    ku: 'گرنگترین بەرنامەکان بۆ ئەندازیاری شارستانی:\n• AutoCAD: وێنەکێشانی تەلارسازی و پێکهاتەیی 2D.\n• ETABS / SAP2000: شیکاری و دیزاینی پێکهاتەیی بینا.\n• SAFE: دیزاینی بناغە و سەقف.\n• Revit: کاری BIM و هەماهەنگی.\n• Civil 3D: ڕێگاوبان و ڕووپێو.\n• Excel: حیسابات و خشتەی BOQ.',
    ar: 'أهم البرامج للمهندس المدني والإنشائي:\n• AutoCAD: الرسومات التنفيذية 2D.\n• ETABS / SAP2000: التحليل والتصميم الإنشائي.\n• SAFE: تصميم الأساسات والبلاطات.\n• Revit: نمذجة معلومات المباني (BIM).\n• Civil 3D: الطرق والمساحة.\n• Excel: الجداول وحساب الكميات (BOQ).',
    en: 'Essential civil & structural software:\n• AutoCAD: 2D drafting & detailing.\n• ETABS / SAP2000: structural analysis & building design.\n• SAFE: slabs & foundation design.\n• Revit: BIM modeling & coordination.\n• Civil 3D: roads, grading & surveying.\n• Excel: calculations & BOQ spreadsheets.',
  },
  codes: {
    ku: 'دیارترین کۆدە ئەندازیارییە جیهانییەکان:\n• ACI 318: دیزاینی کۆنکریتی چەکدار.\n• ASCE 7: بارەکان (Dead, Live, Wind, Seismic).\n• ASTM: ستانداردی تێستی کەرەستەکان.\n• Eurocode (EC2/EC3): کۆدە ئەوروپییەکانی کۆنکریت و پۆڵا.',
    ar: 'أشهر الكودات الهندسية المعتمدة:\n• ACI 318: تصميم الخرسانة المسلحة.\n• ASCE 7: حساب الأحمال (الميتة، الحية، الرياح، الزلازل).\n• ASTM: مواصفات فحص المواد.\n• Eurocode: الكود الأوروبي للخرسانة والمنشآت المعدنية.',
    en: 'Widely used engineering codes:\n• ACI 318: reinforced concrete design.\n• ASCE 7: minimum design loads (dead, live, wind, seismic).\n• ASTM: material testing standards.\n• Eurocode (EC2/EC3): European concrete & steel design standards.',
  },
  electrical: {
    ku: 'بنەماکانی کارەبا بۆ ئەندازیارانی شارستانی:\n• یاسای ئۆم: V = I × R\n• توانا: P = V × I\n• هەماهەنگیی MEP: شوێنی بۆریی کارەبا و سویچ پێش تێکردنی کۆنکریت دابنێ تا کۆنکریت نەبڕدرێت.\n• جیاکردنەوەی Circuit Breaker و Earthing بۆ سەلامەتیی بینا.',
    ar: 'أساسيات الكهرباء للمهندس المدني:\n• قانون أوم: V = I × R\n• القدرة: P = V × I\n• تنسيق MEP: تثبيت مسارات المواسير قبل صب الخرسانة.\n• القواطع الكهربائية والتأريض (Earthing) ضرورية للسلامة.',
    en: 'Electrical basics for civil engineers:\n• Ohm’s Law: V = I × R\n• Power: P = V × I\n• Coordinate MEP conduits & sleeves before pouring concrete.\n• Proper circuit breakers & earthing are critical for building safety.',
  },
  studyCareer: {
    ku: 'ئامۆژگاریی خوێندن و سەرکەوتنی ئەندازیاری:\n• چەمکەکان بە پراکتیک ببەستەرەوە (سەردانی سایت و ڤیدیۆی جێبەجێکردن).\n• فێری Excel + AutoCAD + ETABS بە و لەگەڵ AI کاری ڕۆژانەت خێرا بکە.\n• پۆرتفۆلیۆ و CV ـەکەت بە کورت و ڕێکوپێک دروست بکە.',
    ar: 'نصائح للدراسة والعمل الهندسي:\n• اربط النظري بالواقع الميداني من خلال زيارات الموقع.\n• أتقن Excel وAutoCAD وETABS مع توظيف أدوات AI بذكاء.\n• ابنِ سيرة ذاتية مختصرة ومشروعات عملية واضحة.',
    en: 'Study & career tips for engineers:\n• Connect theory to real site practice whenever possible.\n• Build solid fundamentals in Excel, AutoCAD, and ETABS—paired with smart AI workflows.\n• Keep your CV concise and showcase practical projects & site logs.',
  },
  uod: {
    ku: 'زانکۆی دهۆک (University of Duhok — UoD) ئەو زانکۆیەیە کە ئەندازیار زانا تێیدا قوتابیی ئەندازیاریی شارستانییە و زانیاری و ڕێنماییەکانی سایت لەگەڵ قوتابیان بەش دەکات.',
    ar: 'جامعة دهوك (University of Duhok — UoD) هي الجامعة التي يدرس فيها المهندس زانا الهندسة المدنية ويشارك من خلالها الشروحات الهندسية.',
    en: 'University of Duhok (UoD) is where Eng. Zana studies Civil Engineering and shares practical structural & AI learning guides with students.',
  },
  fallback: {
    ku: 'پرسیارەکەت زۆر گرنگە! من لە ڕێنماییە ناوخۆییەکانمدا دەتوانم وەڵامی بابەتەکانی ئەندازیاریی شارستانی، پێکهاتەیی، کارەبا، حیسابات (وەک 25*4)، گۆڕینی یەکە (وەک 10 m to ft) و کێشی ئاسن (weight 16mm) بدەمەوە.\nبۆ وەڵامدانەوەی AI ـی زیندوو بۆ هەموو پرسیارێک، TOKEN_HARBOR_API_KEY لە Settings > Secrets زیاد بکە.',
    ar: 'سؤال رائع! حالياً أجيب محلياً عن الهندسة المدنية والإنشائية، الكهرباء، الحسابات (مثل 25*4)، تحويل الوحدات (مثل 10 m to ft) ووزن الحديد (weight 16mm).\nلتفعيل إجابات الذكاء الاصطناعي الحية لجميع الأسئلة، أضف TOKEN_HARBOR_API_KEY في Settings > Secrets.',
    en: 'Great question! Right now in local guide mode I cover civil/structural engineering, electrical basics, math (e.g., 25*4), unit conversions (e.g., 10 m to ft), and rebar weight (e.g., weight 16mm).\nTo unlock full live AI answers for every topic, add TOKEN_HARBOR_API_KEY in Settings > Secrets.',
  },
};

/**
 * Generates an accurate tri-lingual engineering / math / unit conversion reply locally.
 */
export function generateLocalReply(message: string, langMode: ChatLangMode = 'auto'): LocalReply {
  const lang = resolveReplyLanguage(langMode, message);

  const mathResult = evaluateSafeMath(message);
  if (mathResult !== null) {
    return {
      text:
        lang === 'ku'
          ? `ئەنجامی حیسابات: ${mathResult}`
          : lang === 'ar'
            ? `ناتج العملية: ${mathResult}`
            : `Result: ${mathResult}`,
      lang,
      topic: 'math',
    };
  }

  const unitResult = tryUnitConversion(message, lang);
  if (unitResult !== null) {
    return {
      text: unitResult,
      lang,
      topic: 'unitConvert',
    };
  }

  const rebarResult = tryRebarWeight(message, lang);
  if (rebarResult !== null) {
    return {
      text: rebarResult,
      lang,
      topic: 'rebarWeight',
    };
  }

  const concreteResult = tryConcreteVolume(message, lang);
  if (concreteResult !== null) {
    return {
      text: concreteResult,
      lang,
      topic: 'concreteVolume',
    };
  }

  const dateResult = tryDateTime(message, lang);
  if (dateResult !== null) {
    return {
      text: dateResult,
      lang,
      topic: 'dateTime',
    };
  }

  const topic = detectTopic(message);
  return {
    text: RESPONSES[topic][lang],
    lang,
    topic,
  };
}
