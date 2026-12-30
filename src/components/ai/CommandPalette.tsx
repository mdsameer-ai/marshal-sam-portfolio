import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Copy,
  CornerDownLeft,
  KeyRound,
  RotateCcw,
  Sparkles,
  Trash2,
  User,
  X,
} from 'lucide-react';
import type {
  AssistantCardResponse,
  ChatHistoryTurn,
  ChatMessage,
  PortfolioData,
} from '../../types/portfolio';
import {
  QUICK_PROMPTS,
  resolveAssistantQuery,
  resolveSmartLocalReply,
} from '../../utils/aiAssistant';
import {
  clearByokKey,
  getStoredByokKey,
  saveByokKey,
  sendByokGeminiMessage,
  sendChatMessage,
} from '../../utils/chatClient';
import { createSafeId, sanitizeExternalUrl } from '../../utils/security';
import { FormattedReply } from './FormattedReply';

interface CommandPaletteProps {
  open: boolean;
  data: PortfolioData;
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
}

type PaletteMode = 'card' | 'chat';

const FALLBACK_TO_LOCAL_CODES = new Set([
  'KEY_MISSING',
  'NETWORK_ERROR',
  'HTTP_404',
  'HTTP_405',
  'HTTP_502',
  'HTTP_503',
]);

function renderSourceBadge(source: ChatMessage['source']) {
  if (source === 'gemini') {
    return (
      <span className="rounded-full border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-2 py-0.5 font-mono text-[9px] text-[#7EF9FF]">
        Live Gemini
      </span>
    );
  }
  if (source === 'byok') {
    return (
      <span className="rounded-full border border-[#00F0FF]/35 bg-[#00F0FF]/10 px-2 py-0.5 font-mono text-[9px] text-[#7EF9FF]">
        Gemini BYOK
      </span>
    );
  }
  if (source === 'local') {
    return (
      <span className="rounded-full border border-[#F5B942]/30 bg-[#F5B942]/10 px-2 py-0.5 font-mono text-[9px] text-[#F5B942]">
        Smart Local
      </span>
    );
  }
  if (source === 'fallback') {
    return (
      <span className="rounded-full border border-[#F5B942]/30 bg-[#F5B942]/10 px-2 py-0.5 font-mono text-[9px] text-[#F5B942]">
        Offline Fallback
      </span>
    );
  }
  return null;
}

