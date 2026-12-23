import type { Lang } from '../utils/i18nHelpers';

export const TELEGRAM_URL = 'https://t.me/AI_with_Zana';
export const INSTAGRAM_URL = 'https://instagram.com/eng.zana_';
export const GOOGLE_CHAT_CONSOLE_URL =
  'https://console.cloud.google.com/apis/api/chat.googleapis.com/hangouts-chat?project=gen-lang-client-0202937086';

const BASE_URL = (import.meta.env?.BASE_URL || '/').replace(/\/?$/, '/');

export const IMAGE_PATHS = {
  portrait: `${BASE_URL}src/assets/images/zana_portrait_1797966316587.jpg`,
  blockwork: `${BASE_URL}src/assets/images/video_blockwork_1797966317920.jpg`,
  retainingWall: `${BASE_URL}src/assets/images/video_retaining_wall_1797966317339.jpg`,
  reboundHammer: `${BASE_URL}src/assets/images/video_rebound_hammer_1797966317935.jpg`,
  aiCourse: `${BASE_URL}src/assets/images/video_ai_course_1797966317750.jpg`,
} as const;

export interface BentoItem {
  id: 'structural' | 'site' | 'ai' | 'electrical';
  title: string;
  description: string;
  highlights: string[];
}

export interface VideoItem {
  id: string;
  image: string;
  title: string;
  subtitle: string;
  views: string;
  category: string;
  summary: string;
  takeaways: string[];
  instagramUrl: string;
}

export interface TechPrompt {
  id: string;
  label: string;
  prompt: string;
}

export interface TranslationPack {
  brandName: string;
  nav: {
    home: string;
    about: string;
    services: string;
    videos: string;
    aiCourse: string;
    joinTelegram: string;
    openMenu: string;
    closeMenu: string;
    toggleThemeLight: string;
    toggleThemeDark: string;
  };
  hero: {
    badge: string;
    headline: string;
    subheading: string;
    ctaTelegram: string;
    ctaVideos: string;
    portraitAlt: string;
    topFloatBadge: string;
    bottomFloatBadge: string;
  };
  stats: Array<{ value: string; label: string }>;
  marquee: string[];
  about: {
    kicker: string;
    title: string;
    story: string;
    missionTitle: string;
    missionText: string;
    bentoTitle: string;
    bento: BentoItem[];
  };
  videos: {
    kicker: string;
    title: string;
    subtitle: string;
    watchLabel: string;
    closeModal: string;
    keyTakeaways: string;
    openInstagram: string;
    items: VideoItem[];
  };
  aiCourse: {
    kicker: string;
    title: string;
    subtitle: string;
    description: string;
    highlights: Array<{ title: string; detail: string }>;
    cta: string;
    promptsTitle: string;
    copyPrompt: string;
    copied: string;
    prompts: TechPrompt[];
  };
  googleChat: {
    kicker: string;
    title: string;
    subtitle: string;
    prereqNote: string;
    consoleLinkLabel: string;
    signedOutTitle: string;
    signedOutDesc: string;
    signInBtn: string;
    signingIn: string;
    signOut: string;
    authErrorNotice: string;
    spacesLabel: string;
    loadingSpaces: string;
    noSpaces: string;
    selectSpacePrompt: string;
    refresh: string;
    loadingMessages: string;
    noMessages: string;
    messagePlaceholder: string;
    send: string;
    sessionExpired: string;
    appNotFoundTitle: string;
    appNotFoundBody: string;
    genericError: string;
    confirmSendTitle: string;
    confirmSendBody: string;
    confirmProceed: string;
    confirmCancel: string;
  };
  cta: {
    title: string;
    subtitle: string;
    telegramBtn: string;
    instagramBtn: string;
  };
  footer: {
    copyright: string;
    tagline: string;
  };
  chatbot: {
    subtitle: string;
    clearChat: string;
    closeChat: string;
    openChat: string;
    modeAuto: string;
    welcome: string;
    errorPrefix: string;
    retryHint: string;
    sourcesLabel: string;
    inputPlaceholder: string;
    sendAria: string;
    quickReplies: string[];
  };
}

