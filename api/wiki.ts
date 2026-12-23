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

function parseBody(raw: unknown): Record<string, unknown> {
  if (raw && typeof raw === 'object' && !Array.isArray(raw)) return raw as Record<string, unknown>;
  if (typeof raw === 'string') {
    try {
      const parsed = JSON.parse(raw) as unknown;
      if (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) return parsed as Record<string, unknown>;
    } catch {
      return {};
    }
  }
  return {};
}

function cleanWikiQuery(raw: string): string {
  return raw
    .trim()
    .replace(/[؟?!.,،]+$/g, '')
    .replace(
      /^(what is the capital of|capital of|what is the|what is a|what is an|what is|what are|who is|who was|who invented|who painted the|who painted|where is|when was|tell me about|explain|define|about)\s+/i,
      ''
    )
    .replace(/^(ما هي عاصمة|عاصمة|ما هو|ما هي|من هو|من هي|من اخترع|أين يقع|أين تقع|متى|أخبرني عن|اشرح|عرف|عن)\s+/i, '')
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

  const body = parseBody(req.body);
  const rawQuery = typeof body.query === 'string' ? body.query.trim() : '';
  const lang: 'ku' | 'ar' | 'en' = body.lang === 'ar' || body.lang === 'en' ? body.lang : 'ku';

  if (!rawQuery || rawQuery.length > 300) {
    res.status(200).json({ found: false });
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

        res.status(200).json({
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
    res.status(200).json({
      found: true,
      title: ddg?.Heading?.trim() || cleaned,
      extract: trimmedExtract,
      url: safeUrl,
      lang: /[\u0600-\u06FF]/.test(trimmedExtract) ? lang : 'en',
      sourceName: 'DuckDuckGo',
    });
    return;
  }

  res.status(200).json({ found: false });
}
