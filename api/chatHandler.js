import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const PORTFOLIO_JSON_PATH = path.join(__dirname, '..', 'src', 'data', 'portfolioData.json');

const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const MAX_BODY_BYTES = 32 * 1024;
const MAX_MESSAGE_CHARS = 1000;
const MAX_HISTORY_ITEMS = 12;
const MAX_HISTORY_CHARS = 1200;
const UPSTREAM_TIMEOUT_MS = 15_000;

const RATE_WINDOW_MINUTE_MS = 60_000;
const RATE_MAX_PER_MINUTE = 20;
const RATE_WINDOW_HOUR_MS = 60 * 60_000;
const RATE_MAX_PER_HOUR = 60;
const MAX_TRACKED_IPS = 2000;

const ipBuckets = new Map();

function loadPortfolioSnapshot() {
  try {
    const raw = fs.readFileSync(PORTFOLIO_JSON_PATH, 'utf8');
    return JSON.parse(raw);
  } catch {
    return null;
  }
}

function buildSystemInstruction() {
  const data = loadPortfolioSnapshot();
  const skillsSummary = Array.isArray(data?.skills)
    ? data.skills.map((s) => `${s.name} (${s.stage})`).join(', ')
    : 'Python, C, Machine Learning, DSA, AI Tools, React, TypeScript, Three.js, Tailwind CSS, Git & GitHub, Kaggle, Google Cloud Run';

  const projectsSummary = Array.isArray(data?.projects)
    ? data.projects
        .map(
          (p) =>
            `- ${p.title} [${p.status}, ${p.category}]: ${p.summary}${p.demoUrl ? ` (Live: ${p.demoUrl})` : ''}${p.githubUrl ? ` (Repo: ${p.githubUrl})` : ''}`,
        )
        .join('\n')
    : '- MARSHAL SAM — AI-Native Bento Portfolio (https://marshal-sam.cloud.run)\n- Python, C & ML Foundations Lab (In Progress)';

  const socialsSummary = Array.isArray(data?.socialLinks)
    ? data.socialLinks.map((s) => `- ${s.label}: ${s.handle} (${s.url})`).join('\n')
    : [
        '- X (Twitter): @mdsameer_ai (https://x.com/mdsameer_ai)',
        '- LinkedIn: mdsameer-ai (https://www.linkedin.com/in/mdsameer-ai)',
        '- GitHub: mdsameer-ai (https://github.com/mdsameer-ai)',
        '- YouTube: MARSHALs SAM (https://www.youtube.com/@MARSHALs_SAM)',
        '- Kaggle: sameer92786 (https://www.kaggle.com/sameer92786)',
        '- Email: mdsameeransari669@gmail.com (mailto:mdsameeransari669@gmail.com)',
      ].join('\n');

  return [
    'You are NeuroSync, the official AI assistant embedded inside the MARSHAL SAM developer portfolio (https://marshal-sam.cloud.run).',
    'You represent Mohammad Sameer (brand: MARSHAL SAM — always spelled with a single L).',
    '',
    'Verified profile facts:',
    '- Role: 1st-year B.Tech Computer Science & Engineering (AI & ML) student (2026–2030).',
    '- College: Bansal Institute of Engineering & Technology (AKTU), Lucknow, India.',
    '- Focus: Python, C, Machine Learning, Data Structures & Algorithms (DSA), AI Tools, React, TypeScript, and Three.js.',
    '- Publications: No formal peer-reviewed publications yet (1st-year undergraduate); shares learning logs, GitHub builds, and Kaggle starter notebooks.',
    '- YouTube Channel: MARSHALs SAM (https://www.youtube.com/@MARSHALs_SAM).',
    `- Skills & honest learning stages: ${skillsSummary}.`,
    '- Active Learning Lab progress tracks: Python (48%, Practicing Daily), C Programming (42%, Foundations), Machine Learning (24%, Exploring), DSA (35%, Practicing Daily).',
    '',
    'Projects:',
    projectsSummary,
    '',
    'Verified contact links:',
    socialsSummary,
    '',
    'Behavior rules:',
    '- Respond warmly and naturally to greetings ("Hi", "Hello", etc.) and follow-up questions.',
    '- Answer questions about Sameer accurately using only the facts above. Never invent internships, publications, awards, grades, or unbuilt projects.',
    '- Also help visitors solve general programming, Python, C, DSA, AI/ML, React, TypeScript, or tech questions clearly and politely.',
    '- Keep responses concise, structured, and easy to read inside the compact NeuroSync drawer (prefer short paragraphs, bullet points, or brief code snippets).',
  ].join('\n');
}

