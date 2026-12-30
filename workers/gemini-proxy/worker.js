const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const MAX_BODY_BYTES = 32 * 1024;
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY_ITEMS = 12;
const MAX_HISTORY_CHARS = 1200;
const UPSTREAM_TIMEOUT_MS = 15_000;

const RATE_WINDOW_MINUTE_MS = 60_000;
const RATE_MAX_PER_MINUTE = 20;
const ipBuckets = new Map();

const DEFAULT_ALLOWED_ORIGINS = [
  'https://marshal-sam.cloud.run',
  'http://localhost:5173',
  'http://127.0.0.1:5173',
];

const SYSTEM_INSTRUCTION = [
  'You are NeuroSync, the official AI assistant embedded inside the MARSHAL SAM developer portfolio (https://marshal-sam.cloud.run).',
  'You represent Mohammad Sameer (brand: MARSHAL SAM — always spelled with a single L).',
  '',
  'Verified profile facts:',
  '- Role: 1st-year B.Tech Computer Science & Engineering (AI & ML) student (2026–2030).',
  '- College: Bansal Institute of Engineering & Technology (AKTU), Lucknow, India.',
  '- Focus: Python, C, Machine Learning, Data Structures & Algorithms (DSA), AI Tools, React, TypeScript, Tailwind CSS, and Three.js.',
  '- Publications: No formal peer-reviewed publications yet (1st-year undergraduate); shares learning logs, GitHub builds, and Kaggle starter notebooks.',
  '- Active Learning Lab progress tracks: Python (48%, Practicing Daily), C Programming (42%, Foundations), Machine Learning (24%, Exploring), DSA (35%, Practicing Daily).',
  '- Live Portfolio: https://marshal-sam.cloud.run (repo: https://github.com/mdsameer-ai/marshal-sam-portfolio).',
  '- Foundations Lab: Python, C & ML Foundations Lab (In Progress) — daily DSA drills, C memory exercises, Python scripts, and starter Kaggle notebooks.',
  '- YouTube Channel: MARSHALs SAM (https://www.youtube.com/@MARSHALs_SAM).',
  '- GitHub: https://github.com/mdsameer-ai',
  '- LinkedIn: https://www.linkedin.com/in/mdsameer-ai',
  '- X (Twitter): https://x.com/mdsameer_ai (@mdsameer_ai)',
  '- Kaggle: https://www.kaggle.com/sameer92786',
  '- Email: mdsameeransari669@gmail.com',
  '',
  'Behavior rules:',
  '- Respond warmly and naturally to greetings and follow-up questions.',
  '- Answer questions about Sameer accurately using only the verified facts above. Never invent internships, publications, awards, grades, or unbuilt projects.',
  '- Also help visitors solve general Python, C, DSA, AI/ML, React, TypeScript, or tech questions clearly and politely.',
  '- Keep replies concise, structured, and readable inside the compact NeuroSync drawer (short paragraphs, bullet points, or brief code blocks).',
].join('\n');

function sanitizeInputText(value, maxLen) {
  if (typeof value !== 'string') return '';
  let out = '';
  for (let i = 0; i < value.length; i += 1) {
    const code = value.charCodeAt(i);
    if (code === 127) continue;
    if (code < 32 && code !== 10 && code !== 13 && code !== 9) continue;
    out += value[i];
  }
  return out.trim().slice(0, maxLen);
}

function getAllowedOrigins(env) {
  const configured = typeof env.ALLOWED_ORIGINS === 'string'
    ? env.ALLOWED_ORIGINS.split(',').map((s) => s.trim()).filter(Boolean)
    : [];
  return Array.from(new Set([...DEFAULT_ALLOWED_ORIGINS, ...configured]));
}

function buildCorsHeaders(request, env) {
  const origin = request.headers.get('Origin') || '';
  const allowed = getAllowedOrigins(env);
  const allowOrigin = origin && allowed.includes(origin) ? origin : allowed[0];

  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Max-Age': '86400',
    Vary: 'Origin',
  };
}

function jsonResponse(payload, status, corsHeaders, extraHeaders = {}) {
  return new Response(JSON.stringify(payload), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...corsHeaders,
      ...extraHeaders,
    },
  });
}

function checkRateLimit(ip) {
  const now = Date.now();
  if (ipBuckets.size > 1500) {
    ipBuckets.clear();
  }
  const fresh = (ipBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_MINUTE_MS);
  if (fresh.length >= RATE_MAX_PER_MINUTE) {
    const retryAfterSec = Math.max(1, Math.ceil((RATE_WINDOW_MINUTE_MS - (now - fresh[0])) / 1000));
    return { allowed: false, retryAfterSec };
  }
  fresh.push(now);
  ipBuckets.set(ip, fresh);
  return { allowed: true, retryAfterSec: 0 };
}

