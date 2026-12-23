import type { Lang } from '../utils/i18nHelpers';
import type { ImageSlotKey } from '../lib/adminImages';

export type PromptCategory = 'all' | 'structural' | 'site' | 'software' | 'study';

export interface LibraryPromptItem {
  id: string;
  category: Exclude<PromptCategory, 'all'>;
  categoryLabel: string;
  title: string;
  preview: string;
  prompt: string;
}

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export interface ExtraTranslations {
  backToTop: string;
  copiedToast: string;
  copyMessage: string;
  voiceStart: string;
  voiceListening: string;
  voiceUnsupported: string;
  tools: {
    kicker: string;
    title: string;
    subtitle: string;
    tabBlockwork: string;
    tabConcrete: string;
    wallLength: string;
    wallHeight: string;
    deduction: string;
    wasteLabel: string;
    noWaste: string;
    wallAreaResult: string;
    blocksResult: string;
    blocksNote: string;
    concLength: string;
    concWidth: string;
    concDepth: string;
    wasteToggle: string;
    baseVolumeLabel: string;
    totalVolumeLabel: string;
    bagsEstimateLabel: string;
    bagsUnit: string;
    resetBtn: string;
  };
  promptLibrary: {
    kicker: string;
    title: string;
    subtitle: string;
    copyBtn: string;
    copiedBtn: string;
    filters: Record<PromptCategory, string>;
    items: LibraryPromptItem[];
  };
  faq: {
    kicker: string;
    title: string;
    subtitle: string;
    items: FaqItem[];
  };
  admin: {
    lockTooltip: string;
    bannerText: string;
    resetAllBtn: string;
    exitBtn: string;
    loginTitle: string;
    claimTitle: string;
    claimSubtitle: string;
    loginSubtitle: string;
    passwordPlaceholder: string;
    confirmPlaceholder: string;
    showPassword: string;
    hidePassword: string;
    unlockBtn: string;
    createBtn: string;
    wrongPassword: string;
    passwordMismatch: string;
    passwordTooShort: string;
    rateLimited: string;
    editOverlay: string;
    modalTitle: string;
    uploadLabel: string;
    uploadHint: string;
    orUrlLabel: string;
    urlPlaceholder: string;
    applyUrlBtn: string;
    resetSingleBtn: string;
    cancelBtn: string;
    saveBtn: string;
    updatedToast: string;
    resetToast: string;
    resetAllToast: string;
    invalidUrl: string;
    uploadError: string;
    slotNames: Record<ImageSlotKey, string>;
  };
}

