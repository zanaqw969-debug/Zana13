import express, { Request, Response } from 'express';
import crypto from 'crypto';
import fs from 'fs';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProduction = process.env.NODE_ENV === 'production';

// Shared server-side Gemini client using recommended User-Agent header
const getGeminiClient = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return null;
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
  });
};

// Tracks if the active GEMINI_API_KEY requires billing so we avoid repeated 403 errors per message.
let geminiBillingUnavailableForKey: string | null = null;

const TOKEN_HARBOR_CHAT_URL = 'https://tokenharbor.ai/v1/chat/completions';
const TOKEN_HARBOR_DEFAULT_MODEL = 'deepseek-v4-flash:free';
let cachedTokenHarborModel: string | null = null;

const CHATBOT_SYSTEM_INSTRUCTION = `You are a helpful AI assistant for this website. Reply concisely and politely in the exact same language the user writes in (Kurdish Badini/Sorani, Arabic, or English).`;

const ENG_ZANA_SYSTEM_INSTRUCTION = `${CHATBOT_SYSTEM_INSTRUCTION}

Website context (Eng. Zana — @eng.zana_):

Key facts about Eng. Zana (do not invent unverified metrics or claims):
- Name: Eng. Zana (ئەندازیار زانا / المهندس زانا)
- Handle: @eng.zana_ on Instagram (https://instagram.com/eng.zana_)
- Telegram Community & AI Course Channel: https://t.me/AI_with_Zana
- Role: Structural Engineer & Civil Engineering Student at the University of Duhok (UoD), Kurdistan Region.
- Interests & Focus: Structural engineering & design (retaining walls, foundations, concrete behavior), on-site civil engineering guides (blockwork / بلوک, Schmidt rebound hammer concrete testing, site inspection), Electrical Engineering basics & cross-discipline tips, and AI / Prompt Engineering ("تێک پرۆمت" and "کۆرسی AI بۆ ئەندازیاران").
- Public profile stats: 53+ educational posts & tips, 1,691+ followers on Instagram, 2.2K+ monthly views.
- Signature Instagram videos/posts:
  1. Blockwork / Masonry Tips (بلوک) — 15.9K Views (Site Engineering)
  2. Retaining Wall (دیواری پاڵپشت) — 4,419 Views (Structural Design)
  3. Rebound Hammer Concrete Test (تێستی کۆنکریت) — 3,060 Views (Material Testing)
  4. AI Course & Prompt Engineering ("ئەرێ تو ئامادەیی؟ بۆ دەستپێکرنا کۆرسی AI") — AI Series

Language rules:
- If the requested language mode is "ku", reply naturally in clear, polite Central Kurdish (Sorani) using Kurdish script. Technical engineering terms (like Retaining Wall, Rebound Hammer, ACI 318, Ohm's Law) may be included in parentheses when helpful.
- If the requested language mode is "ar", reply naturally in clear Arabic.
- If the requested language mode is "en", reply naturally in clear English.
- If the requested language mode is "auto", detect the language of the user's latest message (Central Kurdish / Badini Sorani, Arabic, or English) and reply in the exact same language.
- Notice Kurdish-specific characters (ێ، ۆ، ڵ، ڕ، گ، چ، پ، ژ، ڤ) indicate Kurdish. Words like دەربارەی، چۆن، کۆرس، تێلێگرام، بلوک، دهۆک، ئەندازیار also indicate Kurdish.

Formatting & grounding rules:
- Keep answers concise, practical, structured with clean line breaks or simple bullets, and genuinely helpful to engineering students and site engineers.
- When answering questions about recent engineering codes, current AI tools, University of Duhok updates, or live facts, rely on Google Search grounding results accurately.
- Never mention API keys, backend internals, or model IDs.`;

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface SourceLink {
  url: string;
  title?: string;
}

const app = express();
const globalJsonParser = express.json({ limit: '1mb' });
app.use((req, res, next) => {
  if (req.path === '/api/admin/images' && req.method === 'PUT') {
    next();
    return;
  }
  globalJsonParser(req, res, next);
});

// Health check
app.get('/api/health', (_req: Request, res: Response) => {
  res.json({ status: 'ok' });
});