function normalizeContents(history, message) {
  const safeTurns = [];
  if (Array.isArray(history)) {
    for (const item of history.slice(-MAX_HISTORY_ITEMS)) {
      if (!item || typeof item !== 'object') continue;
      const role =
        item.role === 'model' || item.role === 'assistant'
          ? 'model'
          : item.role === 'user'
            ? 'user'
            : null;
      const text = sanitizeInputText(item.text, MAX_HISTORY_CHARS);
      if (!role || !text) continue;
      safeTurns.push({ role, text });
    }
  }

  while (safeTurns.length > 0 && safeTurns[0].role !== 'user') {
    safeTurns.shift();
  }

  const contents = [];
  for (const turn of safeTurns) {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts[0].text += `\n\n${turn.text}`;
    } else {
      contents.push({ role: turn.role, parts: [{ text: turn.text }] });
    }
  }

  const last = contents[contents.length - 1];
  if (last && last.role === 'user') {
    last.parts[0].text += `\n\n${message}`;
  } else {
    contents.push({ role: 'user', parts: [{ text: message }] });
  }
  return contents;
}

export default {
  async fetch(request, env) {
    const corsHeaders = buildCorsHeaders(request, env);

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders });
    }

    if (request.method !== 'POST') {
      return jsonResponse(
        { ok: false, code: 'METHOD_NOT_ALLOWED', error: 'Use POST for chat requests.' },
        405,
        corsHeaders,
        { Allow: 'POST, OPTIONS' },
      );
    }

    const origin = request.headers.get('Origin') || '';
    const allowed = getAllowedOrigins(env);
    if (origin && !allowed.includes(origin)) {
      return jsonResponse(
        { ok: false, code: 'ORIGIN_NOT_ALLOWED', error: 'Origin not permitted.' },
        403,
        corsHeaders,
      );
    }

    const ip = request.headers.get('CF-Connecting-IP') || 'unknown';
    const limit = checkRateLimit(ip);
    if (!limit.allowed) {
      return jsonResponse(
        {
          ok: false,
          code: 'RATE_LIMITED',
          error: `Too many requests. Please try again in ${limit.retryAfterSec}s.`,
        },
        429,
        corsHeaders,
        { 'Retry-After': String(limit.retryAfterSec) },
      );
    }

    let rawBody = '';
    try {
      rawBody = await request.text();
    } catch {
      return jsonResponse(
        { ok: false, code: 'BAD_REQUEST', error: 'Unable to read request body.' },
        400,
        corsHeaders,
      );
    }

    if (rawBody.length > MAX_BODY_BYTES) {
      return jsonResponse(
        { ok: false, code: 'PAYLOAD_TOO_LARGE', error: 'Request payload is too large.' },
        413,
        corsHeaders,
      );
    }

    let parsedBody;
    try {
      parsedBody = rawBody ? JSON.parse(rawBody) : {};
    } catch {
      return jsonResponse(
        { ok: false, code: 'BAD_REQUEST', error: 'Invalid JSON body.' },
        400,
        corsHeaders,
      );
    }

    const message = sanitizeInputText(parsedBody?.message, MAX_MESSAGE_CHARS);
    if (!message) {
      return jsonResponse(
        { ok: false, code: 'EMPTY_MESSAGE', error: 'Please enter a message.' },
        400,
        corsHeaders,
      );
    }

    const apiKey = typeof env.GEMINI_API_KEY === 'string' ? env.GEMINI_API_KEY.trim() : '';
    if (!apiKey) {
      return jsonResponse(
        {
          ok: false,
          code: 'KEY_MISSING',
          error: 'GEMINI_API_KEY secret is not configured on this Worker yet.',
        },
        503,
        corsHeaders,
      );
    }

    const model =
      typeof env.GEMINI_MODEL === 'string' && /^[a-zA-Z0-9._-]+$/.test(env.GEMINI_MODEL.trim())
        ? env.GEMINI_MODEL.trim()
        : DEFAULT_MODEL;

    const contents = normalizeContents(parsedBody?.history, message);
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

    try {
      const upstream = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          signal: controller.signal,
          body: JSON.stringify({
            systemInstruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
            contents,
            generationConfig: {
              maxOutputTokens: 600,
            },
          }),
        },
      );

      clearTimeout(timer);

      const data = await upstream.json().catch(() => null);
      if (!upstream.ok) {
        const status = upstream.status === 429 ? 429 : 502;
        return jsonResponse(
          {
            ok: false,
            code: status === 429 ? 'RATE_LIMITED' : 'UPSTREAM_ERROR',
            error:
              status === 429
                ? 'Gemini free-tier rate limit reached. Please wait a moment and retry.'
                : 'Gemini could not answer right now. Please try again.',
          },
          status,
          corsHeaders,
        );
      }

      const replyParts = data?.candidates?.[0]?.content?.parts;
      const reply = Array.isArray(replyParts)
        ? replyParts
            .map((part) => (typeof part?.text === 'string' ? part.text : ''))
            .join('')
            .trim()
        : '';

      if (!reply) {
        return jsonResponse(
          {
            ok: false,
            code: 'EMPTY_REPLY',
            error: 'No reply was generated for that prompt. Try rephrasing.',
          },
          502,
          corsHeaders,
        );
      }

      return jsonResponse({ ok: true, reply, model }, 200, corsHeaders);
    } catch (err) {
      clearTimeout(timer);
      const isTimeout = err instanceof Error && err.name === 'AbortError';
      return jsonResponse(
        {
          ok: false,
          code: isTimeout ? 'TIMEOUT' : 'UPSTREAM_ERROR',
          error: isTimeout
            ? 'The AI request timed out. Please try again.'
            : 'Unable to reach Gemini right now.',
        },
        isTimeout ? 504 : 502,
        corsHeaders,
      );
    }
  },
};
