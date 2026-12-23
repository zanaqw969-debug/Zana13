import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Check, Copy, ExternalLink, Mic, MicOff, Send, Trash2, X } from 'lucide-react';
import type { TranslationPack } from '../data/translations';
import type { ExtraTranslations } from '../data/extraTranslations';
import {
  formatChatTime,
  formatSourceDomain,
  isSafeHttpUrl,
  resolveReplyLanguage,
  type ChatLangMode,
  type Lang,
} from '../utils/i18nHelpers';
import { generateLocalReply } from '../utils/chatbotEngine';
import { KurdistanFlag } from './BrandIcons';

const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
export const CHAT_API_ENDPOINT = `${API_BASE_URL}/api/chat`;
export const WIKI_API_ENDPOINT = `${API_BASE_URL}/api/wiki`;

interface SourceLink {
  url: string;
  title?: string;
}

interface ChatEntry {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  lang: Lang;
  sources?: SourceLink[];
  isError?: boolean;
  actionUrl?: string;
  actionLabel?: string;
  isLocalGuide?: boolean;
  isWikipedia?: boolean;
  sourceName?: string;
}

interface KurdishChatbotProps {
  uiLang: Lang;
  t: TranslationPack;
  extra: Pick<
    ExtraTranslations,
    'copiedToast' | 'copyMessage' | 'voiceStart' | 'voiceListening' | 'voiceUnsupported'
  >;
  onToast: (message: string, tone?: 'success' | 'info') => void;
}

const MODE_OPTIONS: Array<{ code: ChatLangMode; label: string }> = [
  { code: 'auto', label: 'Auto' },
  { code: 'ku', label: 'کوردی' },
  { code: 'ar', label: 'العربية' },
  { code: 'en', label: 'English' },
];

/**
 * Safe React rich-text formatter (zero dangerouslySetInnerHTML):
 * parses **bold** segments and clickable https:// URLs.
 */
function renderSafeRichText(text: string): ReactNode {
  const tokenRegex = /(\*\*[^*\n]+\*\*|https?:\/\/[^\s<>)\]]+)/g;
  const parts = text.split(tokenRegex);
  return parts.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="font-bold">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (/^https?:\/\//.test(part)) {
      const cleaned = part.replace(/[.,،!?;:)]+$/, '');
      const trailing = part.slice(cleaned.length);
      if (isSafeHttpUrl(cleaned)) {
        return (
          <span key={idx}>
            <a
              href={cleaned}
              target="_blank"
              rel="noopener noreferrer"
              dir="ltr"
              className="underline decoration-[#00F5D4]/60 text-[#6A1B9A] dark:text-[#00F5D4] hover:opacity-80 break-all"
            >
              {cleaned.replace(/^https?:\/\/(www\.)?/, '')}
            </a>
            {trailing}
          </span>
        );
      }
    }
    return <span key={idx}>{part}</span>;
  });
}

