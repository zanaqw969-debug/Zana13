export type Lang = 'ku' | 'ar' | 'en';
export type ChatLangMode = 'auto' | Lang;

const KURDISH_UNIQUE_CHARS = /[ێۆڵڕگچپژڤھ]/;
const KURDISH_KEYWORDS = [
  'ئەندازیار',
  'زانا',
  'کۆرس',
  'تێلێگرام',
  'دەربارەی',
  'چۆن',
  'سڵاو',
  'بلوک',
  'کۆنکریت',
  'تێستی',
  'دهۆک',
  'کوردی',
  'فێرکاری',
  'پرۆمت',
  'دیواری',
  'دەستپێبکەم',
  'بەشداربە',
];

const ARABIC_SCRIPT = /[\u0600-\u06FF]/;

/**
 * Detects whether a user message is Central Kurdish (Sorani), Arabic, or English.
 */
export function detectLanguage(text: string): Lang {
  const normalized = text.trim();
  if (!normalized) {
    return 'ku';
  }

  if (KURDISH_UNIQUE_CHARS.test(normalized)) {
    return 'ku';
  }

  const lower = normalized.toLowerCase();
  if (KURDISH_KEYWORDS.some((kw) => lower.includes(kw))) {
    return 'ku';
  }

  if (ARABIC_SCRIPT.test(normalized)) {
    return 'ar';
  }

  return 'en';
}

/**
 * Returns HTML dir attribute for a language.
 */
export function getDirection(lang: Lang): 'rtl' | 'ltr' {
  return lang === 'en' ? 'ltr' : 'rtl';
}

/**
 * Returns valid html lang attribute.
 */
export function getHtmlLang(lang: Lang): string {
  if (lang === 'ku') return 'ckb';
  return lang;
}

/**
 * Validates that a citation URL uses http or https before rendering as an anchor.
 */
export function isSafeHttpUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

/**
 * Extracts a short readable domain label from a URL for grounded source citations.
 */
export function formatSourceDomain(rawUrl: string): string {
  try {
    const parsed = new URL(rawUrl);
    return parsed.hostname.replace(/^www\./, '');
  } catch {
    return rawUrl;
  }
}

/**
 * Formats a timestamp string concisely in HH:MM format.
 */
export function formatChatTime(date: Date = new Date()): string {
  const hours = String(date.getHours()).padStart(2, '0');
  const minutes = String(date.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

/**
 * Resolves the effective display language when a user sends a chat message.
 */
export function resolveReplyLanguage(mode: ChatLangMode, message: string): Lang {
  return mode === 'auto' ? detectLanguage(message) : mode;
}
