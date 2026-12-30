import { buildNeuroSyncSystemInstruction } from '../data/neuroSyncKnowledge';
import type { ChatHistoryTurn, PortfolioData } from '../types/portfolio';

const DEFAULT_GEMINI_MODEL = 'gemini-3.5-flash-lite';
const BYOK_STORAGE_KEY = 'neurosync_byok_gemini_key';

export interface NeuroSyncApiSuccess {
  ok: true;
  reply: string;
  model?: string;
}

export interface NeuroSyncApiFailure {
  ok: false;
  code: string;
  error: string;
}

export type NeuroSyncApiResponse = NeuroSyncApiSuccess | NeuroSyncApiFailure;

function resolveChatEndpoint(): string {
  const configured = (import.meta.env.VITE_CHAT_API_URL as string | undefined)?.trim();
  if (!configured) return '/api/chat';

  try {
    const parsed = new URL(configured);
    const isLocalHttp =
      parsed.protocol === 'http:' &&
      (parsed.hostname === 'localhost' || parsed.hostname === '127.0.0.1');
    if (parsed.protocol === 'https:' || isLocalHttp) {
      return parsed.toString();
    }
  } catch {
    // Fall back to same-origin /api/chat if misconfigured.
  }
  return '/api/chat';
}

export function getStoredByokKey(): string {
  try {
    const raw = window.localStorage.getItem(BYOK_STORAGE_KEY) || '';
    return raw.trim();
  } catch {
    return '';
  }
}

export function saveByokKey(key: string): boolean {
  const trimmed = key.trim();
  if (!trimmed || trimmed.length > 200) return false;
  try {
    window.localStorage.setItem(BYOK_STORAGE_KEY, trimmed);
    return true;
  } catch {
    return false;
  }
}

export function clearByokKey(): void {
  try {
    window.localStorage.removeItem(BYOK_STORAGE_KEY);
  } catch {
    // Ignore storage access errors in restricted browsing modes.
  }
}

function buildGeminiContents(history: ChatHistoryTurn[], message: string) {
  const safeTurns = history
    .slice(-10)
    .filter((t) => (t.role === 'user' || t.role === 'model') && t.text.trim());

  while (safeTurns.length > 0 && safeTurns[0].role !== 'user') {
    safeTurns.shift();
  }

  const contents: { role: 'user' | 'model'; parts: { text: string }[] }[] = [];
  for (const turn of safeTurns) {
    const prev = contents[contents.length - 1];
    if (prev && prev.role === turn.role) {
      prev.parts[0].text += `\n\n${turn.text.trim()}`;
    } else {
      contents.push({ role: turn.role, parts: [{ text: turn.text.trim() }] });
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

export async function sendNeuroSyncMessage(
  message: string,
  history: ChatHistoryTurn[],
  signal?: AbortSignal,
): Promise<NeuroSyncApiResponse> {
  const endpoint = resolveChatEndpoint();

  try {
    const res = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({ message, history }),
    });

    const data = (await res.json().catch(() => null)) as Partial<NeuroSyncApiResponse> | null;

    if (res.ok && data && data.ok === true && typeof data.reply === 'string') {
      return { ok: true, reply: data.reply, model: data.model };
    }

    return {
      ok: false,
      code:
        data && data.ok === false && typeof data.code === 'string'
          ? data.code
          : `HTTP_${res.status}`,
      error:
        data && data.ok === false && typeof data.error === 'string'
          ? data.error
          : 'Live NeuroSync backend is not configured on this deployment.',
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, code: 'ABORTED', error: 'Request cancelled.' };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Could not reach the NeuroSync backend.',
    };
  }
}

export async function sendNeuroSyncByokMessage(
  apiKey: string,
  message: string,
  history: ChatHistoryTurn[],
  portfolioData: PortfolioData,
  signal?: AbortSignal,
): Promise<NeuroSyncApiResponse> {
  const trimmedKey = apiKey.trim();
  if (!trimmedKey) {
    return { ok: false, code: 'KEY_MISSING', error: 'No browser API key saved.' };
  }

  const contents = buildGeminiContents(history, message);

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(DEFAULT_GEMINI_MODEL)}:generateContent`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': trimmedKey,
        },
        signal,
        body: JSON.stringify({
          systemInstruction: {
            parts: [{ text: buildNeuroSyncSystemInstruction(portfolioData) }],
          },
          contents,
          generationConfig: {
            maxOutputTokens: 600,
          },
        }),
      },
    );

    const data = (await res.json().catch(() => null)) as {
      candidates?: { content?: { parts?: { text?: string }[] } }[];
    } | null;

    if (!res.ok) {
      if (res.status === 400 || res.status === 401 || res.status === 403) {
        return {
          ok: false,
          code: 'INVALID_KEY',
          error:
            'Your browser Gemini key was rejected. Check or remove it under Own Key.',
        };
      }
      if (res.status === 429) {
        return {
          ok: false,
          code: 'RATE_LIMITED',
          error: 'Gemini free-tier rate limit reached. Wait a moment and retry.',
        };
      }
      return {
        ok: false,
        code: 'UPSTREAM_ERROR',
        error: 'Gemini could not answer right now. Showing local info instead.',
      };
    }

    const parts = data?.candidates?.[0]?.content?.parts;
    const reply = Array.isArray(parts)
      ? parts
          .map((p) => (typeof p?.text === 'string' ? p.text : ''))
          .join('')
          .trim()
      : '';

    if (!reply) {
      return {
        ok: false,
        code: 'EMPTY_REPLY',
        error: 'No reply was generated for that prompt.',
      };
    }

    return { ok: true, reply, model: DEFAULT_GEMINI_MODEL };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, code: 'ABORTED', error: 'Request cancelled.' };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Could not reach Gemini API from this browser.',
    };
  }
}