type SpeechRecognitionCtor = new () => {
  lang: string;
  interimResults: boolean;
  maxAlternatives: number;
  onresult: ((event: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void) | null;
  onerror: (() => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
};

export function KurdishChatbot({ uiLang, t, extra, onToast }: KurdishChatbotProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [langMode, setLangMode] = useState<ChatLangMode>('auto');
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [copiedMsgId, setCopiedMsgId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatEntry[]>(() => [
    {
      id: 'welcome',
      role: 'assistant',
      text: t.chatbot.welcome,
      timestamp: formatChatTime(),
      lang: uiLang,
    },
  ]);

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const recognitionRef = useRef<InstanceType<SpeechRecognitionCtor> | null>(null);

  useEffect(() => {
    setMessages((prev) =>
      prev.length === 1 && prev[0].id === 'welcome'
        ? [{ ...prev[0], text: t.chatbot.welcome, lang: uiLang }]
        : prev
    );
  }, [t.chatbot.welcome, uiLang]);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
      const timer = window.setTimeout(() => inputRef.current?.focus(), 120);
      return () => window.clearTimeout(timer);
    }
  }, [isOpen, messages, isLoading]);

  useEffect(() => {
    return () => {
      recognitionRef.current?.stop();
    };
  }, []);

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedMsgId(id);
      onToast(extra.copiedToast, 'success');
      window.setTimeout(() => setCopiedMsgId((prev) => (prev === id ? null : prev)), 1800);
    } catch {
      setCopiedMsgId(null);
    }
  };

  const handleToggleVoice = () => {
    if (isListening) {
      recognitionRef.current?.stop();
      setIsListening(false);
      return;
    }

    const win = window as unknown as {
      SpeechRecognition?: SpeechRecognitionCtor;
      webkitSpeechRecognition?: SpeechRecognitionCtor;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      onToast(extra.voiceUnsupported, 'info');
      return;
    }

    try {
      const recognition = new SpeechRec();
      recognition.lang = uiLang === 'ar' ? 'ar-IQ' : uiLang === 'ku' ? 'ckb-IQ' : 'en-US';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;
      recognition.onresult = (event) => {
        const transcript = event.results?.[0]?.[0]?.transcript;
        if (transcript) {
          setInput((prev) => (prev ? `${prev} ${transcript}` : transcript));
        }
      };
      recognition.onerror = () => {
        setIsListening(false);
        onToast(extra.voiceUnsupported, 'info');
      };
      recognition.onend = () => {
        setIsListening(false);
      };
      recognitionRef.current = recognition;
      setIsListening(true);
      recognition.start();
    } catch {
      setIsListening(false);
      onToast(extra.voiceUnsupported, 'info');
    }
  };

  const sendMessage = async (rawText: string) => {
    const trimmed = rawText.trim();
    if (!trimmed || isLoading) return;

    const detectedLang = resolveReplyLanguage(langMode, trimmed);
    const userMsg: ChatEntry = {
      id: `u-${Date.now()}`,
      role: 'user',
      text: trimmed,
      timestamp: formatChatTime(),
      lang: detectedLang,
    };

    const historySnapshot = messages
      .filter((m) => m.id !== 'welcome' && !m.isError)
      .slice(-8)
      .map((m) => ({ role: m.role, text: m.text }));

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch(CHAT_API_ENDPOINT, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: trimmed,
          history: historySnapshot,
          langMode,
        }),
      });

      const data = await response.json().catch(() => ({}));

      if (!response.ok || typeof data.reply !== 'string') {
        const isStaticHostNoApi =
          (response.status === 404 || response.status === 405) && !data.code;
        if (
          data.code === 'BILLING_REQUIRED' ||
          data.code === 'NO_ACTIVE_PROVIDER' ||
          isStaticHostNoApi
        ) {
          const local = generateLocalReply(trimmed, langMode);
          if (local.topic !== 'fallback') {
            setMessages((prev) => [
              ...prev,
              {
                id: `loc-${Date.now()}`,
                role: 'assistant',
                text: local.text,
                timestamp: formatChatTime(),
                lang: local.lang,
                isLocalGuide: true,
              },
            ]);
            return;
          }

          try {
            const wikiRes = await fetch(WIKI_API_ENDPOINT, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ query: trimmed, lang: local.lang }),
            });
            const wikiData = (await wikiRes.json().catch(() => ({}))) as {
              found?: boolean;
              title?: string;
              extract?: string;
              url?: string;
              lang?: Lang;
              sourceName?: string;
            };

            const wikiExtract =
              typeof wikiData.extract === 'string' ? wikiData.extract.trim() : '';
            const wikiUrl =
              typeof wikiData.url === 'string' && isSafeHttpUrl(wikiData.url)
                ? wikiData.url
                : null;
            const sourceLabel = wikiData.sourceName?.trim() || 'Wikipedia';

            if (wikiRes.ok && wikiData.found && wikiExtract.length > 0 && wikiUrl) {
              const titleLine = wikiData.title?.trim() ? `${wikiData.title.trim()}\n\n` : '';
              setMessages((prev) => [
                ...prev,
                {
                  id: `wiki-${Date.now()}`,
                  role: 'assistant',
                  text: `${titleLine}${wikiExtract}`,
                  timestamp: formatChatTime(),
                  lang: wikiData.lang ?? local.lang,
                  sources: [{ url: wikiUrl, title: wikiData.title || sourceLabel }],
                  isWikipedia: true,
                  sourceName: sourceLabel,
                },
              ]);
              return;
            }
          } catch {
            // Fall through to helpful local fallback text if Wikipedia lookup fails
          }

          setMessages((prev) => [
            ...prev,
            {
              id: `loc-${Date.now()}`,
              role: 'assistant',
              text: local.text,
              timestamp: formatChatTime(),
              lang: local.lang,
              isLocalGuide: true,
            },
          ]);
          return;
        }

        const errMsg =
          typeof data.error === 'string' && data.error.trim().length > 0
            ? data.error
            : t.chatbot.retryHint;
        const safeActionUrl =
          typeof data.billingUrl === 'string' && isSafeHttpUrl(data.billingUrl)
            ? data.billingUrl
            : undefined;
        setMessages((prev) => [
          ...prev,
          {
            id: `err-${Date.now()}`,
            role: 'assistant',
            text: `${t.chatbot.errorPrefix} ${errMsg}`,
            timestamp: formatChatTime(),
            lang: uiLang,
            isError: true,
            actionUrl: safeActionUrl,
            actionLabel: safeActionUrl ? 'aistudio.google.com/billing' : undefined,
          },
        ]);
        return;
      }

      const validSources: SourceLink[] = Array.isArray(data.sources)
        ? data.sources.filter(
            (s: unknown): s is SourceLink =>
              typeof s === 'object' &&
              s !== null &&
              'url' in s &&
              typeof (s as SourceLink).url === 'string' &&
              isSafeHttpUrl((s as SourceLink).url)
          )
        : [];

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: 'assistant',
          text: data.reply,
          timestamp: formatChatTime(),
          lang: detectedLang,
          sources: validSources,
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'assistant',
          text: `${t.chatbot.errorPrefix} ${t.chatbot.retryHint}`,
          timestamp: formatChatTime(),
          lang: uiLang,
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleClear = () => {
    setMessages([
      {
        id: 'welcome',
        role: 'assistant',
        text: t.chatbot.welcome,
        timestamp: formatChatTime(),
        lang: uiLang,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  const isRtl = uiLang !== 'en';
  const positionClass = isRtl ? 'left-4 sm:left-6' : 'right-4 sm:right-6';

  return (
    <div className={`fixed bottom-4 sm:bottom-6 ${positionClass} z-50 flex flex-col items-end`}>
      {/* Chat Window with smooth spring open + ambient glow */}
      {isOpen && (
        <div
          role="dialog"
          aria-label="چات بوتی کوردی"
          className="chat-spring-in mb-3 w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[76vh] rounded-3xl overflow-hidden flex flex-col bg-white/95 dark:bg-[#0E0C22]/94 backdrop-blur-2xl border border-black/12 dark:border-[#9D4EDD]/45 shadow-[0_24px_60px_-15px_rgba(123,44,191,0.45),0_0_28px_-8px_rgba(0,245,212,0.22)]"
        >
          {/* Header with Kurdistan Flag SVG */}
          <div className="px-4 py-3.5 bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#26114D] dark:to-[#13112D] border-b border-white/15 flex items-center justify-between gap-3 text-white shrink-0">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="relative flex items-center">
                <KurdistanFlag className="w-8 h-5 rounded-[4px]" />
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-sm font-bold leading-tight truncate">چات بوتی کوردی</h3>
                  <span
                    className="w-2 h-2 rounded-full bg-emerald-400 shrink-0 shadow-[0_0_8px_#34d399]"
                    aria-hidden="true"
                  />
                </div>
                <p className="text-[11px] text-white/80 truncate">{t.chatbot.subtitle}</p>
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={handleClear}
                aria-label={t.chatbot.clearChat}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
              >
                <Trash2 className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={() => setIsOpen(false)}
                aria-label={t.chatbot.closeChat}
                className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Language mode pills inside chat */}
          <div className="px-3.5 py-2 border-b border-black/8 dark:border-white/8 bg-black/[0.02] dark:bg-white/[0.02] flex items-center gap-1.5 shrink-0">
            {MODE_OPTIONS.map((opt) => (
              <button
                key={opt.code}
                type="button"
                onClick={() => setLangMode(opt.code)}
                aria-pressed={langMode === opt.code}
                className={`px-2.5 py-1 rounded-full text-[11px] font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                  langMode === opt.code
                    ? 'bg-[#6A1B9A] dark:bg-[#9D4EDD] text-white'
                    : 'text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/5 dark:hover:bg-white/8'
                }`}
              >
                {opt.code === 'auto' ? t.chatbot.modeAuto : opt.label}
              </button>
            ))}
          </div>

          {/* Messages Feed */}
          <div className="flex-1 overflow-y-auto px-3.5 py-4 space-y-3.5">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              const msgDir = msg.lang === 'en' ? 'ltr' : 'rtl';
              const isCopied = copiedMsgId === msg.id;

              return (
                <div
                  key={msg.id}
                  className={`group flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                >
                  <div className={`relative max-w-[88%] flex items-end gap-1.5 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}>
                    <div
                      dir={msgDir}
                      className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed whitespace-pre-wrap break-words ${
                        isUser
                          ? 'bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] text-white rounded-be-sm'
                          : msg.isError
                            ? 'bg-red-500/10 border border-red-500/30 text-red-700 dark:text-red-200 rounded-bs-sm'
                            : 'bg-black/[0.045] dark:bg-white/[0.06] border border-black/8 dark:border-white/10 text-[#12121A] dark:text-[#EFEBF8] rounded-bs-sm'
                      }`}
                    >
                      {isUser ? msg.text : renderSafeRichText(msg.text)}

                      {msg.actionUrl && msg.actionLabel && (
                        <div className="mt-2 pt-2 border-t border-red-500/20">
                          <a
                            href={msg.actionUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            dir="ltr"
                            className="inline-flex items-center gap-1.5 text-xs font-semibold underline hover:opacity-80"
                          >
                            <span>{msg.actionLabel}</span>
                            <ExternalLink className="w-3 h-3 shrink-0" />
                          </a>
                        </div>
                      )}

                      {msg.sources && msg.sources.length > 0 && (
                        <div
                          dir={msgDir}
                          className="mt-2.5 pt-2 border-t border-black/10 dark:border-white/10 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px]"
                        >
                          <span className="font-semibold opacity-75">{t.chatbot.sourcesLabel}:</span>
                          {msg.sources.map((src) => (
                            <a
                              key={src.url}
                              href={src.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 text-[#6A1B9A] dark:text-[#00F5D4] hover:underline"
                            >
                              <span className="max-w-[140px] truncate">
                                {src.title || formatSourceDomain(src.url)}
                              </span>
                              <ExternalLink className="w-2.5 h-2.5 shrink-0" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>

                    {!isUser && (
                      <button
                        type="button"
                        onClick={() => void handleCopyMessage(msg.id, msg.text)}
                        aria-label={extra.copyMessage}
                        title={extra.copyMessage}
                        className="opacity-0 group-hover:opacity-100 focus:opacity-100 transition-opacity w-7 h-7 rounded-lg flex items-center justify-center text-[#4B5563] dark:text-[#A8A2C5] hover:bg-black/6 dark:hover:bg-white/10 hover:text-[#6A1B9A] dark:hover:text-[#00F5D4] shrink-0 cursor-pointer"
                      >
                        {isCopied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    )}
                  </div>

                  <span className="mt-1 px-1 text-[10px] font-mono-tabular text-[#4B5563]/80 dark:text-[#A8A2C5]/70">
                    {msg.timestamp}
                    {msg.isWikipedia
                      ? ` · ${msg.sourceName || 'Wikipedia'}`
                      : msg.isLocalGuide
                        ? msg.lang === 'ku'
                          ? ' · ڕێنمایی ناوخۆیی'
                          : msg.lang === 'ar'
                            ? ' · الدليل المحلي'
                            : ' · Local guide'
                        : ''}
                  </span>
                </div>
              );
            })}

            {isLoading && (
              <div className="flex items-start" role="status" aria-live="polite">
                <div
                  dir={isRtl ? 'rtl' : 'ltr'}
                  className="rounded-2xl px-3.5 py-2.5 bg-black/[0.045] dark:bg-white/[0.06] border border-black/8 dark:border-white/10 flex items-center gap-2 text-xs text-[#4B5563] dark:text-[#A8A2C5]"
                >
                  <span className="flex items-center gap-1" aria-hidden="true">
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-[#6A1B9A] dark:bg-[#00F5D4]" />
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-[#6A1B9A] dark:bg-[#00F5D4]" />
                    <span className="typing-dot w-1.5 h-1.5 rounded-full bg-[#6A1B9A] dark:bg-[#00F5D4]" />
                  </span>
                  <span>
                    {uiLang === 'ku' ? 'دەنووسێت...' : uiLang === 'ar' ? 'يكتب...' : 'typing...'}
                  </span>
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {/* Quick-Reply Suggestion Chips */}
          <div className="px-3 py-2 border-t border-black/6 dark:border-white/8 flex flex-wrap items-center gap-1.5 shrink-0">
            {t.chatbot.quickReplies.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isLoading}
                onClick={() => void sendMessage(chip)}
                className="px-2.5 py-1 rounded-full text-[11px] font-medium whitespace-nowrap shrink-0 border border-[#6A1B9A]/20 dark:border-[#9D4EDD]/35 bg-[#6A1B9A]/8 dark:bg-[#9D4EDD]/12 text-[#6A1B9A] dark:text-[#E5D4FF] hover:bg-[#6A1B9A]/15 dark:hover:bg-[#9D4EDD]/22 transition-colors cursor-pointer disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input Bar with Voice / Mic Button */}
          <form
            onSubmit={handleSubmit}
            className="p-3 border-t border-black/8 dark:border-white/10 bg-white/80 dark:bg-[#0A0814]/90 flex items-center gap-2 shrink-0"
          >
            <button
              type="button"
              onClick={handleToggleVoice}
              aria-label={isListening ? extra.voiceListening : extra.voiceStart}
              title={isListening ? extra.voiceListening : extra.voiceStart}
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-all cursor-pointer border ${
                isListening
                  ? 'bg-red-500/15 border-red-500/45 text-red-500 animate-pulse'
                  : 'bg-black/[0.035] dark:bg-white/[0.06] border-black/10 dark:border-white/12 text-[#4B5563] dark:text-[#A8A2C5] hover:text-[#6A1B9A] dark:hover:text-[#00F5D4]'
              }`}
            >
              {isListening ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
            </button>
            <input
              ref={inputRef}
              type="text"
              dir={
                input.trim()
                  ? resolveReplyLanguage(langMode, input) === 'en'
                    ? 'ltr'
                    : 'rtl'
                  : isRtl
                    ? 'rtl'
                    : 'ltr'
              }
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={isListening ? extra.voiceListening : t.chatbot.inputPlaceholder}
              disabled={isLoading}
              className="flex-1 px-3.5 py-2.5 rounded-xl text-sm bg-black/[0.035] dark:bg-white/[0.05] border border-black/10 dark:border-white/12 text-[#12121A] dark:text-white placeholder:text-[#4B5563]/70 dark:placeholder:text-[#A8A2C5]/60 focus:outline-none focus:ring-2 focus:ring-[#9D4EDD]"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              aria-label={t.chatbot.sendAria}
              className="w-10 h-10 rounded-xl flex items-center justify-center text-white bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] disabled:opacity-45 cursor-pointer shrink-0 hover:opacity-95 transition-opacity"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Toggle Button with Kurdistan Flag + Explicit Label */}
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        aria-label={isOpen ? t.chatbot.closeChat : t.chatbot.openChat}
        aria-expanded={isOpen}
        className={`chat-fab-pulse flex items-center gap-2 px-3.5 py-2 sm:px-4 sm:py-2.5 rounded-full bg-gradient-to-r from-[#6A1B9A] to-[#3F51B5] dark:from-[#7B2CBF] dark:to-[#9D4EDD] text-white border border-white/25 shadow-xl shadow-[#7B2CBF]/35 hover:scale-[1.03] active:scale-[0.98] transition-transform cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#00F5D4] ${
          isOpen ? 'opacity-95' : ''
        }`}
      >
        <KurdistanFlag className="w-7 h-4.5 rounded-[3px]" />
        <span className="text-sm font-bold whitespace-nowrap">چات بوتی کوردی</span>
      </button>
    </div>
  );
}
