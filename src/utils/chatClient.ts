import type { ChatHistoryTurn } from '../types/portfolio';

export interface ChatApiSuccess {
  ok: true;
  reply: string;
  model?: string;
}

export interface ChatApiFailure {
  ok: false;
  code: string;
  error: string;
}

export type ChatApiResponse = ChatApiSuccess | ChatApiFailure;

export async function sendChatMessage(
  message: string,
  history: ChatHistoryTurn[],
  signal?: AbortSignal,
): Promise<ChatApiResponse> {
  try {
    const res = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal,
      body: JSON.stringify({ message, history }),
    });

    const data = (await res.json().catch(() => null)) as Partial<ChatApiResponse> | null;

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
          : 'Live AI chat is temporarily unavailable right now.',
    };
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, code: 'ABORTED', error: 'Request cancelled.' };
    }
    return {
      ok: false,
      code: 'NETWORK_ERROR',
      error: 'Could not reach the assistant backend. Please try again.',
    };
  }
}