export const extraTranslations: Record<Lang, ExtraTranslations> = {
  ku: {
    backToTop: 'گەڕانەوە بۆ سەرەوە',
    copiedToast: 'کۆپی کرا! ✓',
    copyMessage: 'کۆپیکردنی پەیام',
    voiceStart: 'دەستپێکردنی تۆمارکردنی دەنگ',
    voiceListening: 'گوێگرتن...',
    voiceUnsupported: 'تۆمارکردنی دەنگ لەم وێبگەڕەدا پشتگیری ناکرێت.',
    tools: {
      kicker: 'ئامرازە پراکتیکییەکان',
      title: 'ئامرازە خێراکانی ئەندازیاری',
      subtitle: 'خەمڵاندنی خێرای ژمارەی بلۆک و قەبارەی کۆنکریت ڕاستەوخۆ لەناو پڕۆژە یان لە کاتی دیزایندا.',
      tabBlockwork: 'حاسیبەی خەمڵاندنی بلوک',
      tabConcrete: 'حاسیبەی قەبارەی کۆنکریت',
      wallLength: 'درێژی دیوار (m)',
      wallHeight: 'بەرزی دیوار (m)',
      deduction: 'کەمکردنەوەی دەرگا و پەنجەرە (m²)',
      wasteLabel: 'ڕێژەی زیادە (Waste):',
      noWaste: 'بێ زیادە',
      wallAreaResult: 'ڕووبەری خاوێنی دیوار',
      blocksResult: 'ژمارەی بلۆکی خەمڵێنراو',
      blocksNote: 'لەسەر بنەمای نزیکەی ١٢.٥ بلۆک بۆ هەر مەتر دووجایەک (بلۆکی ٢٠×٤٠ سم).',
      concLength: 'درێژی (m)',
      concWidth: 'پانی (m)',
      concDepth: 'قووڵی / ئەستووری (m)',
      wasteToggle: 'زیادکردنی ١٠٪ بڕی پارێزەر (Waste)',
      baseVolumeLabel: 'قەبارەی بنەڕەتی',
      totalVolumeLabel: 'کۆی قەبارە',
      bagsEstimateLabel: 'خەمڵاندنی چیمەنتۆی تێکەڵەی 1:2:4',
      bagsUnit: 'کیسە (50kg)',
      resetBtn: 'سفرکردنەوە',
    },
    promptLibrary: {
      kicker: 'تێک پرۆمت',
      title: 'کتێبخانەی پرۆمتی AI بۆ ئەندازیاران',
      subtitle: 'پرۆمتە تاقیکراوەکان هەڵبژێرە، کۆپی بکە و ڕاستەوخۆ لە ChatGPT یان Gemini بەکاریان بهێنە.',
      copyBtn: 'کۆپیکردن',
      copiedBtn: 'کۆپی کرا ✓',
      filters: {
        all: 'هەموو',
        structural: 'ستراکچەر',
        site: 'کاری مەیدانی',
        software: 'AutoCAD / ETABS',
        study: 'خوێندن',
      },
      items: [
        {
          id: 'p-structural',
          category: 'structural',
          categoryLabel: 'ستراکچەر',
          title: 'پوختکەرەوەی ڕاپۆرتی ستراکچەر',
          preview: 'کورتکردنەوەی ڕاپۆرتی پشکنینی باڵەخانە و دیاریکردنی مەترسی و پێشنیاری چارەسەر.',
          prompt:
            'وەک ئەندازیارێکی ستراکچەری پسپۆڕ بە پێی کۆدی ACI 318 مامەڵە بکە. ئەم ڕاپۆرتەی خوارەوە کورت بکەرەوە بۆ: (١) گرنگترین کێشە و درزە دۆزراوەکان، (٢) ئاستی مەترسی هەر یەکێکیان (کەم/مامناوەند/بەرز)، (٣) هەنگاوی چارەسەری پراکتیکی لەسەر پڕۆژە. دەقی ڕاپۆرت: [دەقەکە لێرە دابنێ]',
        },
        {
          id: 'p-site',
          category: 'site',
          categoryLabel: 'کاری مەیدانی',
          title: 'لیستی پشکنینی سەر پڕۆژە (Checklist)',
          preview: 'ئامادەکردنی خشتەی پشکنین پێش کۆنکریتکردنی کۆلۆم، بیم یان سەقف.',
          prompt:
            'لیستێکی پشکنینی پیشەیی (Site Inspection Checklist) ئامادە بکە بۆ پشکنینی [کۆلۆم / سەقف / بناغە] پێش کۆنکریتکردن. با ئەم خاڵانە لەخۆ بگرێت: قالب و پاڵپشتەکان، کڤەری کۆنکریتی، جێگیرکردنی شیش، پێکەوەبەستنی بۆری کارەبا و ئاوڕۆ، و پشکنینی کۆتایی سەلامەتی.',
        },
        {
          id: 'p-software',
          category: 'software',
          categoryLabel: 'AutoCAD / ETABS',
          title: 'چارەسەرکردنی کێشەی AutoCAD و ETABS',
          preview: 'شیکردنەوەی پەیامی هەڵە (Warnings) و باشترکردنی مۆدێلی ستراکچەری.',
          prompt:
            'من کار بە [ETABS / AutoCAD / SAP2000] دەکەم و ئەم پەیامەی هەڵە/ئاگادارکردنەوەم بۆ دەرچووە: "[پەیامەکە لێرە دابنێ]". تکایە بە هەنگاو ڕوونبکەرەوە: (١) هۆکاری سەرەکی ئەم کێشەیە چییە؟ (٢) چۆن دەتوانم لە ناو بەرنامەکە چارەسەری بکەم؟ (٣) چۆن دڵنیا ببمەوە کە مۆدێلەکەم دروستە؟',
        },
        {
          id: 'p-study',
          category: 'study',
          categoryLabel: 'خوێندن',
          title: 'پلانی خوێندنی خێرا بۆ تاقیکردنەوە',
          preview: 'ڕێکخستنی بابەتە قورسەکانی ئەندازیاری مەدەنی لە خشتەیەکی ڕۆژانەی سادەدا.',
          prompt:
            'من خوێندکاری ئەندازیاری مەدەنیم و لە ماوەی [ژمارەی ڕۆژ] ڕۆژدا تاقیکردنەوەم لە بابەتی [ناوی بابەت] هەیە. ئەم ناونیشانانەی خوارەوەم بۆ دابەش بکە بەسەر خشتەیەکی ڕۆژانەدا کە تێیدا کاتی تێگەیشتنی چەمکەکان، شیکارکردنی نموونەی ژمێریاری، و پێداچوونەوەی کۆتایی تێدابێت.',
        },
      ],
    },
    faq: {
      kicker: 'پرسیارە باوەکان',
      title: 'وەڵامی پرسیارە گرنگەکان',
      subtitle: 'هەموو زانیارییە پێویستەکان دەربارەی کۆرس، ناوەڕۆک، کەناڵی تێلێگرام و ڕاوێژکاری.',
      items: [
        {
          id: 'faq-course',
          question: 'چۆن دەتوانم بەشداری کۆرسی AI بۆ ئەندازیاران بکەم؟',
          answer:
            'دەتوانیت ڕاستەوخۆ لە ڕێگەی کەناڵی تێلێگرام (t.me/AI_with_Zana) پەیوەندی بکەیت بۆ وەرگرتنی وردەکاری کاتی دەستپێکردن، بابەتەکان و چۆنیەتی ناوتۆمارکردن.',
        },
        {
          id: 'faq-topics',
          question: 'چ بابەتێک لە پەڕەی ئەندازیار زانا بڵاودەکرێتەوە؟',
          answer:
            'ناوەڕۆکەکان ئەندازیاری ستراکچەر، تێبینییەکانی سەر پڕۆژە، تێستی ڕیباوند هامەر، بلۆککاری، دیواری ڕاگری، بنەماکانی کارەبا و هەماهەنگی MEP، لەگەڵ فێرکارییەکانی AI دەگرنەوە.',
        },
        {
          id: 'faq-consult',
          question: 'چۆن داوای ئامۆژگاری یان ڕاوێژی ئەندازیاری بکەم؟',
          answer:
            'دەتوانیت پرسیارەکانت لە ڕێگەی نامەی تایبەت لە ئینستاگرام (@eng.zana_) یان کەناڵی تێلێگرام بنێریت؛ هەروەها دەتوانیت بۆ وەڵامی خێرا پرسیار لە چات بوتی کوردی بکەیت.',
        },
        {
          id: 'faq-free',
          question: 'ئایا بەشداربوون لە کەناڵی تێلێگرام بێ بەرامبەرە؟',
          answer:
            'بەڵێ، بەشداربوون لە کەناڵی تێلێگرام (t.me/AI_with_Zana) بە تەواوی بێ بەرامبەرە و فێرکاری، پرۆمتی ئامادە، و سەرچاوەی سوودبەخش بۆ هەموو ئەندازیاران بڵاودەکرێتەوە.',
        },
      ],
    },
    admin: {
      lockTooltip: 'بەڕێوەبردنی وێنەکان (ئەدمین)',
      bannerText: 'دۆخی دەستکاری وێنەکان چالاکە — کلیک لەسەر هەر وێنەیەک بکە بۆ گۆڕینی.',
      resetAllBtn: 'گەڕاندنەوەی هەمووی',
      exitBtn: 'چوونەدەرەوە',
      loginTitle: 'دەستگەیشتنی ئەدمین',
      claimTitle: 'دانانی وشەی نهێنی ئەدمین',
      claimSubtitle: 'بۆ یەکەمجار، وشەیەکی نهێنی بەهێز دابنێ بۆ پاراستنی گۆڕینی وێنەکان.',
      loginSubtitle: 'وشەی نهێنی ئەدمین بنووسە بۆ کردنەوەی دۆخی گۆڕینی وێنەکان.',
      passwordPlaceholder: 'وشەی نهێنی ئەدمین',
      confirmPlaceholder: 'دووبارەکردنەوەی وشەی نهێنی',
      showPassword: 'نیشاندانی وشەی نهێنی',
      hidePassword: 'شاردنەوەی وشەی نهێنی',
      unlockBtn: 'کردنەوە',
      createBtn: 'دروستکردن و کردنەوە',
      wrongPassword: 'وشەی نهێنی هەڵەیە.',
      passwordMismatch: 'هەردوو وشەی نهێنییەکە یەک ناگرنەوە.',
      passwordTooShort: 'وشەی نهێنی دەبێت لانی کەم ٨ پیت بێت.',
      rateLimited: 'هەوڵی زۆر درا. تکایە دواتر دووبارە هەوڵبدەرەوە.',
      editOverlay: 'گۆڕینی وێنە',
      modalTitle: 'نوێکردنەوەی وێنە',
      uploadLabel: 'هەڵبژاردنی وێنە لە ئامێرەکەت',
      uploadHint: 'PNG, JPG یان WEBP (بە شێوەی خۆکار کۆمپرێس دەکرێت)',
      orUrlLabel: 'یان لینکی وێنە دابنێ',
      urlPlaceholder: 'https://example.com/image.jpg',
      applyUrlBtn: 'جێبەجێکردن',
      resetSingleBtn: 'گەڕاندنەوەی وێنەی بنەڕەتی',
      cancelBtn: 'هەڵوەشاندنەوە',
      saveBtn: 'پاشەکەوتکردن',
      updatedToast: 'وێنەکە بە سەرکەوتوویی نوێ کرایەوە ✓',
      resetToast: 'وێنەکە گەڕێندرایەوە بۆ بنەڕەتی',
      resetAllToast: 'هەموو وێنەکان گەڕێندرانەوە بۆ بنەڕەتی',
      invalidUrl: 'تکایە لینکێکی دروستی http/https بنووسە.',
      uploadError: 'نەتوانرا وێنەکە بخوێنرێتەوە یان پاشەکەوت بکرێت.',
      slotNames: {
        portrait: 'وێنەی سەرەکی ئەندازیار زانا',
        blockwork: 'وێنەی ڤیدیۆی بلۆککاری',
        retainingWall: 'وێنەی ڤیدیۆی دیواری ڕاگری',
        reboundHammer: 'وێنەی ڤیدیۆی ڕیباوند هامەر',
        aiCourse: 'وێنەی ڤیدیۆی کۆرسی AI',
      },
    },
  },
  ar: {
    backToTop: 'العودة إلى الأعلى',
    copiedToast: 'تم النسخ! ✓',
    copyMessage: 'نسخ الرسالة',
    voiceStart: 'بدء الإدخال الصوتي',
    voiceListening: 'جارٍ الاستماع...',
    voiceUnsupported: 'الإدخال الصوتي غير مدعوم في هذا المتصفح.',
    tools: {
      kicker: 'أدوات عملية',
      title: 'أدوات هندسية سريعة',
      subtitle: 'حساب فوري لعدد البلوك وحجم الخرسانة مباشرة أثناء العمل الميداني أو الدراسة.',
      tabBlockwork: 'حاسبة تقدير البلوك',
      tabConcrete: 'حاسبة حجم الخرسانة',
      wallLength: 'طول الجدار (m)',
      wallHeight: 'ارتفاع الجدار (m)',
      deduction: 'خصم الأبواب والنوافذ (m²)',
      wasteLabel: 'نسبة الهدر (Waste):',
      noWaste: 'بدون هدر',
      wallAreaResult: 'صافي مساحة الجدار',
      blocksResult: 'العدد التقديري للبلوك',
      blocksNote: 'استناداً إلى نحو 12.5 بلوكة لكل متر مربع (مقاس 20×40 سم).',
      concLength: 'الطول (m)',
      concWidth: 'العرض (m)',
      concDepth: 'العمق / السماكة (m)',
      wasteToggle: 'إضافة هامش أمان 10٪ (Waste)',
      baseVolumeLabel: 'الحجم الأساسي',
      totalVolumeLabel: 'الحجم الكلي',
      bagsEstimateLabel: 'تقدير الإسمنت لخلطة 1:2:4',
      bagsUnit: 'كيس (50kg)',
      resetBtn: 'إعادة ضبط',
    },
    promptLibrary: {
      kicker: 'تيك برومبت',
      title: 'مكتبة برومبتات AI للمهندسين',
      subtitle: 'اختر برومبتاً عملياً وانسخه لاستخدامه مباشرة في ChatGPT أو Gemini.',
      copyBtn: 'نسخ',
      copiedBtn: 'تم النسخ ✓',
      filters: {
        all: 'الكل',
        structural: 'إنشائي',
        site: 'الموقع',
        software: 'AutoCAD / ETABS',
        study: 'الدراسة',
      },
      items: [
        {
          id: 'p-structural',
          category: 'structural',
          categoryLabel: 'إنشائي',
          title: 'ملخص التقارير الإنشائية',
          preview: 'تلخيص تقارير الفحص الإنشائي وتصنيف المخاطر واقتراح الحلول العملية.',
          prompt:
            'تصرّف كمهندس إنشائي خبير وفق كود ACI 318. لخّص التقرير التالي إلى: (1) أبرز العيوب والتشققات المرصودة، (2) مستوى الخطورة لكل بند (منخفض/متوسط/مرتفع)، (3) إجراءات المعالجة العملية في الموقع. نص التقرير: [ألصق النص هنا]',
        },
        {
          id: 'p-site',
          category: 'site',
          categoryLabel: 'الموقع',
          title: 'قائمة فحص الموقع (Checklist)',
          preview: 'إعداد قائمة تدقيق متكاملة قبل صب الأعمدة أو الأسقف أو الأساسات.',
          prompt:
            'أعدّ قائمة فحص احترافية (Site Inspection Checklist) لتفقد [الأعمدة / السقف / الأساسات] قبل الصب، بحيث تشمل: القالب والدعامات، الغطاء الخرساني، تثبيت التسليح، تنسيق مواسير الكهرباء والسباكة، وإجراءات السلامة النهائية.',
        },
        {
          id: 'p-software',
          category: 'software',
          categoryLabel: 'AutoCAD / ETABS',
          title: 'حل أخطاء AutoCAD و ETABS',
          preview: 'تفسير رسائل التحذير (Warnings) وتحسين استقرار النموذج الإنشائي.',
          prompt:
            'أستخدم برنامج [ETABS / AutoCAD / SAP2000] وظهرت لي رسالة الخطأ التالية: "[ألصق الرسالة هنا]". اشرح لي بالخطوات: (1) السبب الجذري، (2) طريقة الإصلاح داخل البرنامج، (3) كيفية التحقق من صحة النموذج بعد التعديل.',
        },
        {
          id: 'p-study',
          category: 'study',
          categoryLabel: 'الدراسة',
          title: 'خطة مذاكرة سريعة للامتحانات',
          preview: 'تقسيم مواضيع الهندسة المدنية في جدول يومي مركز وعملي.',
          prompt:
            'أنا طالب هندسة مدنية ولدي امتحان في مادة [اسم المادة] خلال [عدد الأيام] أيام. قسّم الموضوعات التالية على جدول يومي يشمل الفهم النظري، حل المسائل الحسابية، ومراجعة ختامية.',
        },
      ],
    },
    faq: {
      kicker: 'الأسئلة الشائعة',
      title: 'إجابات على أهم الاستفسارات',
      subtitle: 'كل ما تحتاج معرفته حول الكورس والمحتوى وقناة التليغرام والاستشارات.',
      items: [
        {
          id: 'faq-course',
          question: 'كيف يمكنني الانضمام إلى كورس AI للمهندسين؟',
          answer:
            'يمكنك الانضمام مباشرة عبر قناة التليغرام (t.me/AI_with_Zana) لمعرفة تفاصيل المحاضرات ومواعيد الدفعة الجديدة وطريقة التسجيل.',
        },
        {
          id: 'faq-topics',
          question: 'ما الموضوعات التي تغطيها صفحة المهندس زانا؟',
          answer:
            'تغطي الصفحة الهندسة الإنشائية، نصائح الموقع، فحص مطرقة شميدت، أعمال البلوك، الجدران الاستنادية، أساسيات الكهرباء وتنسيق MEP، وأدوات الذكاء الاصطناعي للمهندسين.',
        },
        {
          id: 'faq-consult',
          question: 'كيف أطلب نصائح هندسية أو استشارة سريعة؟',
          answer:
            'يمكنك إرسال سؤالك عبر رسائل إنستغرام (@eng.zana_) أو تليغرام، كما يمكنك طرح الأسئلة الفورية على المساعد الذكي داخل الموقع.',
        },
        {
          id: 'faq-free',
          question: 'هل الانضمام لقناة التليغرام مجاني؟',
          answer:
            'نعم، قناة التليغرام (t.me/AI_with_Zana) مجانية بالكامل وتضم شروحات وبرومبتات جاهزة ومصادر هندسية مستمرة.',
        },
      ],
    },
    admin: {
      lockTooltip: 'إدارة الصور (المشرف)',
      bannerText: 'وضع تعديل الصور مفعّل — انقر على أي صورة لاستبدالها.',
      resetAllBtn: 'إعادة الكل',
      exitBtn: 'خروج',
      loginTitle: 'دخول المشرف',
      claimTitle: 'إنشاء كلمة مرور المشرف',
      claimSubtitle: 'لأول مرة، قم بتعيين كلمة مرور قوية لحماية إدارة الصور.',
      loginSubtitle: 'أدخل كلمة مرور المشرف لفتح وضع تعديل الصور.',
      passwordPlaceholder: 'كلمة مرور المشرف',
      confirmPlaceholder: 'تأكيد كلمة المرور',
      showPassword: 'إظهار كلمة المرور',
      hidePassword: 'إخفاء كلمة المرور',
      unlockBtn: 'فتح',
      createBtn: 'إنشاء وفتح',
      wrongPassword: 'كلمة المرور غير صحيحة.',
      passwordMismatch: 'كلمتا المرور غير متطابقتين.',
      passwordTooShort: 'يجب أن تتكون كلمة المرور من 8 أحرف على الأقل.',
      rateLimited: 'محاولات كثيرة. يرجى المحاولة لاحقاً.',
      editOverlay: 'تعديل الصورة',
      modalTitle: 'تحديث الصورة',
      uploadLabel: 'رفع صورة من جهازك',
      uploadHint: 'PNG أو JPG أو WEBP (يتم الضغط تلقائياً)',
      orUrlLabel: 'أو أدخل رابط الصورة',
      urlPlaceholder: 'https://example.com/image.jpg',
      applyUrlBtn: 'تطبيق',
      resetSingleBtn: 'استعادة الصورة الافتراضية',
      cancelBtn: 'إلغاء',
      saveBtn: 'حفظ',
      updatedToast: 'تم تحديث الصورة بنجاح ✓',
      resetToast: 'تمت استعادة الصورة الافتراضية',
      resetAllToast: 'تمت استعادة جميع الصور الافتراضية',
      invalidUrl: 'يرجى إدخال رابط http/https صالح.',
      uploadError: 'تعذر قراءة الصورة أو حفظها.',
      slotNames: {
        portrait: 'الصورة الشخصية للمهندس زانا',
        blockwork: 'غلاف فيديو أعمال البلوك',
        retainingWall: 'غلاف فيديو الجدار الاستنادي',
        reboundHammer: 'غلاف فيديو مطرقة شميدت',
        aiCourse: 'غلاف فيديو كورس AI',
      },
    },
  },
  en: {
    backToTop: 'Back to top',
    copiedToast: 'Copied! ✓',
    copyMessage: 'Copy message',
    voiceStart: 'Start voice input',
    voiceListening: 'Listening...',
    voiceUnsupported: 'Voice input is not supported in this browser.',
    tools: {
      kicker: 'Interactive Utilities',
      title: 'Quick Engineering Tools',
      subtitle: 'Instant estimates for masonry blockwork and concrete volume right from your browser.',
      tabBlockwork: 'Blockwork Estimator',
      tabConcrete: 'Concrete Volume Calc',
      wallLength: 'Wall Length (m)',
      wallHeight: 'Wall Height (m)',
      deduction: 'Openings Deduction (m²)',
      wasteLabel: 'Waste Allowance:',
      noWaste: 'None',
      wallAreaResult: 'Net Wall Area',
      blocksResult: 'Estimated Blocks',
      blocksNote: 'Assumes ~12.5 standard blocks per m² (20×40 cm block face).',
      concLength: 'Length (m)',
      concWidth: 'Width (m)',
      concDepth: 'Depth / Thickness (m)',
      wasteToggle: 'Include 10% waste buffer',
      baseVolumeLabel: 'Base Volume',
      totalVolumeLabel: 'Total Volume',
      bagsEstimateLabel: 'Estimated cement for 1:2:4 mix',
      bagsUnit: 'bags (50kg)',
      resetBtn: 'Reset',
    },
    promptLibrary: {
      kicker: 'Tech Prompts',
      title: 'Copyable AI Prompt Library',
      subtitle: 'Filter practical prompts crafted for civil & structural engineering students and copy in one click.',
      copyBtn: 'Copy Prompt',
      copiedBtn: 'Copied! ✓',
      filters: {
        all: 'All',
        structural: 'Structural',
        site: 'Site Work',
        software: 'AutoCAD / ETABS',
        study: 'Study',
      },
      items: [
        {
          id: 'p-structural',
          category: 'structural',
          categoryLabel: 'Structural',
          title: 'Structural Report Summarizer',
          preview: 'Condense inspection findings into prioritized defects, risk tiers, and repair steps.',
          prompt:
            'Act as a licensed structural engineer referencing ACI 318. Summarize the following inspection report into: (1) Key defects and cracks observed, (2) Risk level for each item (Low/Medium/High), and (3) Recommended practical site remedies. Report text: [paste text here]',
        },
        {
          id: 'p-site',
          category: 'site',
          categoryLabel: 'Site Work',
          title: 'Site Inspection Checklist Generator',
          preview: 'Generate a pre-pour checklist covering formwork, rebar cover, MEP sleeves, and safety.',
          prompt:
            'Create a detailed, ready-to-print pre-pour Site Inspection Checklist for [columns / slab / foundation]. Include sections for formwork alignment & shoring, clear concrete cover, rebar spacing & lap splices, electrical/plumbing conduits, and final safety sign-off.',
        },
        {
          id: 'p-software',
          category: 'software',
          categoryLabel: 'AutoCAD / ETABS',
          title: 'AutoCAD & ETABS Troubleshooting',
          preview: 'Diagnose modeling warnings, instability errors, and drafting workflow bottlenecks.',
          prompt:
            'I am working in [ETABS / AutoCAD / SAP2000] and encountered this warning/error: "[paste message here]". Explain step by step: (1) The most likely root cause, (2) How to fix it inside the software, and (3) Quick checks to confirm the model is reliable afterward.',
        },
        {
          id: 'p-study',
          category: 'study',
          categoryLabel: 'Study',
          title: 'Civil Engineering Exam Study Plan',
          preview: 'Organize dense coursework into a balanced daily plan with worked examples and review.',
          prompt:
            'I am a civil engineering student preparing for my [subject name] exam in [number of days] days. Build a realistic daily study schedule covering these syllabus topics, balancing concept intuition, worked calculation problems, and a final mock review.',
        },
      ],
    },
    faq: {
      kicker: 'FAQ',
      title: 'Frequently Asked Questions',
      subtitle: 'Quick answers about the AI course, content topics, consultations, and Telegram channel.',
      items: [
        {
          id: 'faq-course',
          question: 'How can I join the AI course for engineers?',
          answer:
            'Join the Telegram channel (t.me/AI_with_Zana) for cohort dates, syllabus details, and registration instructions.',
        },
        {
          id: 'faq-topics',
          question: "What topics are covered on Eng. Zana's page?",
          answer:
            'Content covers structural engineering fundamentals, site supervision tips, rebound hammer NDT tests, blockwork, retaining walls, basic electrical/MEP coordination, and practical AI workflows.',
        },
        {
          id: 'faq-consult',
          question: 'How do I request engineering tips or consultations?',
          answer:
            'Reach out via direct message on Instagram (@eng.zana_) or Telegram, or ask quick questions anytime in the floating Kurdish/Arabic/English chatbot.',
        },
        {
          id: 'faq-free',
          question: 'Is the Telegram channel (t.me/AI_with_Zana) free to join?',
          answer:
            'Yes, joining t.me/AI_with_Zana is completely free and gives you ongoing tutorials, prompt templates, and engineering resources.',
        },
      ],
    },
    admin: {
      lockTooltip: 'Manage site images (Admin)',
      bannerText: 'Image edit mode active — click any photo to replace it.',
      resetAllBtn: 'Reset All',
      exitBtn: 'Exit',
      loginTitle: 'Admin Access',
      claimTitle: 'Set Admin Passcode',
      claimSubtitle: 'First-time setup: choose a strong passcode to protect site image updates.',
      loginSubtitle: 'Enter the admin passcode to unlock image editing.',
      passwordPlaceholder: 'Admin passcode',
      confirmPlaceholder: 'Confirm passcode',
      showPassword: 'Show password',
      hidePassword: 'Hide password',
      unlockBtn: 'Unlock',
      createBtn: 'Create & Unlock',
      wrongPassword: 'Incorrect passcode.',
      passwordMismatch: 'Passcodes do not match.',
      passwordTooShort: 'Passcode must be at least 8 characters.',
      rateLimited: 'Too many attempts. Please try again shortly.',
      editOverlay: 'Edit Image',
      modalTitle: 'Update Image',
      uploadLabel: 'Upload image from device',
      uploadHint: 'PNG, JPG, or WEBP (compressed automatically)',
      orUrlLabel: 'Or paste an image URL',
      urlPlaceholder: 'https://example.com/image.jpg',
      applyUrlBtn: 'Apply',
      resetSingleBtn: 'Reset to default',
      cancelBtn: 'Cancel',
      saveBtn: 'Save',
      updatedToast: 'Image updated successfully ✓',
      resetToast: 'Image reset to default',
      resetAllToast: 'All images reset to default',
      invalidUrl: 'Please enter a valid http/https image URL.',
      uploadError: 'Could not process or save the image.',
      slotNames: {
        portrait: 'Eng. Zana Hero Portrait',
        blockwork: 'Blockwork Video Thumbnail',
        retainingWall: 'Retaining Wall Video Thumbnail',
        reboundHammer: 'Rebound Hammer Video Thumbnail',
        aiCourse: 'AI Course Video Thumbnail',
      },
    },
  },
};
