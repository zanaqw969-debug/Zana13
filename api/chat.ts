import { GoogleGenAI } from '@google/genai';

interface VercelReq {
  method?: string;
  body?: unknown;
  headers?: Record<string, string | string[] | undefined>;
}

interface VercelRes {
  status: (code: number) => VercelRes;
  json: (data: unknown) => void;
  end?: () => void;
  setHeader: (name: string, value: string) => void;
}

const DEFAULT_ALLOWED_ORIGINS = [
  'https://zanaqw969-debug.github.io',
  'http://localhost:3000',
  'http://localhost:5173',
];

function applyCors(req: VercelReq, res: VercelRes): void {
  const originHeader = req.headers?.origin;
  const origin = Array.isArray(originHeader) ? originHeader[0] : originHeader;
  const extraOrigin = process.env.ALLOWED_ORIGIN?.trim();
  const allowed = extraOrigin ? [...DEFAULT_ALLOWED_ORIGINS, extraOrigin] : DEFAULT_ALLOWED_ORIGINS;
  if (origin && allowed.includes(origin)) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

interface IncomingMessage {
  role: 'user' | 'assistant';
  text: string;
}

interface SourceLink {
  url: string;
  title?: string;
}

const TOKEN_HARBOR_CHAT_URL = 'https://tokenharbor.ai/v1/chat/completions';
const TOKEN_HARBOR_DEFAULT_MODEL = 'deepseek-v4-flash:free';
let cachedTokenHarborModel: string | null = null;

const ENG_ZANA_SYSTEM_INSTRUCTION = `You are a helpful AI assistant for this website. Reply concisely and politely in the exact same language the user writes in (Kurdish Badini/Sorani, Arabic, or English).

Website context (Eng. Zana — @eng.zana_):
- Name: Eng. Zana (ئەندازیار زانا / المهندس زانا)
- Handle: @eng.zana_ on Instagram (https://instagram.com/eng.zana_)
- Telegram Community & AI Course Channel: https://t.me/AI_with_Zana
- Role: Structural Engineer & Civil Engineering Student at the University of Duhok (UoD), Kurdistan Region.
- Focus: Structural engineering & design (retaining walls, foundations, concrete behavior), on-site civil guides (blockwork / بلوک, Schmidt rebound hammer testing, site inspection), electrical basics & MEP coordination, and AI / Prompt Engineering ("تێک پرۆمت" and "کۆرسی AI بۆ ئەندازیاران").
- Public profile stats: 53+ educational posts & tips, 1,691+ Instagram followers, 2.2K+ monthly views.

Language rules:
- If mode is "ku", reply naturally in clear Central Kurdish (Sorani) using Kurdish script.
- If mode is "ar", reply naturally in clear Arabic.
- If mode is "en", reply naturally in clear English.
- If mode is "auto", detect the language of the latest user message (Kurdish, Arabic, or English) and reply in that exact language.
- Never mention API keys, backend internals, or model IDs.`;

function parseBody(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) {
    return raw as Record<string, unknown>;
  }
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return {};
    }
  }
  return {};
}