const SYSTEM_INSTRUCTION = buildSystemInstruction();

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

function getClientIp(req) {
  const forwarded = req.headers['x-forwarded-for'];
  if (typeof forwarded === 'string' && forwarded.trim()) {
    return forwarded.split(',')[0].trim();
  }
  return req.socket?.remoteAddress || 'unknown';
}

function checkRateLimit(ip) {
  const now = Date.now();
  if (ipBuckets.size > MAX_TRACKED_IPS) {
    for (const [key, timestamps] of ipBuckets.entries()) {
      const fresh = timestamps.filter((ts) => now - ts < RATE_WINDOW_HOUR_MS);
      if (fresh.length === 0) ipBuckets.delete(key);
      else ipBuckets.set(key, fresh);
    }
    if (ipBuckets.size > MAX_TRACKED_IPS) {
      ipBuckets.clear();
    }
  }

  const recent = (ipBuckets.get(ip) || []).filter((ts) => now - ts < RATE_WINDOW_HOUR_MS);
  const lastMinute = recent.filter((ts) => now - ts < RATE_WINDOW_MINUTE_MS);

  if (lastMinute.length >= RATE_MAX_PER_MINUTE) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((RATE_WINDOW_MINUTE_MS - (now - lastMinute[0])) / 1000),
    );
    ipBuckets.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }

  if (recent.length >= RATE_MAX_PER_HOUR) {
    const retryAfterSec = Math.max(
      1,
      Math.ceil((RATE_WINDOW_HOUR_MS - (now - recent[0])) / 1000),
    );
    ipBuckets.set(ip, recent);
    return { allowed: false, retryAfterSec };
  }

  recent.push(now);
  ipBuckets.set(ip, recent);
  return { allowed: true, retryAfterSec: 0 };
}

function sendJson(res, status, payload, securityHeaders = {}, extraHeaders = {}) {
  const body = JSON.stringify(payload);
  res.writeHead(status, {
    ...securityHeaders,
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...extraHeaders,
  });
  res.end(body);
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];

    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > MAX_BODY_BYTES) {
        reject(Object.assign(new Error('Payload too large'), { status: 413 }));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });

    req.on('end', () => {
      try {
        const text = Buffer.concat(chunks).toString('utf8');
        resolve(text ? JSON.parse(text) : {});
      } catch {
        reject(Object.assign(new Error('Invalid JSON body'), { status: 400 }));
      }
    });

    req.on('error', () => {
      reject(Object.assign(new Error('Request stream error'), { status: 400 }));
    });
  });
}