export function CommandPalette({
  open,
  data,
  onClose,
  onCopy,
}: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<PaletteMode>('card');
  const [activeCard, setActiveCard] = useState<AssistantCardResponse>(() =>
    resolveAssistantQuery('Who is Sameer?', data),
  );
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [loading, setLoading] = useState(false);

  const [byokOpen, setByokOpen] = useState(false);
  const [byokInput, setByokInput] = useState('');
  const [hasByokKey, setHasByokKey] = useState(() => Boolean(getStoredByokKey()));
  const [byokFeedback, setByokFeedback] = useState('');

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (byokOpen) setByokOpen(false);
        else onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose, byokOpen]);

  useEffect(() => {
    if (mode !== 'chat') return;
    scrollEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, mode]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  const runQuickPrompt = (prompt: string) => {
    abortRef.current?.abort();
    setLoading(false);
    setQuery('');
    setMode('card');
    setActiveCard(resolveAssistantQuery(prompt, data));
  };

  const handleClearChat = () => {
    abortRef.current?.abort();
    setLoading(false);
    setMessages([]);
    setMode('card');
    setActiveCard(resolveAssistantQuery('Who is Sameer?', data));
    inputRef.current?.focus();
  };

  const handleSaveByokKey = (e: React.FormEvent) => {
    e.preventDefault();
    const ok = saveByokKey(byokInput);
    if (ok) {
      setByokInput('');
      setHasByokKey(true);
      setByokFeedback('Saved in this browser only.');
      window.setTimeout(() => setByokFeedback(''), 2500);
    } else {
      setByokFeedback('Please enter a valid Gemini API key.');
    }
  };

  const handleRemoveByokKey = () => {
    clearByokKey();
    setByokInput('');
    setHasByokKey(false);
    setByokFeedback('Removed from this browser.');
    window.setTimeout(() => setByokFeedback(''), 2500);
  };

  const sendFreeFormMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const historyPayload: ChatHistoryTurn[] = messages
      .filter((m) => m.source === 'gemini' || m.source === 'byok' || m.role === 'user')
      .slice(-10)
      .map((m) => ({
        role: m.role === 'user' ? 'user' : 'model',
        text: m.text,
      }));

    const userMsg: ChatMessage = {
      id: createSafeId('msg-u'),
      role: 'user',
      text,
    };

    setMode('chat');
    setQuery('');
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    // 1. Try configured backend (/api/chat or free Cloudflare Worker VITE_CHAT_API_URL)
    const backendResult = await sendChatMessage(text, historyPayload, controller.signal);
    if (controller.signal.aborted) return;

    if (backendResult.ok) {
      setLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          id: createSafeId('msg-a'),
          role: 'assistant',
          text: backendResult.reply,
          source: 'gemini',
        },
      ]);
      return;
    }

    // 2. Optional free client-side BYOK fallback if the user saved their own key in localStorage
    const storedByokKey = getStoredByokKey();
    if (storedByokKey && FALLBACK_TO_LOCAL_CODES.has(backendResult.code)) {
      const byokResult = await sendByokGeminiMessage(
        storedByokKey,
        text,
        historyPayload,
        data,
        controller.signal,
      );
      if (controller.signal.aborted) return;
      setLoading(false);

      if (byokResult.ok) {
        setMessages((prev) => [
          ...prev,
          {
            id: createSafeId('msg-b'),
            role: 'assistant',
            text: byokResult.reply,
            source: 'byok',
          },
        ]);
        return;
      }

      setMessages((prev) => [
        ...prev,
        {
          id: createSafeId('msg-f'),
          role: 'assistant',
          text: resolveSmartLocalReply(text, data),
          source: 'fallback',
          note: byokResult.error,
        },
      ]);
      return;
    }

    // 3. Seamless ₹0 Smart Local Q&A engine (no ugly 503 KEY_MISSING errors for visitors)
    setLoading(false);
    if (FALLBACK_TO_LOCAL_CODES.has(backendResult.code)) {
      setMessages((prev) => [
        ...prev,
        {
          id: createSafeId('msg-l'),
          role: 'assistant',
          text: resolveSmartLocalReply(text, data),
          source: 'local',
        },
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: createSafeId('msg-f'),
        role: 'assistant',
        text: resolveSmartLocalReply(text, data),
        source: 'fallback',
        note: backendResult.error,
      },
    ]);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendFreeFormMessage(query);
  };

  const safeActionHref = activeCard.action
    ? activeCard.action.external
      ? sanitizeExternalUrl(activeCard.action.href, false)
      : activeCard.action.href
    : '';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.16 }}
          onClick={onClose}
          className="fixed inset-0 z-[80] flex items-start justify-center bg-[#050810]/80 px-4 pt-14 pb-6 backdrop-blur-md sm:pt-20"
          role="dialog"
          aria-modal="true"
          aria-label="AI Command Palette"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: -12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.97, y: -8 }}
            transition={{ type: 'spring', stiffness: 420, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface w-full max-w-2xl overflow-hidden rounded-2xl border border-white/[0.12] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)]"
          >
            {/* Input Row */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-3 border-b border-white/[0.08] px-4 py-3.5 sm:px-5"
            >
              <Sparkles className="h-4.5 w-4.5 shrink-0 text-[#00F0FF]" />
              <input
                ref={inputRef}
                id="command-palette-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder='Ask anything... "Hi", "Python vs C?", "Where does Sameer study?"'
                className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none"
                maxLength={1000}
              />
              <button
                type="submit"
                id="command-palette-send"
                disabled={loading || !query.trim()}
                aria-label="Send message"
                className="hidden items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2.5 py-1 font-mono text-[10px] text-[#94A3B8] transition-colors hover:border-[#00F0FF]/45 hover:text-[#00F0FF] disabled:opacity-40 sm:inline-flex"
              >
                <CornerDownLeft className="h-3 w-3" />
                <span>Send</span>
              </button>
              <button
                type="button"
                id="command-palette-close"
                onClick={onClose}
                aria-label="Close command palette"
                className="rounded-lg border border-white/10 p-1.5 text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]"
              >
                <X className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Action Chips + Clear Chat */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/[0.06] bg-white/[0.015] px-4 py-2.5 sm:px-5">
              <div className="flex flex-wrap gap-1.5">
                {QUICK_PROMPTS.map((prompt) => (
                  <button
                    key={prompt}
                    type="button"
                    onClick={() => runQuickPrompt(prompt)}
                    className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-[#CBD5E1] transition-colors hover:border-[#00F0FF]/45 hover:bg-[#00F0FF]/10 hover:text-[#7EF9FF]"
                  >
                    {prompt}
                  </button>
                ))}
              </div>

              {messages.length > 0 && (
                <button
                  type="button"
                  id="command-palette-clear"
                  onClick={handleClearChat}
                  className="inline-flex shrink-0 items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1 font-mono text-[10px] text-[#94A3B8] transition-colors hover:border-[#F5B942]/45 hover:text-[#F5B942]"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Clear chat</span>
                </button>
              )}
            </div>

            {/* Body: Instant Quick Card OR Conversation */}
            <div className="max-h-[54vh] overflow-y-auto p-4 sm:p-5">
              {mode === 'card' ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCard.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#00F0FF]">
                        {activeCard.intent}
                      </span>
                      <span className="rounded-full border border-[#F5B942]/30 bg-[#F5B942]/10 px-2 py-0.5 font-mono text-[9px] text-[#F5B942]">
                        Instant Card
                      </span>
                    </div>

                    <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                      {activeCard.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                      {activeCard.body}
                    </p>

                    {activeCard.bullets && activeCard.bullets.length > 0 && (
                      <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                        {activeCard.bullets.map((item) => (
                          <div
                            key={item.label}
                            className="rounded-lg border border-white/[0.06] bg-[#050810]/65 px-3 py-2"
                          >
                            <p className="font-mono text-[10px] text-[#94A3B8]">
                              {item.label}
                            </p>
                            <p className="mt-0.5 text-xs font-medium text-[#F8FAFC]">
                              {item.value}
                            </p>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="mt-4 flex flex-wrap items-center gap-2.5 border-t border-white/[0.07] pt-4">
                      {activeCard.action && safeActionHref && (
                        <a
                          href={safeActionHref}
                          target={activeCard.action.external ? '_blank' : undefined}
                          rel={
                            activeCard.action.external
                              ? 'noopener noreferrer'
                              : undefined
                          }
                          onClick={() => {
                            if (!activeCard.action?.external) onClose();
                          }}
                          className="btn-cyan inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-[11px] font-semibold"
                        >
                          <span>{activeCard.action.label}</span>
                          <ArrowRight className="h-3.5 w-3.5" />
                        </a>
                      )}

                      {activeCard.copyValue && (
                        <button
                          type="button"
                          onClick={() =>
                            onCopy(
                              activeCard.copyValue!.value,
                              activeCard.copyValue!.label,
                            )
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2 font-mono text-[11px] text-[#E2E8F0] hover:border-[#F5B942]/45 hover:text-[#F5B942]"
                        >
                          <Copy className="h-3.5 w-3.5" />
                          <span>Copy {activeCard.copyValue.label}</span>
                        </button>
                      )}
                    </div>
                  </motion.div>
                </AnimatePresence>
              ) : (
                <div className="space-y-3" aria-live="polite">
                  {messages.map((msg) =>
                    msg.role === 'user' ? (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className="flex justify-end gap-2.5"
                      >
                        <div className="max-w-[85%] rounded-2xl rounded-tr-sm border border-[#00F0FF]/25 bg-[#00F0FF]/[0.09] px-4 py-2.5 text-xs leading-relaxed text-[#F8FAFC] sm:text-[13px]">
                          {msg.text}
                        </div>
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#CBD5E1]">
                          <User className="h-3.5 w-3.5" />
                        </div>
                      </motion.div>
                    ) : (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.22 }}
                        className="flex items-start gap-2.5"
                      >
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#00F0FF]/30 bg-[#00F0FF]/10 text-[#00F0FF]">
                          <Sparkles className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0 max-w-[88%] flex-1 rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.028] px-4 py-3">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#00F0FF]">
                              MARSHAL SAM AI
                            </span>
                            {renderSourceBadge(msg.source)}
                          </div>
                          <FormattedReply text={msg.text} />
                          {msg.note && (
                            <p className="mt-2.5 border-t border-white/[0.07] pt-2 font-mono text-[10px] text-[#F5B942]/90">
                              {msg.note}
                            </p>
                          )}
                        </div>
                      </motion.div>
                    ),
                  )}

                  {loading && (
                    <div
                      className="flex items-start gap-2.5"
                      aria-label="Assistant is typing"
                    >
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#00F0FF]/30 bg-[#00F0FF]/10 text-[#00F0FF]">
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>
                      <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.028] px-4 py-3.5">
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                            transition={{
                              duration: 0.9,
                              repeat: Infinity,
                              delay: dot * 0.16,
                            }}
                            className="h-1.5 w-1.5 rounded-full bg-[#00F0FF]"
                          />
                        ))}
                      </div>
                    </div>
                  )}

                  <div ref={scrollEndRef} />
                </div>
              )}
            </div>

            {/* Optional BYOK Key Drawer */}
            <AnimatePresence>
              {byokOpen && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.18 }}
                  onSubmit={handleSaveByokKey}
                  className="overflow-hidden border-t border-white/[0.08] bg-[#070C17]/95"
                >
                  <div className="space-y-2.5 px-4 py-3 sm:px-5">
                    <p className="text-[11px] leading-relaxed text-[#94A3B8]">
                      Optional free BYOK mode: paste your own Google AI Studio{' '}
                      <span className="font-mono text-[#CBD5E1]">GEMINI_API_KEY</span>{' '}
                      to chat live with Gemini 3.5 Flash-Lite. Stored{' '}
                      <strong className="text-[#F8FAFC]">only in this browser&apos;s localStorage</strong>{' '}
                      — never sent to MARSHAL SAM servers.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        id="byok-key-input"
                        type="password"
                        autoComplete="off"
                        value={byokInput}
                        onChange={(e) => setByokInput(e.target.value)}
                        placeholder={
                          hasByokKey
                            ? 'Key saved — paste a new key to replace'
                            : 'Paste your Gemini API key'
                        }
                        className="min-w-0 flex-1 rounded-lg border border-white/12 bg-[#050810] px-3 py-1.5 font-mono text-[11px] text-[#F8FAFC] placeholder-[#64748B] focus:border-[#00F0FF]/55 focus:outline-none"
                      />
                      <button
                        type="submit"
                        id="byok-save-btn"
                        className="btn-cyan rounded-lg px-3 py-1.5 font-mono text-[10px] font-semibold"
                      >
                        Save
                      </button>
                      {hasByokKey && (
                        <button
                          type="button"
                          id="byok-remove-btn"
                          onClick={handleRemoveByokKey}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10px] text-[#94A3B8] hover:border-red-400/50 hover:text-red-300"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                    {byokFeedback && (
                      <p className="font-mono text-[10px] text-[#00F0FF]">
                        {byokFeedback}
                      </p>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Footer Controls */}
            <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] bg-[#050810]/60 px-4 py-2 font-mono text-[10px] text-[#64748B] sm:px-5">
              <span>
                {mode === 'chat'
                  ? 'Free Smart Local + optional Gemini'
                  : 'Click a chip for instant info, or type to chat'}
              </span>

              <div className="flex items-center gap-3">
                <button
                  type="button"
                  id="command-palette-byok-toggle"
                  onClick={() => setByokOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 transition-colors ${
                    hasByokKey
                      ? 'border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#7EF9FF]'
                      : 'border-white/10 bg-white/[0.03] text-[#94A3B8] hover:border-[#F5B942]/45 hover:text-[#F5B942]'
                  }`}
                >
                  <KeyRound className="h-3 w-3" />
                  <span>{hasByokKey ? 'Key Saved' : 'Own Key'}</span>
                </button>
                <span className="hidden sm:inline">Esc to close</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