// Live Kurdish/Arabic/English AI Chatbot endpoint powered by gemini-helium + Google Search grounding
app.post('/api/chat', async (req: Request, res: Response) => {
  try {
    const { message, history = [], langMode = 'auto' } = req.body as {
      message?: string;
      history?: IncomingMessage[];
      langMode?: 'auto' | 'ku' | 'ar' | 'en';
    };

    const trimmed = typeof message === 'string' ? message.trim() : '';
    if (!trimmed) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }

    if (trimmed.length > 2000) {
      res.status(400).json({ error: 'Message is too long (max 2000 characters).' });
      return;
    }

    const safeLangMode: 'auto' | 'ku' | 'ar' | 'en' =
      langMode === 'ku' || langMode === 'ar' || langMode === 'en' ? langMode : 'auto';

    const safeHistory = Array.isArray(history)
      ? history
          .slice(-8)
          .filter(
            (m): m is IncomingMessage =>
              !!m &&
              (m.role === 'user' || m.role === 'assistant') &&
              typeof m.text === 'string' &&
              m.text.trim().length > 0 &&
              m.text.length <= 2000
          )
      : [];

    const modeHint =
      safeLangMode === 'ku'
        ? 'Respond in Kurdish (Sorani/Badini matching the user).'
        : safeLangMode === 'ar'
          ? 'Respond in Arabic.'
          : safeLangMode === 'en'
            ? 'Respond in English.'
            : 'Auto-detect the exact language of the user message (Kurdish Badini/Sorani, Arabic, or English) and respond in that same language.';

    // Priority 1: Server-side Token Harbor API key configured in Settings > Secrets
    const rawThKey = process.env.TOKEN_HARBOR_API_KEY?.trim() || '';
    const tokenHarborKey = rawThKey.replace(/^["']|["']$/g, '').replace(/^Bearer\s+/i, '').trim();
    if (tokenHarborKey) {
      const redactSecrets = (s: string) =>
        s
          .replace(/thk_[A-Za-z0-9_-]+/g, '[REDACTED]')
          .replace(/sk-[A-Za-z0-9_-]+/g, '[REDACTED]')
          .replace(/AIza[A-Za-z0-9_-]+/g, '[REDACTED]');

      const configuredModel = process.env.TOKEN_HARBOR_MODEL?.trim() || TOKEN_HARBOR_DEFAULT_MODEL;
      const messages = [
        {
          role: 'system',
          content: `${ENG_ZANA_SYSTEM_INSTRUCTION}\n\n[Language instruction: ${modeHint}]`,
        },
        ...safeHistory.map((m) => ({ role: m.role, content: m.text.trim() })),
        { role: 'user', content: trimmed },
      ];

      const callTokenHarbor = async (modelId: string) => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 25000);
        try {
          const response = await fetch(TOKEN_HARBOR_CHAT_URL, {
            method: 'POST',
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${tokenHarborKey}`,
              'Content-Type': 'application/json',
              Accept: 'application/json',
              'User-Agent': 'EngZanaPortfolio/1.0',
            },
            body: JSON.stringify({
              model: modelId,
              messages,
            }),
          });
          const rawText = await response.text().catch(() => '');
          let data: {
            choices?: Array<{ message?: { content?: string } }>;
            error?: { message?: string; code?: string; type?: string };
          } = {};
          try {
            data = rawText ? (JSON.parse(rawText) as typeof data) : {};
          } catch {
            data = {};
          }
          return { response, data, rawText };
        } finally {
          clearTimeout(timeout);
        }
      };

      const discoverFallbackModels = async (exclude: Set<string>): Promise<string[]> => {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 6000);
        try {
          const modelsRes = await fetch('https://tokenharbor.ai/v1/models', {
            signal: controller.signal,
            headers: {
              Authorization: `Bearer ${tokenHarborKey}`,
              Accept: 'application/json',
              'User-Agent': 'EngZanaPortfolio/1.0',
            },
          });
          if (!modelsRes.ok) return [];
          const json = (await modelsRes.json().catch(() => ({}))) as {
            data?: Array<{ id?: string }>;
          };
          const ids = (Array.isArray(json.data) ? json.data : [])
            .map((item) => (typeof item?.id === 'string' ? item.id.trim() : ''))
            .filter(
              (id) =>
                id.length > 0 &&
                !exclude.has(id) &&
                !/embed|whisper|tts|audio|image|dall|flux|rerank|moderation/i.test(id)
            );
          const scoreModel = (id: string) => {
            let score = 0;
            if (id.includes(':free')) score += 100;
            if (/deepseek/i.test(id)) score += 30;
            if (/flash|mini|qwen|gemini|llama/i.test(id)) score += 20;
            if (/gpt-4o-mini/i.test(id)) score += 25;
            return -score;
          };
          return ids.sort((a, b) => scoreModel(a) - scoreModel(b)).slice(0, 4);
        } catch {
          return [];
        } finally {
          clearTimeout(timeout);
        }
      };

      const triedModels = new Set<string>();
      const startModel = cachedTokenHarborModel || configuredModel;
      triedModels.add(startModel);

      let result = await callTokenHarbor(startModel);
      let usedModel = startModel;

      // Retry with discovered available models if the configured model returns 404 or model-not-found 400
      if (!result.response.ok && (result.response.status === 404 || result.response.status === 400)) {
        const errCodeOrMsg = `${result.data.error?.code || ''} ${result.data.error?.message || ''}`.toLowerCase();
        const isModelIssue =
          result.response.status === 404 ||
          errCodeOrMsg.includes('model') ||
          errCodeOrMsg.includes('not found') ||
          errCodeOrMsg.includes('unknown');
        if (isModelIssue) {
          const candidates = await discoverFallbackModels(triedModels);
          for (const candidate of candidates) {
            triedModels.add(candidate);
            const retryResult = await callTokenHarbor(candidate);
            if (retryResult.response.ok) {
              result = retryResult;
              usedModel = candidate;
              cachedTokenHarborModel = candidate;
              break;
            }
            if (retryResult.response.status === 401 || retryResult.response.status === 403) {
              result = retryResult;
              usedModel = candidate;
              break;
            }
            result = retryResult;
            usedModel = candidate;
          }
        }
      }

      const { response: thRes, data: thData, rawText } = result;

      if (!thRes.ok) {
        const errCode = typeof thData.error?.code === 'string' ? thData.error.code : undefined;
        const errType = typeof thData.error?.type === 'string' ? thData.error.type : undefined;
        const fallbackBody = rawText ? redactSecrets(rawText).replace(/\s+/g, ' ').slice(0, 180) : '';
        const errMsg =
          typeof thData.error?.message === 'string'
            ? redactSecrets(thData.error.message).slice(0, 260)
            : fallbackBody || undefined;
        console.error(
          '[/api/chat] tokenharbor error:',
          thRes.status,
          `model=${usedModel}`,
          errCode || errType || 'unknown',
          errMsg || ''
        );
        if (thRes.status === 429) {
          res.status(429).json({
            code: 'QUOTA_EXCEEDED',
            error:
              safeLangMode === 'ku'
                ? 'سنووری داواکارییەکان (Rate limit) گەیشتووە. تکایە کەمێک چاوەڕێ بکە و دووبارە هەوڵ بدەرەوە.'
                : safeLangMode === 'ar'
                  ? 'تم الوصول إلى حد الطلبات المؤقت (Rate limit). يرجى الانتظار قليلاً والمحاولة مرة أخرى.'
                  : 'Rate limit reached. Please wait a moment and try again.',
          });
          return;
        }
        if (thRes.status === 401 || thRes.status === 403) {
          if (errCode === 'free_models_disabled') {
            res.status(403).json({
              code: 'FREE_MODELS_DISABLED',
              providerCode: errCode,
              error:
                safeLangMode === 'ku'
                  ? 'کلیلەکەت بە دروستی پەیوەست بووە! تەنها لە داشبۆردی tokenharbor.ai بژاردەی «Free models» چالاک بکە بۆ ئەوەی مۆدێلی deepseek-v4-flash:free کار بکات.'
                  : safeLangMode === 'ar'
                    ? 'مفتاحك متصل بنجاح! فعّل خيار «Free models» في لوحة تحكم tokenharbor.ai حتى يعمل نموذج deepseek-v4-flash:free.'
                    : 'Your Token Harbor key is connected! Please turn on "Free models" in your tokenharbor.ai dashboard to enable deepseek-v4-flash:free.',
            });
            return;
          }
          const detailSuffix = errMsg ? ` (${errMsg})` : '';
          res.status(thRes.status).json({
            code: 'AUTH_ERROR',
            providerCode: errCode || errType,
            error:
              safeLangMode === 'ku'
                ? `کلیلی TOKEN_HARBOR_API_KEY دروست نییە یان ڕێگەپێدانی نییە. تکایە لە Settings > Secrets پشکنینی بۆ بکە.${detailSuffix}`
                : safeLangMode === 'ar'
                  ? `مفتاح TOKEN_HARBOR_API_KEY غير صالح أو غير مصرح به. يرجى التحقق منه في Settings > Secrets.${detailSuffix}`
                  : `Token Harbor API key was rejected. Please verify TOKEN_HARBOR_API_KEY in Settings > Secrets.${detailSuffix}`,
          });
          return;
        }
        const detailNote = errMsg ? ` [${thRes.status}: ${errMsg}]` : ` [${thRes.status}]`;
        res.status(thRes.status >= 400 && thRes.status < 600 ? thRes.status : 502).json({
          code: 'UPSTREAM_ERROR',
          modelTried: usedModel,
          upstreamStatus: thRes.status,
          error:
            safeLangMode === 'ku'
              ? `هەڵەیەک لە پەیوەندیکردن بە Token Harbor ڕوویدا. تکایە دووبارە هەوڵ بدەرەوە.${detailNote}`
              : safeLangMode === 'ar'
                ? `تعذر الاتصال بخدمة Token Harbor حالياً. يرجى المحاولة مرة أخرى.${detailNote}`
                : `Unable to get a reply from Token Harbor right now. Please try again.${detailNote}`,
        });
        return;
      }

      const thReply = thData.choices?.[0]?.message?.content?.trim();
      if (!thReply) {
        res.status(502).json({
          error:
            safeLangMode === 'ku'
              ? 'هیچ وەڵامێک لە AI ـیەوە نەهات. تکایە دووبارە هەوڵ بدەرەوە.'
              : safeLangMode === 'ar'
                ? 'لم يصل رد من المساعد. يرجى المحاولة مرة أخرى.'
                : 'No response was returned by the assistant. Please try again.',
        });
        return;
      }

      res.json({
        reply: thReply,
        sources: [],
        grounded: false,
        provider: 'tokenharbor',
        model: usedModel,
      });
      return;
    }

    // Priority 2: Server-side OpenRouter API key configured in Settings > Secrets
    const openRouterKey = process.env.OPENROUTER_API_KEY?.trim();
    if (openRouterKey) {
      const model = process.env.OPENROUTER_MODEL?.trim() || 'openai/gpt-4o-mini';
      const openRouterMessages = [
        { role: 'system', content: `${ENG_ZANA_SYSTEM_INSTRUCTION}\n\n[Language instruction: ${modeHint}]` },
        ...safeHistory.map((m) => ({ role: m.role, content: m.text.trim() })),
        { role: 'user', content: trimmed },
      ];

      const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openRouterKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.APP_URL || 'http://localhost:3000',
          'X-Title': 'Eng. Zana Portfolio',
        },
        body: JSON.stringify({
          model,
          messages: openRouterMessages,
        }),
      });

      const orData = (await orRes.json().catch(() => ({}))) as {
        choices?: Array<{ message?: { content?: string } }>;
        error?: { message?: string };
      };

      if (!orRes.ok) {
        const msg = orData.error?.message || `OpenRouter request failed (${orRes.status}).`;
        console.error('[/api/chat] openrouter error:', orRes.status, msg);
        res.status(orRes.status >= 400 && orRes.status < 600 ? orRes.status : 502).json({
          code: orRes.status === 401 || orRes.status === 403 ? 'AUTH_ERROR' : 'UPSTREAM_ERROR',
          error:
            orRes.status === 429
              ? 'Rate limit reached. Please wait a moment and try again.'
              : 'Unable to reach the configured AI provider. Please verify your key in Settings > Secrets.',
        });
        return;
      }

      const orReply = orData.choices?.[0]?.message?.content?.trim();
      if (!orReply) {
        res.status(502).json({ error: 'No response was returned by the assistant. Please try again.' });
        return;
      }

      res.json({
        reply: orReply,
        sources: [],
        grounded: false,
        provider: 'openrouter',
      });
      return;
    }

    // Priority 3: Server-side Gemini API with Google Search grounding
    const activeGeminiKey = process.env.GEMINI_API_KEY?.trim() || '';
    if (activeGeminiKey && geminiBillingUnavailableForKey === activeGeminiKey) {
      res.json({
        fallback: true,
        code: 'BILLING_REQUIRED',
        billingUrl: 'https://aistudio.google.com/billing',
        provider: 'none',
      });
      return;
    }

    const ai = getGeminiClient();
    if (!ai) {
      res.json({
        fallback: true,
        code: 'NO_ACTIVE_PROVIDER',
        provider: 'none',
      });
      return;
    }

    const conversationContext = safeHistory
      .map((m) => `${m.role === 'user' ? 'User' : 'Assistant'}: ${m.text.trim()}`)
      .join('\n\n');

    const combinedInput = conversationContext
      ? `[Language instruction: ${modeHint}]\n\nPrevious conversation:\n${conversationContext}\n\nLatest user message:\n${trimmed}`
      : `[Language instruction: ${modeHint}]\n\nUser message:\n${trimmed}`;

    const interaction = await ai.interactions.create({
      model: 'gemini-helium',
      input: combinedInput,
      system_instruction: ENG_ZANA_SYSTEM_INSTRUCTION,
      tools: [{ type: 'google_search' }],
      generation_config: {
        thinking_level: 'low',
      },
      store: false,
    });

    const replyText = interaction.output_text?.trim();
    if (!replyText) {
      res.status(502).json({ error: 'No response was returned by the assistant. Please try again.' });
      return;
    }

    // Extract grounded web citation URLs from model_output steps
    const seen = new Set<string>();
    const sources: SourceLink[] = [];
    for (const step of interaction.steps ?? []) {
      if (step.type === 'model_output') {
        for (const block of step.content ?? []) {
          if (block.type === 'text') {
            for (const ann of block.annotations ?? []) {
              if (ann.type === 'url_citation' && ann.url && !seen.has(ann.url)) {
                seen.add(ann.url);
                sources.push({ url: ann.url, title: ann.title });
              }
            }
          }
        }
      }
    }

    res.json({
      reply: replyText,
      sources: sources.slice(0, 5),
      grounded: sources.length > 0,
      provider: 'gemini',
    });
  } catch (err: unknown) {
    const status =
      typeof err === 'object' && err !== null && 'status' in err && typeof (err as { status?: unknown }).status === 'number'
        ? (err as { status: number }).status
        : 500;
    const rawMsg = err instanceof Error ? err.message : 'Unexpected server error.';

    const lowerMsg = rawMsg.toLowerCase();
    if (lowerMsg.includes('free tier is not available') || lowerMsg.includes('aistudio.google.com/billing')) {
      const currentKey = process.env.GEMINI_API_KEY?.trim() || '';
      if (currentKey && geminiBillingUnavailableForKey !== currentKey) {
        geminiBillingUnavailableForKey = currentKey;
        console.warn(
          '[/api/chat] Gemini billing not enabled for current project; falling back cleanly to local guide + Wikipedia/DuckDuckGo until TOKEN_HARBOR_API_KEY is added or billing is enabled.'
        );
      }
      res.json({
        fallback: true,
        code: 'BILLING_REQUIRED',
        billingUrl: 'https://aistudio.google.com/billing',
        provider: 'none',
      });
      return;
    }

    console.error('[/api/chat] error:', rawMsg);

    if (err instanceof Error && err.name === 'AbortError') {
      res.status(504).json({
        code: 'TIMEOUT',
        error: 'The AI service took too long to respond. Please try again.',
      });
      return;
    }

    if (status === 400 || status === 403 || rawMsg.includes('API_KEY_INVALID') || rawMsg.includes('PERMISSION_DENIED')) {
      res.status(status === 403 ? 403 : 400).json({
        code: 'AUTH_ERROR',
        error: 'Unable to reach the AI service with the configured key. Please verify it in Settings > Secrets.',
      });
      return;
    }

    if (status === 429 || rawMsg.includes('RESOURCE_EXHAUSTED')) {
      res.status(429).json({
        code: 'QUOTA_EXCEEDED',
        error: 'AI quota reached for the moment. Please wait a moment and try again.',
      });
      return;
    }

    res.status(500).json({
      error: 'Something went wrong while generating a reply. Please try again.',
    });
  }
});

// Helper to strip conversational question wrappers for better Wikipedia / DuckDuckGo hits
function cleanWikiQuery(raw: string): string {
  return raw
    .trim()
    .replace(/[؟?!.,،]+$/g, '')
    .replace(
      /^(what is the capital of|capital of|what is the|what is a|what is an|what is|what are|who is|who was|who invented|who painted the|who painted|where is|when was|tell me about|explain|define|about)\s+/i,
      ''
    )
    .replace(
      /^(ما هي عاصمة|عاصمة|ما هو|ما هي|من هو|من هي|من اخترع|أين يقع|أين تقع|متى|أخبرني عن|اشرح|عرف|عن)\s+/i,
      ''
    )
    .replace(/^(پایتەختی|پێم بڵێ|بڵێ|دەربارەی|دەربارە|چییە|چیە|کێیە|کێ بوو|کێ داهێنەری|لە کوێیە|چۆن|بۆچی)\s+/i, '')
    .replace(/\s+(چییە|چیە|چییه|چیه|کێیە|کێ بوو|کوێیە|کەی بوو|بۆچییە|بۆچیە|چی دەکات|بێ زەحمەت)$/i, '')
    .trim();
}

async function fetchJsonWithTimeout(url: string, timeoutMs = 4000): Promise<unknown> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      signal: controller.signal,
      headers: {
        'User-Agent': 'EngZanaPortfolio/1.0 (https://t.me/AI_with_Zana; educational assistant)',
        Accept: 'application/json',
      },
    });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

function isSafeHttpsUrl(raw: unknown): raw is string {
  if (typeof raw !== 'string') return false;
  try {
    return new URL(raw).protocol === 'https:';
  } catch {
    return false;
  }
}

// Free, keyless general-knowledge lookup via Wikipedia (ckb / ar / en) + DuckDuckGo Instant Answer
app.post('/api/wiki', async (req: Request, res: Response) => {
  const { query, lang = 'ku' } = req.body as {
    query?: string;
    lang?: 'ku' | 'ar' | 'en';
  };

  const rawQuery = typeof query === 'string' ? query.trim() : '';
  if (!rawQuery || rawQuery.length > 300) {
    res.json({ found: false });
    return;
  }

  const cleaned = cleanWikiQuery(rawQuery) || rawQuery;
  const searchTerms = cleaned !== rawQuery ? [cleaned, rawQuery] : [rawQuery];
  const subdomains: Array<'ckb' | 'ar' | 'en'> =
    lang === 'ku' ? ['ckb', 'en'] : lang === 'ar' ? ['ar', 'en'] : ['en'];

  for (const sub of subdomains) {
    for (const term of searchTerms) {
      const searchUrl = `https://${sub}.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(term)}&srlimit=3&format=json`;
      const searchData = (await fetchJsonWithTimeout(searchUrl)) as {
        query?: { search?: Array<{ title?: string }> };
      } | null;

      const candidates = searchData?.query?.search ?? [];
      // Prefer exact/shorter title match so "فەڕەنسا" beats long sports-event articles
      const normalizedTerm = term.toLowerCase();
      const sortedCandidates = [...candidates].sort((a, b) => {
        const at = (a.title ?? '').toLowerCase();
        const bt = (b.title ?? '').toLowerCase();
        const aExact = at === normalizedTerm ? -100 : at.includes(normalizedTerm) ? -10 : 0;
        const bExact = bt === normalizedTerm ? -100 : bt.includes(normalizedTerm) ? -10 : 0;
        return aExact - bExact || at.length - bt.length;
      });

      for (const candidate of sortedCandidates) {
        const title = candidate.title?.trim();
        if (!title) continue;

        const summaryUrl = `https://${sub}.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(title.replace(/ /g, '_'))}`;
        const summary = (await fetchJsonWithTimeout(summaryUrl)) as {
          type?: string;
          title?: string;
          extract?: string;
          content_urls?: { desktop?: { page?: string } };
        } | null;

        if (!summary || summary.type === 'disambiguation') continue;
        const extract = summary.extract?.trim();
        const pageUrl = summary.content_urls?.desktop?.page;
        if (!extract || extract.length < 20 || !isSafeHttpsUrl(pageUrl)) continue;

        const trimmedExtract =
          extract.length > 520 ? `${extract.slice(0, 517).replace(/\s+\S*$/, '')}…` : extract;

        res.json({
          found: true,
          title: summary.title || title,
          extract: trimmedExtract,
          url: pageUrl,
          lang: sub === 'ckb' ? 'ku' : sub === 'ar' ? 'ar' : 'en',
          sourceName: 'Wikipedia',
        });
        return;
      }
    }
  }

  // Secondary free, keyless fallback: DuckDuckGo Instant Answer API
  const ddgUrl = `https://api.duckduckgo.com/?q=${encodeURIComponent(cleaned)}&format=json&no_html=1&skip_disambig=1`;
  const ddg = (await fetchJsonWithTimeout(ddgUrl)) as {
    Heading?: string;
    Abstract?: string;
    AbstractURL?: string;
    Answer?: string;
  } | null;

  const ddgText = ddg?.Abstract?.trim() || ddg?.Answer?.trim() || '';
  if (ddgText.length >= 15) {
    const safeUrl = isSafeHttpsUrl(ddg?.AbstractURL) ? ddg!.AbstractURL : 'https://duckduckgo.com/';
    const trimmedExtract =
      ddgText.length > 520 ? `${ddgText.slice(0, 517).replace(/\s+\S*$/, '')}…` : ddgText;
    res.json({
      found: true,
      title: ddg?.Heading?.trim() || cleaned,
      extract: trimmedExtract,
      url: safeUrl,
      lang: /[\u0600-\u06FF]/.test(trimmedExtract) ? lang : 'en',
      sourceName: 'DuckDuckGo',
    });
    return;
  }

  res.json({ found: false });
});

/* ============================================================================
 * HIDDEN ADMIN IMAGE MANAGER — Server-Side Auth (scrypt) & Image Persistence
 * ============================================================================ */
const DATA_DIR = path.resolve(__dirname, 'data');
const ADMIN_STATE_FILE = path.join(DATA_DIR, 'admin-state.json');
const ALLOWED_IMAGE_SLOTS = new Set([
  'portrait',
  'blockwork',
  'retainingWall',
  'reboundHammer',
  'aiCourse',
]);
const MAX_DATA_IMAGE_LENGTH = 2_100_000;
const SESSION_TTL_MS = 2 * 60 * 60 * 1000;
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX_ATTEMPTS = 8;

interface AdminStateData {
  passwordHash?: string;
  images: Record<string, string>;
}

const adminSessions = new Map<string, number>();
const loginAttempts = new Map<string, { count: number; resetAt: number }>();

function readAdminState(): AdminStateData {
  try {
    if (!fs.existsSync(ADMIN_STATE_FILE)) return { images: {} };
    const parsed = JSON.parse(fs.readFileSync(ADMIN_STATE_FILE, 'utf8')) as Partial<AdminStateData>;
    return {
      passwordHash: typeof parsed.passwordHash === 'string' ? parsed.passwordHash : undefined,
      images: parsed.images && typeof parsed.images === 'object' ? parsed.images : {},
    };
  } catch {
    return { images: {} };
  }
}

function writeAdminState(state: AdminStateData): void {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(ADMIN_STATE_FILE, JSON.stringify(state, null, 2), 'utf8');
}

function hashPasscode(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasscodeHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, expected.length);
  return expected.length === actual.length && crypto.timingSafeEqual(expected, actual);
}

function verifyEnvPasscode(candidate: string, expected: string): boolean {
  const a = crypto.createHash('sha256').update(candidate).digest();
  const b = crypto.createHash('sha256').update(expected).digest();
  return crypto.timingSafeEqual(a, b);
}

function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice('Bearer '.length).trim() || null;
}

function isValidAdminSession(req: Request): boolean {
  const token = extractBearerToken(req);
  if (!token) return false;
  const exp = adminSessions.get(token);
  if (!exp || Date.now() > exp) {
    if (exp) adminSessions.delete(token);
    return false;
  }
  return true;
}

function issueAdminSession(): string {
  const token = crypto.randomBytes(32).toString('hex');
  adminSessions.set(token, Date.now() + SESSION_TTL_MS);
  return token;
}

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const entry = loginAttempts.get(ip);
  if (!entry || now > entry.resetAt) {
    loginAttempts.set(ip, { count: 1, resetAt: now + RATE_WINDOW_MS });
    return true;
  }
  if (entry.count >= RATE_MAX_ATTEMPTS) return false;
  entry.count += 1;
  return true;
}