export const translations: Record<Lang, TranslationPack> = {
  ku: {
    brandName: 'Eng. Zana',
    nav: {
      home: 'سەرەکی',
      about: 'دەربارە',
      services: 'پسپۆڕییەکان',
      videos: 'ڤیدیۆکان',
      aiCourse: 'کۆرسی AI',
      joinTelegram: 'تێلێگرام',
      openMenu: 'کردنەوەی مێنو',
      closeMenu: 'داخستنی مێنو',
      toggleThemeLight: 'گۆڕین بۆ دۆخی ڕووناک',
      toggleThemeDark: 'گۆڕین بۆ دۆخی تاریک',
    },
    hero: {
      badge: 'ئەندازیاری مەدەنی و بنیاتنان • زانکۆی دهۆک',
      headline: 'زانیاری ئەندازیاری، ئەزموونی مەیدانی، و هێزی AI بە یەکەوە.',
      subheading:
        'فێرکاری پراکتیکی ئەندازیاری مەدەنی و ستراکچەر، تێبینییەکانی سەر پڕۆژە، و چۆنیەتی بەکارهێنانی زیرەکی دەستکرد (AI) بۆ خوێندکاران و ئەندازیارانی کوردستان.',
      ctaTelegram: 'بەشداربە لە تێلێگرام →',
      ctaVideos: 'بینینی ڤیدیۆکان',
      portraitAlt: 'وێنەی ئەندازیار زانا - Eng. Zana',
      topFloatBadge: '</> AI بۆ ئەندازیاران',
      bottomFloatBadge: '⚡ ئەزموونی مەیدانی',
    },
    stats: [
      { value: '53+', label: 'ڤیدیۆ و فێرکاری پراکتیکی' },
      { value: '1,691+', label: 'شوێنکەوتوو لە ئینستاگرام' },
      { value: '2.2K+', label: 'بینین و کاردانەوەی ئەندازیاران' },
      { value: 'UoD', label: 'خوێندکار و دەرچووی زانکۆی دهۆک' },
    ],
    marquee: [
      'ئەندازیاری ستراکچەر',
      'ئەزموونی مەیدانی و سایەت',
      'زیرەکی دەستکرد (AI)',
      'تێستی ڕیباوند هامەر',
      'دیواری ڕاگری و بلۆک',
      'AutoCAD & ETABS',
      'زانکۆی دهۆک',
      'کۆرسی AI بۆ ئەندازیاران',
    ],
    about: {
      kicker: 'دەربارەی ئەندازیار زانا',
      title: 'تێکەڵکردنی زانستی ئەندازیاری لەگەڵ تەکنەلۆژیای نوێ',
      story:
        'من ئەندازیار زانا، بە ئامانجی سادەکردنەوەی چەمکە ئاڵۆزەکانی ئەندازیاری مەدەنی و گواستنەوەی ئەزموونی ڕاستەقینەی سەر پڕۆژەکان، ناوەڕۆکی پراکتیکی بە زمانی کوردی بڵاودەکەمەوە. باوەڕم وایە ئەندازیاری سەرکەوتووی ئەم سەردەمە دەبێت هاوتەریب شارەزای مەیدان و ئامرازەکانی AI بێت.',
      missionTitle: 'ئامانجی پلاتفۆرمەکە',
      missionText:
        'دروستکردنی کۆمەڵگایەکی ئەندازیاری بەهێز کە تێیدا خوێندکاران و ئەندازیارانی گەنج فێری بنەمای دروستی ستراکچەر، کۆنترۆڵی کوالێتی مەیدانی، و خێراکردنی کارەکانیان بە یارمەتی زیرەکی دەستکرد بن.',
      bentoTitle: 'بوارەکانی ناوەڕۆک و فێرکاری',
      bento: [
        {
          id: 'structural',
          title: 'ئەندازیاری ستراکچەر',
          description:
            'شیکردنەوەی دیزاینی کۆنکریتی چەکدار، دیواری ڕاگری، بارە ستراکچەرییەکان و کۆدە نێودەوڵەتییەکان بە شێوازێکی سادە.',
          highlights: ['ACI 318', 'Retaining Walls', 'Reinforcement'],
        },
        {
          id: 'site',
          title: 'تێبینییەکانی سەر پڕۆژە (Site)',
          description:
            'فێرکاری مەیدانی لەسەر بلۆککاری، تێستی ڕیباوند هامەر، قالب و شیش، و خۆپاراستن لە هەڵە باوەکانی جێبەجێکردن.',
          highlights: ['Blockwork', 'Rebound Hammer', 'QA/QC'],
        },
        {
          id: 'ai',
          title: 'AI بۆ ئەندازیاران',
          description:
            'ڕاهێنان لەسەر چۆنیەتی بەکارهێنانی زیرەکی دەستکرد بۆ نووسینی ڕاپۆرت، کورتکردنەوەی سەرچاوە، و خێراکردنی خوێندن.',
          highlights: ['Prompting', 'Reports', 'Workflow'],
        },
        {
          id: 'electrical',
          title: 'بنەماکانی کارەبا و MEP',
          description:
            'خاڵە گرنگەکانی هەماهەنگی نێوان کاری مەدەنی و کارەبایی لە باڵەخانەکاندا بۆ ڕێگریکردن لە تێکچوونی ستراکچەر.',
          highlights: ['Conduits', 'Coordination', 'Safety'],
        },
      ],
    },
    videos: {
      kicker: 'فێرکارییە ڤیدیۆییەکان',
      title: 'دیارترین ڕیڵ و فێرکارییە مەیدانییەکان',
      subtitle:
        'کورتە ڤیدیۆی پراکتیکی و زانیاریی خێرا دەربارەی جێبەجێکردن و دیزاین و زیرەکی دەستکرد.',
      watchLabel: 'وردەکاری زیاتر',
      closeModal: 'داخستن',
      keyTakeaways: 'گرنگترین خاڵەکان',
      openInstagram: 'بینین لە ئینستاگرام',
      items: [
        {
          id: 'blockwork',
          image: IMAGE_PATHS.blockwork,
          title: 'ڕێنماییەکانی بلۆککاری دروست',
          subtitle: 'هەڵە باوەکانی دروستکردنی دیوار و چۆنیەتی پێکەوەبەستن',
          views: '2.2K+',
          category: 'کاری مەیدانی',
          summary:
            'لەم ڤیدیۆیەدا شێوازی ڕاستی دانانی بلۆک، ئاست و شاول، و ڕێژەی مۆنەی چیمەنتۆ لەسەر پڕۆژە ڕووندەکەینەوە بۆ بەدەستهێنانی دیوارێکی تۆکمە و بێ درز.',
          takeaways: [
            'پشکنینی ئاستی دیوار بە بەردەوامی لە هەر ڕیزێکدا.',
            'تەڕکردنی بلۆک پێش بەکارهێنان بۆ ئەوەی ئاوی مۆنەکە هەڵنەمژێت.',
            'پاراستنی جۆینت و پێکەوەبەستنی گونجاو لە گۆشەکاندا.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
        {
          id: 'retaining-wall',
          image: IMAGE_PATHS.retainingWall,
          title: 'دیزاین و جێبەجێکردنی دیواری ڕاگری',
          subtitle: 'فشاری خاک، ئاوڕۆ و شیشبەندی سەرەکی',
          views: '1.8K+',
          category: 'ستراکچەر',
          summary:
            'تێگەیشتن لە کارکردنی دیواری ڕاگری (Retaining Wall) بەرامبەر فشاری لایەنی خاک و گرنگی دانانی Weep Holes بۆ دەرچوونی ئاو.',
          takeaways: [
            'شیشی سەرەکی دەبێت لە لای کشان (Tension Face) دابنرێت.',
            'ئاوڕۆی پشت دیوار ڕێگرە لە زیادبوونی فشاری هایدرۆستاتیکی.',
            'دڵنیابوون لە قەبارەی بنچینە (Footing) بۆ ڕێگری لە هەڵگەڕانەوە.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
        {
          id: 'rebound-hammer',
          image: IMAGE_PATHS.reboundHammer,
          title: 'تێستی ڕیباوند هامەر (Rebound Hammer)',
          subtitle: 'خەمڵاندنی بەرگەگرتنی کۆنکریت بە بێ تێکدان',
          views: '1.5K+',
          category: 'کۆنترۆڵی کوالێتی',
          summary:
            'هەنگاوەکانی ئەنجامدانی تێستی NDT بە ئامێری شمیەت هامەر لەسەر کۆلۆم و بیمە کۆنکریتییەکان و چۆنیەتی خوێندنەوەی ئەنجامەکان.',
          takeaways: [
            'پاککردنەوە و لووسکردنی ڕووی کۆنکریت پێش لێدان.',
            'ئەنجامدانی لانی کەم ١٠ خاڵی جیاواز لە دووری لێوارەکان.',
            'تێبینیکردنی گۆشەی گرتنی ئامێرەکە لە کاتی خوێندنەوەدا.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
        {
          id: 'ai-course',
          image: IMAGE_PATHS.aiCourse,
          title: 'کۆرسی AI بۆ ئەندازیاران',
          subtitle: 'فێربوونی ئامرازە نوێیەکان بۆ خوێندن و کاری ڕۆژانە',
          views: '1.9K+',
          category: 'AI و تەکنەلۆژیا',
          summary:
            'چۆن زیرەکی دەستکرد بکەیتە یاریدەدەری کەسی لە نووسینی ڕاپۆرت، شیکردنەوەی نەخشە، و ئامادەکردنی پێشکەشکردنە ئەندازیارییەکان.',
          takeaways: [
            'داڕشتنی پرۆمتی ورد و پسپۆڕانە بۆ پرسیارە ئەندازیارییەکان.',
            'پوختکردنەوەی فایلی PDF و کۆدە ستراکچەرییەکان.',
            'خێراکردنی کاری ئەکادیمی و ئامادەکردنی توێژینەوە.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
      ],
    },
    aiCourse: {
      kicker: 'ڕاهێنانی تایبەت',
      title: 'کۆرسی AI بۆ ئەندازیاران',
      subtitle: 'بە شێوازێکی پراکتیکی فێربە چۆن زیرەکی دەستکرد لە کاری ئەندازیاری و خوێندندا بەکاربهێنیت.',
      description:
        'لەم کۆرسەدا بە بێ ئاڵۆزی، لە سفرەوە فێری دروستکردنی پرۆمتی بەهێز، ڕێکخستنی ڕاپۆرتی پڕۆژەکان، پوختکردنەوەی سەرچاوە زانستییەکان و خێراکردنی کارە ڕۆژانەییەکانت دەبیت.',
      highlights: [
        {
          title: 'پڕۆمتی ئامادە بۆ ئەندازیاران',
          detail: 'زیاتر لە دەیان شێوازی داڕشتنی پرۆمت بۆ شیکاری ستراکچەر و سایەت.',
        },
        {
          title: 'ڕاپۆرت و بەڵگەنامە',
          detail: 'ئامادەکردنی ڕاپۆرتی مەیدانی، لیستی پشکنین و ئیمەیڵی پیشەیی بە خێرایی.',
        },
        {
          title: 'پشتگیری بەردەوام لە تێلێگرام',
          detail: 'بەشداربوون لە گرووپ و کەناڵی تایبەت بۆ وەرگرتنی ئامراز و نوێکارییەکان.',
        },
      ],
      cta: 'بەشداربە لە ڕێگەی تێلێگرام ↗',
      promptsTitle: 'نموونەی پرۆمتی خێرا بۆ تاقیکردنەوە',
      copyPrompt: 'کۆپیکردن',
      copied: 'کۆپی کرا ✓',
      prompts: [
        {
          id: 'quick-1',
          label: 'لیستی پشکنینی قالب',
          prompt:
            'لیستێکی پشکنینی پراکتیکی (Checklist) ئامادە بکە بۆ پشکنینی قالب و شیشی سەقفێکی کۆنکریتی پێش کۆنکریتکردن، بە ڕوونی و خاڵ بە خاڵ.',
        },
        {
          id: 'quick-2',
          label: 'پوختکردنەوەی ڕاپۆرت',
          prompt:
            'ئەم ڕاپۆرتە ئەندازیارییە کورت بکەرەوە بۆ ٥ خاڵی سەرەکی و مەترسییە ستراکچەرییەکان و پێشنیاری چارەسەر دیاری بکە.',
        },
      ],
    },
    googleChat: {
      kicker: 'پەیوەندی تیم',
      title: 'Google Chat',
      subtitle: 'بەستنەوەی ڕاستەوخۆ بە ژوورەکانی گفتوگۆی Google Workspace.',
      prereqNote: 'بۆ بەکارهێنان پێویستە Google Chat API لە پڕۆژەی کڵاود چالاک کرابێت.',
      consoleLinkLabel: 'کردنەوەی Google Cloud Console ↗',
      signedOutTitle: 'بە هەژماری گووگڵ بچۆ ژوورەوە',
      signedOutDesc: 'بۆ بینینی سپەیسەکان و ناردنی پەیام بۆ تیمی ئەندازیاری، تکایە چوونەژوورەوە ئەنجام بدە.',
      signInBtn: 'چوونەژوورەوە بە Google',
      signingIn: 'چاوەڕوانبە...',
      signOut: 'چوونەدەرەوە',
      authErrorNotice: 'نەتوانرا چوونەژوورەوە ئەنجام بدرێت. تکایە دووبارە هەوڵبدەرەوە.',
      spacesLabel: 'سپەیسەکان',
      loadingSpaces: 'هێنانی سپەیسەکان...',
      noSpaces: 'هیچ سپەیسێک نەدۆزرایەوە.',
      selectSpacePrompt: 'سپەیسێک هەڵبژێرە بۆ بینینی پەیامەکان.',
      refresh: 'نوێکردنەوە',
      loadingMessages: 'هێنانی پەیامەکان...',
      noMessages: 'هیچ پەیامێک نییە لەم سپەیسەدا.',
      messagePlaceholder: 'پەیامەکەت بنووسە...',
      send: 'ناردن',
      sessionExpired: 'دانیشتنەکەت بەسەرچووە، تکایە دووبارە بچۆ ژوورەوە.',
      appNotFoundTitle: 'ئەپی Google Chat ڕێک نەخراوە',
      appNotFoundBody: 'پێویستە Google Chat API چالاک بکرێت و ڕێکخستنەکانی لە Google Cloud Console تەواو بکرێن.',
      genericError: 'هەڵەیەک ڕوویدا لە کاتی پەیوەندیکردن.',
      confirmSendTitle: 'دڵنیایی ناردنی پەیام',
      confirmSendBody: 'ئایا دڵنیایت دەتەوێت ئەم پەیامە بۆ سپەیسەکە بنێریت؟',
      confirmProceed: 'ناردن',
      confirmCancel: 'هەڵوەشاندنەوە',
    },
    cta: {
      title: 'ئامادەیت زانیاری ئەندازیاری و AI بەرەو ئاستێکی تر ببەیت؟',
      subtitle:
        'لە تێلێگرام و ئینستاگرام لەگەڵمان بە بۆ فێرکاری ڕۆژانە، تێبینییەکانی سەر پڕۆژە، و نوێترین ئامرازەکانی AI.',
      telegramBtn: 't.me/AI_with_Zana',
      instagramBtn: '@eng.zana_',
    },
    footer: {
      copyright: '© 2026 Eng. Zana — All Rights Reserved.',
      tagline: 'ئەندازیاری مەدەنی • زانکۆی دهۆک • ناوەڕۆکی کوردی بۆ ئەندازیاران',
    },
    chatbot: {
      subtitle: 'یاریدەدەری زیرەکی ئەندازیار زانا',
      clearChat: 'سڕینەوەی چات',
      closeChat: 'داخستنی چات',
      openChat: 'چات بوتی کوردی',
      modeAuto: 'خۆکار',
      welcome:
        'سڵاو! من **چات بوتی کوردی** ـم، یاریدەدەری ئەندازیار زانا. دەتوانیت پرسیار دەربارەی کۆرسی AI، ئەندازیاری مەدەنی، بلۆککاری، کۆنکریت، یان کەناڵی تێلێگرام (`t.me/AI_with_Zana`) بکەیت.',
      errorPrefix: 'هەڵە:',
      retryHint: 'تکایە چەند چرکەیەک چاوەڕێ بکە و دووبارە هەوڵبدەرەوە.',
      sourcesLabel: 'سەرچاوەکان',
      inputPlaceholder: 'پرسیارەکەت بنووسە...',
      sendAria: 'ناردنی پەیام',
      quickReplies: [
        'کۆرسی AI چۆنە؟',
        'لینکی تێلێگرام بدە',
        'تێستی ڕیباوند هامەر چییە؟',
        'دەربارەی ئەندازیار زانا',
      ],
    },
  },
  ar: {
    brandName: 'Eng. Zana',
    nav: {
      home: 'الرئيسية',
      about: 'نبذة عني',
      services: 'التخصصات',
      videos: 'الفيديوهات',
      aiCourse: 'كورس AI',
      joinTelegram: 'تليغرام',
      openMenu: 'فتح القائمة',
      closeMenu: 'إغلاق القائمة',
      toggleThemeLight: 'التبديل إلى الوضع الفاتح',
      toggleThemeDark: 'التبديل إلى الوضع الداكن',
    },
    hero: {
      badge: 'الهندسة المدنية والإنشائية • جامعة دهوك',
      headline: 'معرفة هندسية، خبرة ميدانية، وقوة الذكاء الاصطناعي معاً.',
      subheading:
        'شروحات عملية في الهندسة المدنية والإنشائية، نصائح المواقع الإنشائية، وكيفية توظيف الذكاء الاصطناعي (AI) لطلاب ومهندسي كوردستان.',
      ctaTelegram: 'انضم لقناة التليغرام →',
      ctaVideos: 'مشاهدة الفيديوهات',
      portraitAlt: 'صورة المهندس زانا - Eng. Zana',
      topFloatBadge: '</> AI للمهندسين',
      bottomFloatBadge: '⚡ خبرة ميدانية',
    },
    stats: [
      { value: '53+', label: 'فيديو وشرح عملي' },
      { value: '1,691+', label: 'متابع على إنستغرام' },
      { value: '2.2K+', label: 'مشاهدات وتفاعل المهندسين' },
      { value: 'UoD', label: 'جامعة دهوك' },
    ],
    marquee: [
      'الهندسة الإنشائية',
      'خبرة الموقع والتنفيذ',
      'الذكاء الاصطناعي (AI)',
      'فحص مطرقة شميدت',
      'الجدران الاستنادية والبلوك',
      'AutoCAD & ETABS',
      'جامعة دهوك',
      'كورس AI للمهندسين',
    ],
    about: {
      kicker: 'عن المهندس زانا',
      title: 'دمج العلم الهندسي بأحدث تقنيات الذكاء الاصطناعي',
      story:
        'أنا المهندس زانا، أسعى إلى تبسيط المفاهيم الهندسية المعقدة ونقل الخبرة الحقيقية من مواقع العمل عبر محتوى عملي واضح. أؤمن بأن مهندس اليوم الناجح يجمع بين الخبرة الميدانية وإتقان أدوات الذكاء الاصطناعي.',
      missionTitle: 'رسالة المنصة',
      missionText:
        'بناء مجتمع هندسي متطور يساعد الطلاب والمهندسين الشباب على إتقان أساسيات التصميم الإنشائي وضبط الجودة في الموقع وتسريع إنجاز أعمالهم باستخدام AI.',
      bentoTitle: 'مجالات المحتوى والتدريب',
      bento: [
        {
          id: 'structural',
          title: 'الهندسة الإنشائية',
          description:
            'شرح تصميم الخرسانة المسلحة، الجدران الاستنادية، الأحمال الإنشائية والكودات العالمية بأسلوب مبسط.',
          highlights: ['ACI 318', 'Retaining Walls', 'Reinforcement'],
        },
        {
          id: 'site',
          title: 'نصائح الموقع (Site)',
          description:
            'دروس ميدانية حول أعمال البلوك، فحص مطرقة شميدت، القوالب والتسليح، وتجنب أخطاء التنفيذ الشائعة.',
          highlights: ['Blockwork', 'Rebound Hammer', 'QA/QC'],
        },
        {
          id: 'ai',
          title: 'AI للمهندسين',
          description:
            'تدريب عملي على كتابة البرومبتات الهندسية، إعداد التقارير، تلخيص المراجع وتسريع الدراسة.',
          highlights: ['Prompting', 'Reports', 'Workflow'],
        },
        {
          id: 'electrical',
          title: 'أساسيات الكهرباء و MEP',
          description:
            'نقاط التنسيق الأساسية بين الأعمال المدنية والكهربائية داخل المباني لحماية العناصر الإنشائية.',
          highlights: ['Conduits', 'Coordination', 'Safety'],
        },
      ],
    },
    videos: {
      kicker: 'الشروحات المرئية',
      title: 'أبرز الفيديوهات والدروس الميدانية',
      subtitle: 'مقاطع قصيرة وعملية حول التنفيذ الهندسي والتصميم وأدوات الذكاء الاصطناعي.',
      watchLabel: 'التفاصيل',
      closeModal: 'إغلاق',
      keyTakeaways: 'أهم النقاط',
      openInstagram: 'مشاهدة على إنستغرام',
      items: [
        {
          id: 'blockwork',
          image: IMAGE_PATHS.blockwork,
          title: 'إرشادات أعمال البلوك الصحيحة',
          subtitle: 'الأخطاء الشائعة في بناء الجدران وطرق الربط السليمة',
          views: '2.2K+',
          category: 'أعمال الموقع',
          summary:
            'نشرح الطريقة الصحيحة لرص البلوك وضبط الشاقول والخط ونسبة المونة لضمان جدار متماسك وخالٍ من التشققات.',
          takeaways: [
            'فحص استقامة الجدار وأفقيته في كل صف.',
            'ترطيب البلوك قبل البناء لتجنب امتصاص ماء المونة.',
            'ضبط الفواصل والربط الصحيح عند الزوايا والتقاطعات.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
        {
          id: 'retaining-wall',
          image: IMAGE_PATHS.retainingWall,
          title: 'تصميم وتنفيذ الجدار الاستنادي',
          subtitle: 'ضغط التربة، تصريف المياه والتسليح الرئيسي',
          views: '1.8K+',
          category: 'إنشائي',
          summary:
            'فهم آلية عمل الجدار الاستنادي لمقاومة الضغط الجانبي للتربة وأهمية فتحات التصريف (Weep Holes).',
          takeaways: [
            'وضع التسليح الرئيسي في جهة الشد (Tension Face).',
            'تصريف المياه خلف الجدار يمنع ارتفاع الضغط الهيدروستاتيكي.',
            'التأكد من أبعاد الأساس لمنع الانقلاب والانزلاق.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
        {
          id: 'rebound-hammer',
          image: IMAGE_PATHS.reboundHammer,
          title: 'فحص مطرقة شميدت (Rebound Hammer)',
          subtitle: 'تقدير مقاومة الخرسانة بطريقة غير إتلافية',
          views: '1.5K+',
          category: 'ضبط الجودة',
          summary:
            'خطوات تنفيذ فحص NDT بمطرقة الارتداد على الأعمدة والكمرات وكيفية تفسير القراءات بدقة.',
          takeaways: [
            'تنظيف وتنعيم سطح الخرسانة قبل الفحص.',
            'أخذ 10 قراءات على الأقل بعيداً عن الحواف.',
            'مراعاة زاوية إمساك الجهاز عند تسجيل النتائج.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
        {
          id: 'ai-course',
          image: IMAGE_PATHS.aiCourse,
          title: 'كورس AI للمهندسين',
          subtitle: 'إتقان الأدوات الذكية للدراسة والعمل اليومي',
          views: '1.9K+',
          category: 'AI والتقنية',
          summary:
            'كيف تحوّل الذكاء الاصطناعي إلى مساعد هندسي لإعداد التقارير وتحليل المتطلبات وتجهيز العروض التقديمية.',
          takeaways: [
            'صياغة أوامر (Prompts) دقيقة ومتخصصة هندسياً.',
            'تلخيص ملفات PDF والكودات الإنشائية بسرعة.',
            'تسريع البحوث والدراسة الجامعية.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
      ],
    },
    aiCourse: {
      kicker: 'تدريب متخصص',
      title: 'كورس AI للمهندسين',
      subtitle: 'تعلّم عملياً كيف توظف الذكاء الاصطناعي في الهندسة والدراسة.',
      description:
        'في هذا الكورس ستتعلم من الصفر كيفية كتابة برومبتات احترافية، تنظيم تقارير المشاريع، تلخيص المراجع العلمية وتسريع مهامك الهندسية اليومية.',
      highlights: [
        {
          title: 'برومبتات جاهزة للمهندسين',
          detail: 'نماذج عملية جاهزة للاستخدام في التحليل الإنشائي وأعمال الموقع.',
        },
        {
          title: 'التقارير والمراسلات',
          detail: 'إعداد تقارير الموقع وقوائم الفحص والرسائل الاحترافية خلال دقائق.',
        },
        {
          title: 'دعم مستمر على تليغرام',
          detail: 'متابعة أحدث الأدوات والتحديثات الهندسية عبر القناة المجانية.',
        },
      ],
      cta: 'اشترك عبر التليغرام ↗',
      promptsTitle: 'أمثلة برومبت سريعة للتجربة',
      copyPrompt: 'نسخ',
      copied: 'تم النسخ ✓',
      prompts: [
        {
          id: 'quick-1',
          label: 'قائمة فحص القالب',
          prompt:
            'أعدّ لي قائمة فحص عملية (Checklist) لتفقد القالب والتسليح لسقف خرساني قبل الصب بشكل نقاط واضحة.',
        },
        {
          id: 'quick-2',
          label: 'تلخيص تقرير',
          prompt:
            'لخّص هذا التقرير الهندسي في 5 نقاط رئيسية مع تحديد المخاطر الإنشائية واقتراح حلول عملية.',
        },
      ],
    },
    googleChat: {
      kicker: 'تواصل الفريق',
      title: 'Google Chat',
      subtitle: 'ربط مباشر مع مساحات Google Workspace.',
      prereqNote: 'يتطلب تفعيل Google Chat API في مشروع Google Cloud.',
      consoleLinkLabel: 'فتح Google Cloud Console ↗',
      signedOutTitle: 'سجّل الدخول بحساب Google',
      signedOutDesc: 'لعرض المساحات وإرسال الرسائل إلى الفريق الهندسي، يرجى تسجيل الدخول.',
      signInBtn: 'تسجيل الدخول عبر Google',
      signingIn: 'جارٍ الدخول...',
      signOut: 'تسجيل الخروج',
      authErrorNotice: 'تعذر تسجيل الدخول. يرجى المحاولة مرة أخرى.',
      spacesLabel: 'المساحات',
      loadingSpaces: 'جارٍ تحميل المساحات...',
      noSpaces: 'لم يتم العثور على مساحات.',
      selectSpacePrompt: 'اختر مساحة لعرض الرسائل.',
      refresh: 'تحديث',
      loadingMessages: 'جارٍ تحميل الرسائل...',
      noMessages: 'لا توجد رسائل في هذه المساحة.',
      messagePlaceholder: 'اكتب رسالتك...',
      send: 'إرسال',
      sessionExpired: 'انتهت الجلسة، يرجى إعادة تسجيل الدخول.',
      appNotFoundTitle: 'تطبيق Google Chat غير مهيأ',
      appNotFoundBody: 'يرجى تفعيل Google Chat API واستكمال الإعدادات في Google Cloud Console.',
      genericError: 'حدث خطأ أثناء الاتصال.',
      confirmSendTitle: 'تأكيد إرسال الرسالة',
      confirmSendBody: 'هل أنت متأكد من إرسال هذه الرسالة إلى المساحة المحددة؟',
      confirmProceed: 'إرسال',
      confirmCancel: 'إلغاء',
    },
    cta: {
      title: 'هل أنت مستعد للارتقاء بمهاراتك الهندسية مع الذكاء الاصطناعي؟',
      subtitle: 'تابعنا على تليغرام وإنستغرام لدروس يومية ونصائح مواقع وأحدث أدوات AI.',
      telegramBtn: 't.me/AI_with_Zana',
      instagramBtn: '@eng.zana_',
    },
    footer: {
      copyright: '© 2026 Eng. Zana — All Rights Reserved.',
      tagline: 'الهندسة المدنية • جامعة دهوك • محتوى هندسي وذكاء اصطناعي',
    },
    chatbot: {
      subtitle: 'المساعد الذكي للمهندس زانا',
      clearChat: 'مسح المحادثة',
      closeChat: 'إغلاق الدردشة',
      openChat: 'چات بوتی کوردی',
      modeAuto: 'تلقائي',
      welcome:
        'مرحباً! أنا **چات بوتی کوردی**، المساعد الذكي للمهندس زانا. اسألني عن كورس AI، الهندسة المدنية، البلوك، الخرسانة، أو قناة التليغرام (`t.me/AI_with_Zana`).',
      errorPrefix: 'خطأ:',
      retryHint: 'يرجى الانتظار قليلاً والمحاولة مرة أخرى.',
      sourcesLabel: 'المصادر',
      inputPlaceholder: 'اكتب سؤالك هنا...',
      sendAria: 'إرسال الرسالة',
      quickReplies: [
        'ما هو كورس AI؟',
        'أعطني رابط التليغرام',
        'ما هو فحص مطرقة شميدت؟',
        'من هو المهندس زانا؟',
      ],
    },
  },
  en: {
    brandName: 'Eng. Zana',
    nav: {
      home: 'Home',
      about: 'About',
      services: 'Expertise',
      videos: 'Videos',
      aiCourse: 'AI Course',
      joinTelegram: 'Telegram',
      openMenu: 'Open menu',
      closeMenu: 'Close menu',
      toggleThemeLight: 'Switch to light mode',
      toggleThemeDark: 'Switch to dark mode',
    },
    hero: {
      badge: 'Civil & Structural Engineering • University of Duhok',
      headline: 'Engineering knowledge, site experience, and AI power combined.',
      subheading:
        'Practical civil & structural tutorials, real construction site insights, and applied AI workflows built for students and engineers across Kurdistan.',
      ctaTelegram: 'Join Telegram →',
      ctaVideos: 'Explore Videos',
      portraitAlt: 'Portrait of Eng. Zana',
      topFloatBadge: '</> AI for Engineers',
      bottomFloatBadge: '⚡ Field Experience',
    },
    stats: [
      { value: '53+', label: 'Practical Videos & Reels' },
      { value: '1,691+', label: 'Instagram Followers' },
      { value: '2.2K+', label: 'Engineering Views' },
      { value: 'UoD', label: 'University of Duhok' },
    ],
    marquee: [
      'Structural Engineering',
      'Site Supervision',
      'Artificial Intelligence',
      'Rebound Hammer NDT',
      'Retaining Walls & Blockwork',
      'AutoCAD & ETABS',
      'University of Duhok',
      'AI Course for Engineers',
    ],
    about: {
      kicker: 'About Eng. Zana',
      title: 'Bridging classical civil engineering with modern AI workflows',
      story:
        'I am Eng. Zana, focused on simplifying structural engineering principles and sharing real construction site lessons in Kurdish, Arabic, and English. Modern engineers thrive when strong field fundamentals meet smart AI tools.',
      missionTitle: 'Platform Mission',
      missionText:
        'To build an active engineering community where students and junior engineers master structural fundamentals, field quality control, and faster AI-assisted workflows.',
      bentoTitle: 'Core Content Pillars',
      bento: [
        {
          id: 'structural',
          title: 'Structural Engineering',
          description:
            'Clear breakdowns of reinforced concrete design, retaining walls, load paths, and international design codes.',
          highlights: ['ACI 318', 'Retaining Walls', 'Reinforcement'],
        },
        {
          id: 'site',
          title: 'Site Engineering Tips',
          description:
            'Hands-on field guides covering blockwork, rebound hammer testing, formwork checks, and avoiding common site errors.',
          highlights: ['Blockwork', 'Rebound Hammer', 'QA/QC'],
        },
        {
          id: 'ai',
          title: 'AI for Engineers',
          description:
            'Practical training on engineering prompts, report drafting, code summaries, and faster academic research.',
          highlights: ['Prompting', 'Reports', 'Workflow'],
        },
        {
          id: 'electrical',
          title: 'Electrical & MEP Basics',
          description:
            'Essential coordination practices between civil and electrical trades to protect structural integrity.',
          highlights: ['Conduits', 'Coordination', 'Safety'],
        },
      ],
    },
    videos: {
      kicker: 'Featured Reels',
      title: 'Top field tutorials & engineering breakdowns',
      subtitle: 'Short, practical explanations covering execution, structural design, and AI tools.',
      watchLabel: 'View Details',
      closeModal: 'Close',
      keyTakeaways: 'Key Takeaways',
      openInstagram: 'Watch on Instagram',
      items: [
        {
          id: 'blockwork',
          image: IMAGE_PATHS.blockwork,
          title: 'Proper Blockwork Guidelines',
          subtitle: 'Avoiding common masonry mistakes & alignment tips',
          views: '2.2K+',
          category: 'Site Execution',
          summary:
            'A practical walkthrough of masonry alignment, plumb checks, mortar mix consistency, and corner bonding to prevent cracking.',
          takeaways: [
            'Verify plumb and level continuously on every course.',
            'Pre-wet blocks before laying to prevent dry mortar joints.',
            'Maintain staggered joints and proper bonding at corners.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
        {
          id: 'retaining-wall',
          image: IMAGE_PATHS.retainingWall,
          title: 'Retaining Wall Design & Execution',
          subtitle: 'Soil pressure, drainage & main reinforcement',
          views: '1.8K+',
          category: 'Structural',
          summary:
            'How retaining walls resist lateral earth pressure and why weep holes and drainage gravel are essential for safety.',
          takeaways: [
            'Place main flexural bars on the tension face of the stem.',
            'Provide drainage weep holes to relieve hydrostatic pressure.',
            'Verify footing geometry against overturning and sliding.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
        {
          id: 'rebound-hammer',
          image: IMAGE_PATHS.reboundHammer,
          title: 'Rebound Hammer Test (NDT)',
          subtitle: 'Estimating in-situ concrete strength cleanly',
          views: '1.5K+',
          category: 'Quality Control',
          summary:
            'Step-by-step Schmidt hammer testing on columns and beams, plus tips for reading consistent rebound numbers.',
          takeaways: [
            'Grind and clean the concrete surface before impact.',
            'Take at least 10 readings spaced away from edges.',
            'Account for hammer inclination angle when evaluating strength.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
        {
          id: 'ai-course',
          image: IMAGE_PATHS.aiCourse,
          title: 'AI Course for Engineers',
          subtitle: 'Using modern AI tools for study & daily site work',
          views: '1.9K+',
          category: 'AI & Tech',
          summary:
            'Turn AI into an everyday engineering assistant for technical reports, document summaries, and presentation prep.',
          takeaways: [
            'Craft structured, context-rich prompts for technical topics.',
            'Summarize PDF codes and lengthy project specifications.',
            'Accelerate coursework and engineering documentation.',
          ],
          instagramUrl: INSTAGRAM_URL,
        },
      ],
    },
    aiCourse: {
      kicker: 'Featured Training',
      title: 'AI Course for Engineers',
      subtitle: 'Learn practical AI workflows built specifically for engineering study and fieldwork.',
      description:
        'A hands-on introduction covering prompt engineering, project reports, literature summaries, and productivity tools tailored for civil engineering students and practitioners.',
      highlights: [
        {
          title: 'Ready-to-Use Engineering Prompts',
          detail: 'Tested templates for structural analysis, site checklists, and CAD help.',
        },
        {
          title: 'Reports & Documentation',
          detail: 'Draft concise site inspection notes, summaries, and emails in minutes.',
        },
        {
          title: 'Ongoing Telegram Support',
          detail: 'Receive new AI tools, guides, and prompt updates in the channel.',
        },
      ],
      cta: 'Join via Telegram ↗',
      promptsTitle: 'Quick Prompt Samples to Try',
      copyPrompt: 'Copy',
      copied: 'Copied ✓',
      prompts: [
        {
          id: 'quick-1',
          label: 'Formwork Checklist',
          prompt:
            'Create a concise, bullet-point pre-pour inspection checklist for reinforced concrete slab formwork and rebar verification.',
        },
        {
          id: 'quick-2',
          label: 'Report Summarizer',
          prompt:
            'Summarize this structural inspection report into 5 key findings, highlighting critical risks and recommended corrective actions.',
        },
      ],
    },
    googleChat: {
      kicker: 'Team Messaging',
      title: 'Google Chat',
      subtitle: 'Connect directly to your Google Workspace chat spaces.',
      prereqNote: 'Requires Google Chat API enabled in your Google Cloud project.',
      consoleLinkLabel: 'Open Google Cloud Console ↗',
      signedOutTitle: 'Sign in with Google',
      signedOutDesc: 'Sign in to browse your spaces and send messages to your engineering team.',
      signInBtn: 'Sign in with Google',
      signingIn: 'Signing in...',
      signOut: 'Sign out',
      authErrorNotice: 'Sign-in could not be completed. Please try again.',
      spacesLabel: 'Spaces',
      loadingSpaces: 'Loading spaces...',
      noSpaces: 'No spaces found.',
      selectSpacePrompt: 'Select a space to view messages.',
      refresh: 'Refresh',
      loadingMessages: 'Loading messages...',
      noMessages: 'No messages in this space yet.',
      messagePlaceholder: 'Type a message...',
      send: 'Send',
      sessionExpired: 'Your session expired. Please sign in again.',
      appNotFoundTitle: 'Google Chat app not configured',
      appNotFoundBody: 'Enable the Google Chat API and complete app setup in Google Cloud Console.',
      genericError: 'An error occurred while communicating with Google Chat.',
      confirmSendTitle: 'Confirm Message Send',
      confirmSendBody: 'Are you sure you want to post this message to the selected space?',
      confirmProceed: 'Send',
      confirmCancel: 'Cancel',
    },
    cta: {
      title: 'Ready to level up your engineering career with AI?',
      subtitle:
        'Follow on Telegram and Instagram for daily civil tips, site breakdowns, and practical AI guides.',
      telegramBtn: 't.me/AI_with_Zana',
      instagramBtn: '@eng.zana_',
    },
    footer: {
      copyright: '© 2026 Eng. Zana — All Rights Reserved.',
      tagline: 'Civil Engineering • University of Duhok • Kurdish & AI Content',
    },
    chatbot: {
      subtitle: "Eng. Zana's AI Assistant",
      clearChat: 'Clear chat',
      closeChat: 'Close chat',
      openChat: 'چات بوتی کوردی',
      modeAuto: 'Auto',
      welcome:
        'Hello! I am **چات بوتی کوردی**, Eng. Zana’s assistant. Ask me about the AI course, civil engineering, blockwork, concrete, or the Telegram channel (`t.me/AI_with_Zana`).',
      errorPrefix: 'Error:',
      retryHint: 'Please wait a moment and try again.',
      sourcesLabel: 'Sources',
      inputPlaceholder: 'Ask your question...',
      sendAria: 'Send message',
      quickReplies: [
        'How do I join the AI course?',
        'Share the Telegram link',
        'Explain the rebound hammer test',
        'About Eng. Zana',
      ],
    },
  },
};