function redactSecrets(text: string): string {
  return text
    .replace(/thk_[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(/sk-[A-Za-z0-9_-]+/g, '[REDACTED]')
    .replace(/AIza[A-Za-z0-9_-]+/g, '[REDACTED]');
}

export default async function handler(req: VercelReq, res: VercelRes): Promise<void> {
  applyCors(req, res);
  if (req.method === 'OPTIONS') {
    res.status(204);
    if (res.end) res.end();
    else res.json({});
    return;
  }
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST, OPTIONS');
    res.status(405).json({ error: 'Method not allowed' });
    return;
  }

  try {
    const body = parseBody(req.body);
    const trimmed = typeof body.message === 'string' ? body.message.trim() : '';
    if (!trimmed) {
      res.status(400).json({ error: 'Message text is required.' });
      return;
    }
    if (trimmed.length > 2000) {
      res.status(400).json({ error: 'Message is too long (max 2000 characters).' });
      return;
    }

    const rawMode = body.langMode;
    const safeLangMode: 'auto' | 'ku' | 'ar' | 'en' =
      rawMode === 'ku' || rawMode === 'ar' || rawMode === 'en' ? rawMode : 'auto';

    const safeHistory = Array.isArray(body.history)
      ? body.history
          .slice(-8)
          .filter(
            (m): m is IncomingMessage =>
              !!m &&
              typeof m === 'object' &&
              ((m as IncomingMessage).role === 'user' || (m as IncomingMessage).role === 'assistant') &&
              typeof (m as IncomingMessage).text === 'string' &&
              (m as IncomingMessage).text.trim().length > 0 &&
              (m as IncomingMessage).text.length <= 2000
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

    // Priority 1: Token Harbor API key from Vercel Environment Variables
    const rawThKey = process.env.TOKEN_HARBOR_API_KEY?.trim() || '';
    const tokenHarborKey = rawThKey.replace(/^["']|["']$/g, '').replace(/^Bearer\s+/i, '').trim();
    if (tokenHarborKey) {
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
            body: JSON.stringify({ model: modelId, messages }),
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
        const fallbackBody = rawText ? redactSecrets(rawText).replace(/\s+/g, ' ').slice(0, 180) : '';
        const errMsg =
          typeof thData.error?.message === 'string'
            ? redactSecrets(thData.error.message).slice(0, 260)
            : fallbackBody || undefined;
        console.error('[/api/chat] tokenharbor error:', thRes.status, `model=${usedModel}`, errCode || 'unknown', errMsg || '');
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
              error:
                safeLangMode === 'ku'
                  ? 'کلیلەکەت بە دروستی پەیوەست بووە! تەنها لە داشبۆردی tokenharbor.ai بژاردەی «Free models» چالاک بکە.'
                  : safeLangMode === 'ar'
                    ? 'مفتاحك متصل بنجاح! فعّل خيار «Free models» في لوحة تحكم tokenharbor.ai.'
                    : 'Your Token Harbor key is connected! Turn on "Free models" in your tokenharbor.ai dashboard.',
            });
            return;
          }
          res.status(thRes.status).json({
            code: 'AUTH_ERROR',
            error:
              safeLangMode === 'ku'
                ? 'کلیلی TOKEN_HARBOR_API_KEY دروست نییە یان ڕێگەپێدانی نییە. تکایە لە Vercel Environment Variables پشکنینی بۆ بکە.'
                : safeLangMode === 'ar'
                  ? 'مفتاح TOKEN_HARBOR_API_KEY غير صالح. يرجى التحقق منه في إعدادات Vercel Environment Variables.'
                  : 'Token Harbor API key was rejected. Verify TOKEN_HARBOR_API_KEY in Vercel Environment Variables.',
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
        res.status(502).json({ error: 'No response was returned by the assistant. Please try again.' });
        return;
      }

      res.status(200).json({ reply: thReply, sources: [], grounded: false, provider: 'tokenharbor', model: usedModel });
      return;
    }

    // Priority 2: OpenRouter API key from Vercel Environment Variables
    const openRouterKey = process.env.OPENROUTER_API_KEY?.trim() || '';
    if (openRouterKey) {
      const model = process.env.OPENROUTER_MODEL?.trim() || 'openai/gpt-4o-mini';
      const orRes = await fetch('https://openrouter.ai/api/v1/chat/completions', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${openRouterKey}`,
          'Content-Type': 'application/json',
          'HTTP-Referer': process.env.APP_URL || 'https://eng-zana.vercel.app',
          'X-Title': 'Eng. Zana Portfolio',
        },
        body: JSON.stringify({
          model,
          messages: [
            { role: 'system', content: `${ENG_ZANA_SYSTEM_INSTRUCTION}\n\n[Language instruction: ${modeHint}]` },
            ...safeHistory.map((m) => ({ role: m.role, content: m.text.trim() })),
            { role: 'user', content: trimmed },
          ],
        }),
      });

      const orData = (await orRes.json().catch(() => ({}))) as {
        choices?: Array<{ message?: { content?: string } }>;
      };

      if (!orRes.ok) {
        res.status(orRes.status >= 400 && orRes.status < 600 ? orRes.status : 502).json({
          code: orRes.status === 401 || orRes.status === 403 ? 'AUTH_ERROR' : 'UPSTREAM_ERROR',
          error:
            orRes.status === 429
              ? 'Rate limit reached. Please wait a moment and try again.'
              : 'Unable to reach the configured AI provider. Verify OPENROUTER_API_KEY in Vercel Environment Variables.',
        });
        return;
      }

      const orReply = orData.choices?.[0]?.message?.content?.trim();
      if (!orReply) {
        res.status(502).json({ error: 'No response was returned by the assistant. Please try again.' });
        return;
      }

      res.status(200).json({ reply: orReply, sources: [], grounded: false, provider: 'openrouter' });
      return;
    }

    // Priority 3: Gemini API key from Vercel Environment Variables
    const geminiKey = process.env.GEMINI_API_KEY?.trim() || '';
    if (!geminiKey) {
      res.status(200).json({ fallback: true, code: 'NO_ACTIVE_PROVIDER', provider: 'none' });
      return;
    }

    const ai = new GoogleGenAI({
      apiKey: geminiKey,
      httpOptions: { headers: { 'User-Agent': 'aistudio-build' } },
    });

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
      generation_config: { thinking_level: 'low' },
      store: false,
    });

    const replyText = interaction.output_text?.trim();
    if (!replyText) {
      res.status(502).json({ error: 'No response was returned by the assistant. Please try again.' });
      return;
    }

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

    res.status(200).json({
      reply: replyText,
      sources: sources.slice(0, 5),
      grounded: sources.length > 0,
      provider: 'gemini',
    });
  } catch (err: unknown) {
    const rawMsg = err instanceof Error ? redactSecrets(err.message) : 'Unexpected server error.';
    if (
      rawMsg.toLowerCase().includes('free tier is not available') ||
      rawMsg.toLowerCase().includes('aistudio.google.com/billing')
    ) {
      res.status(200).json({
        fallback: true,
        code: 'BILLING_REQUIRED',
        billingUrl: 'https://aistudio.google.com/billing',
        provider: 'none',
      });
      return;
    }
    console.error('[/api/chat] error:', rawMsg);
    if (err instanceof Error && err.name === 'AbortError') {
      res.status(504).json({ code: 'TIMEOUT', error: 'The AI service took too long to respond. Please try again.' });
      return;
    }
    res.status(500).json({ error: 'Something went wrong while generating a reply. Please try again.' });
  }
}