function normalizeContents(history, message) {
  const safeTurns = [];
  if (Array.isArray(history)) {
    const slice = history.slice(-MAX_HISTORY_ITEMS);
    for (const item of slice) {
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

  // Gemini expects conversation history to start with a user turn.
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

export async function handleChatRequest(req, res, securityHeaders = {}) {
  if (req.method !== 'POST') {
    sendJson(
      res,
      405,
      { ok: false, code: 'METHOD_NOT_ALLOWED', error: 'Use POST /api/chat.' },
      securityHeaders,
      { Allow: 'POST' },
    );
    return;
  }

  const ip = getClientIp(req);
  const limit = checkRateLimit(ip);
  if (!limit.allowed) {
    sendJson(
      res,
      429,
      {
        ok: false,
        code: 'RATE_LIMITED',
        error: `Too many requests. Please try again in ${limit.retryAfterSec}s.`,
      },
      securityHeaders,
      { 'Retry-After': String(limit.retryAfterSec) },
    );
    return;
  }

  let parsedBody;
  try {
    parsedBody = await readJsonBody(req);
  } catch (err) {
    const status = err?.status || 400;
    sendJson(
      res,
      status,
      {
        ok: false,
        code: status === 413 ? 'PAYLOAD_TOO_LARGE' : 'BAD_REQUEST',
        error: err?.message || 'Invalid request body.',
      },
      securityHeaders,
    );
    return;
  }

  const message = sanitizeInputText(parsedBody?.message, MAX_MESSAGE_CHARS);
  if (!message) {
    sendJson(
      res,
      400,
      { ok: false, code: 'EMPTY_MESSAGE', error: 'Please enter a message.' },
      securityHeaders,
    );
    return;
  }

  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    sendJson(
      res,
      503,
      {
        ok: false,
        code: 'KEY_MISSING',
        error:
          'Live Gemini AI is not configured on this server yet (set GEMINI_API_KEY to enable conversational replies).',
      },
      securityHeaders,
    );
    return;
  }

  const model = (process.env.GEMINI_MODEL || DEFAULT_MODEL).trim() || DEFAULT_MODEL;
  if (!/^[a-zA-Z0-9._-]+$/.test(model)) {
    sendJson(
      res,
      500,
      { ok: false, code: 'INVALID_MODEL', error: 'Invalid GEMINI_MODEL configuration.' },
      securityHeaders,
    );
    return;
  }

  const contents = normalizeContents(parsedBody?.history, message);
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), UPSTREAM_TIMEOUT_MS);

  try {
    const upstream = await fetch(endpoint, {
      method: 'POST',
      signal: controller.signal,
      headers: {
        'Content-Type': 'application/json',
        'x-goog-api-key': apiKey,
      },
      body: JSON.stringify({
        system_instruction: { parts: [{ text: SYSTEM_INSTRUCTION }] },
        contents,
        generationConfig: {
          maxOutputTokens: 600,
        },
      }),
    });

    if (upstream.status === 429) {
      sendJson(
        res,
        429,
        {
          ok: false,
          code: 'UPSTREAM_RATE_LIMIT',
          error: 'The AI service is briefly busy. Please wait a moment and try again.',
        },
        securityHeaders,
      );
      return;
    }

    if (!upstream.ok) {
      sendJson(
        res,
        502,
        {
          ok: false,
          code: 'UPSTREAM_ERROR',
          error: 'Unable to reach the Gemini API right now. Please try again shortly.',
        },
        securityHeaders,
      );
      return;
    }

    const data = await upstream.json();
    const parts = data?.candidates?.[0]?.content?.parts;
    const reply = Array.isArray(parts)
      ? parts
          .map((part) => (typeof part?.text === 'string' ? part.text : ''))
          .join('')
          .trim()
      : '';

    if (!reply) {
      sendJson(
        res,
        200,
        {
          ok: true,
          reply:
            "I couldn't generate a response for that prompt. Try rephrasing, or ask about Sameer's skills, projects, or coding questions.",
          model,
        },
        securityHeaders,
      );
      return;
    }

    sendJson(res, 200, { ok: true, reply, model }, securityHeaders);
  } catch (err) {
    const isTimeout = err?.name === 'AbortError';
    sendJson(
      res,
      isTimeout ? 504 : 502,
      {
        ok: false,
        code: isTimeout ? 'TIMEOUT' : 'NETWORK_ERROR',
        error: isTimeout
          ? 'The AI request timed out. Please try again.'
          : 'Could not connect to the Gemini API. Please try again.',
      },
      securityHeaders,
    );
  } finally {
    clearTimeout(timeout);
  }
}