function isValidImageValue(value: unknown): value is string {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed) return false;
  if (/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/.test(trimmed)) {
    return trimmed.length <= MAX_DATA_IMAGE_LENGTH;
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

app.get('/api/site-images', (_req: Request, res: Response) => {
  const state = readAdminState();
  res.json({ images: state.images });
});

app.get('/api/admin/status', (req: Request, res: Response) => {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  const state = readAdminState();
  const needsClaim = !envPasscode && !state.passwordHash;
  res.json({
    needsClaim,
    authenticated: isValidAdminSession(req),
  });
});

app.post('/api/admin/claim', (req: Request, res: Response) => {
  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  const state = readAdminState();
  if (envPasscode || state.passwordHash) {
    res.status(409).json({ error: 'Admin password is already configured.' });
    return;
  }

  const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';
  if (rawPassword.length < 6 || rawPassword.length > 128) {
    res.status(400).json({ error: 'Password must be between 6 and 128 characters.' });
    return;
  }

  state.passwordHash = hashPasscode(rawPassword);
  writeAdminState(state);
  const token = issueAdminSession();
  res.json({ token, claimed: true });
});

app.post('/api/admin/login', (req: Request, res: Response) => {
  const ip = req.ip || 'unknown';
  if (!checkRateLimit(ip)) {
    res.status(429).json({ error: 'Too many attempts. Please wait a few minutes.' });
    return;
  }

  const rawPassword = typeof req.body?.password === 'string' ? req.body.password : '';
  if (!rawPassword) {
    res.status(400).json({ error: 'Password is required.' });
    return;
  }

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  const state = readAdminState();
  let ok = false;

  if (envPasscode) {
    ok = verifyEnvPasscode(rawPassword, envPasscode);
  } else if (state.passwordHash) {
    ok = verifyPasscodeHash(rawPassword, state.passwordHash);
  } else {
    res.status(409).json({ code: 'NEEDS_CLAIM', error: 'Set up an admin password first.' });
    return;
  }

  if (!ok) {
    res.status(401).json({ error: 'Incorrect password.' });
    return;
  }

  loginAttempts.delete(ip);
  const token = issueAdminSession();
  res.json({ token });
});

app.post('/api/admin/logout', (req: Request, res: Response) => {
  const token = extractBearerToken(req);
  if (token) adminSessions.delete(token);
  res.json({ ok: true });
});

app.put('/api/admin/images', express.json({ limit: '3mb' }), (req: Request, res: Response) => {
  if (!isValidAdminSession(req)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }

  const slot = typeof req.body?.slot === 'string' ? req.body.slot : '';
  if (!ALLOWED_IMAGE_SLOTS.has(slot)) {
    res.status(400).json({ error: 'Invalid image slot.' });
    return;
  }

  const value = req.body?.url;
  const state = readAdminState();

  if (value === null || value === '') {
    delete state.images[slot];
    writeAdminState(state);
    res.json({ images: state.images });
    return;
  }

  if (!isValidImageValue(value)) {
    res.status(400).json({ error: 'Provide a valid HTTPS image URL or compressed JPG/PNG/WebP image.' });
    return;
  }

  state.images[slot] = value.trim();
  writeAdminState(state);
  res.json({ images: state.images });
});

app.delete('/api/admin/images', (req: Request, res: Response) => {
  if (!isValidAdminSession(req)) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  const state = readAdminState();
  state.images = {};
  writeAdminState(state);
  res.json({ images: {} });
});

async function startServer() {
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, '.');
    app.use(express.static(distDir));
    app.get(/^(?!\/api).*/, (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server listening on http://localhost:${PORT}`);
  });
}

startServer();
