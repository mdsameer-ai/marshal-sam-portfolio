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
import {
  NEUROSYNC_GREETING,
  NEUROSYNC_NAME,
  QUICK_PROMPTS,
  resolveNeuroSyncCard,
  resolveNeuroSyncLocalReply,
} from '../../data/neuroSyncKnowledge';
import {
  clearByokKey,
  getStoredByokKey,
  saveByokKey,
  sendNeuroSyncByokMessage,
  sendNeuroSyncMessage,
} from '../../services/neuroSyncService';
import type {
  ChatHistoryTurn,
  NeuroSyncCardResponse,
  NeuroSyncMessage,
  PortfolioData,
} from '../../types/portfolio';
import { createSafeId, sanitizeExternalUrl } from '../../utils/security';
import { FormattedReply } from './FormattedReply';

interface NeuroSyncWidgetProps {
  open: boolean;
  data: PortfolioData;
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
}

type WidgetMode = 'card' | 'chat';

const FALLBACK_TO_LOCAL_CODES = new Set([
  'KEY_MISSING',
  'NETWORK_ERROR',
  'HTTP_404',
  'HTTP_405',
  'HTTP_502',
  'HTTP_503',
]);

function renderSourceBadge(source: NeuroSyncMessage['source']) {
  if (source === 'gemini') {
    return (
      <span className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-2 py-0.5 font-mono text-[9px] text-[#7EF9FF]">
        Live Gemini
      </span>
    );
  }
  if (source === 'byok') {
    return (
      <span className="rounded-full border border-[#22D3EE]/35 bg-[#22D3EE]/10 px-2 py-0.5 font-mono text-[9px] text-[#7EF9FF]">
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

export function NeuroSyncWidget({
  open,
  data,
  onClose,
  onCopy,
}: NeuroSyncWidgetProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const scrollEndRef = useRef<HTMLDivElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  const [query, setQuery] = useState('');
  const [mode, setMode] = useState<WidgetMode>('chat');
  const [activeCard, setActiveCard] = useState<NeuroSyncCardResponse>(() =>
    resolveNeuroSyncCard('Who is Sameer?', data),
  );
  const [messages, setMessages] = useState<NeuroSyncMessage[]>([]);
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
    setActiveCard(resolveNeuroSyncCard(prompt, data));
  };

  const handleClearChat = () => {
    abortRef.current?.abort();
    setLoading(false);
    setMessages([]);
    setMode('chat');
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

    const userMsg: NeuroSyncMessage = {
      id: createSafeId('ns-u'),
      role: 'user',
      text,
    };

    setMode('chat');
    setQuery('');
    setMessages((prev) => [...prev, userMsg]);
    setLoading(true);

    // 1. Try configured backend (/api/chat or free Cloudflare Worker VITE_CHAT_API_URL)
    const backendResult = await sendNeuroSyncMessage(text, historyPayload, controller.signal);
    if (controller.signal.aborted) return;

    if (backendResult.ok) {
      setLoading(false);
      setMessages((prev) => [
        ...prev,
        {
          id: createSafeId('ns-a'),
          role: 'assistant',
          text: backendResult.reply,
          source: 'gemini',
        },
      ]);
      return;
    }

    // 2. Optional free client-side BYOK fallback if user saved their own key in localStorage
    const storedByokKey = getStoredByokKey();
    if (storedByokKey && FALLBACK_TO_LOCAL_CODES.has(backendResult.code)) {
      const byokResult = await sendNeuroSyncByokMessage(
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
            id: createSafeId('ns-b'),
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
          id: createSafeId('ns-f'),
          role: 'assistant',
          text: resolveNeuroSyncLocalReply(text, data),
          source: 'fallback',
          note: byokResult.error,
        },
      ]);
      return;
    }

    // 3. Seamless ₹0 Smart Local Q&A engine
    setLoading(false);
    if (FALLBACK_TO_LOCAL_CODES.has(backendResult.code)) {
      setMessages((prev) => [
        ...prev,
        {
          id: createSafeId('ns-l'),
          role: 'assistant',
          text: resolveNeuroSyncLocalReply(text, data),
          source: 'local',
        },
      ]);
      return;
    }

    setMessages((prev) => [
      ...prev,
      {
        id: createSafeId('ns-f'),
        role: 'assistant',
        text: resolveNeuroSyncLocalReply(text, data),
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
          className="fixed inset-0 z-[80] flex items-end justify-center bg-[#050810]/78 p-0 backdrop-blur-md sm:items-center sm:justify-end sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label="NeuroSync AI assistant"
        >
          <motion.div
            initial={{ opacity: 0, x: 32, y: 12 }}
            animate={{ opacity: 1, x: 0, y: 0 }}
            exit={{ opacity: 0, x: 28, y: 8 }}
            transition={{ type: 'spring', stiffness: 400, damping: 32 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-surface flex max-h-[86vh] w-full flex-col overflow-hidden rounded-t-2xl border border-white/[0.12] shadow-[0_32px_90px_-20px_rgba(0,0,0,0.95)] sm:h-[min(680px,88vh)] sm:max-w-[440px] sm:rounded-2xl"
          >
            {/* NeuroSync Header */}
            <div className="flex items-center justify-between gap-3 border-b border-white/[0.08] bg-[#070C17]/80 px-4 py-3.5 sm:px-5">
              <div className="flex items-center gap-2.5">
                <span className="relative flex h-8 w-8 items-center justify-center rounded-xl border border-[#22D3EE]/35 bg-[#22D3EE]/12 text-[#22D3EE]">
                  <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE]" />
                  <Sparkles className="h-4 w-4" />
                </span>
                <div>
                  <h2 className="font-display text-sm font-semibold tracking-tight text-[#F8FAFC]">
                    {NEUROSYNC_NAME}
                  </h2>
                  <p className="font-mono text-[10px] text-[#94A3B8]">
                    Sameer&apos;s AI Portfolio Assistant
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1.5">
                {messages.length > 0 && (
                  <button
                    type="button"
                    id="neurosync-clear-btn"
                    onClick={handleClearChat}
                    title="Clear chat"
                    className="inline-flex items-center gap-1 rounded-lg border border-white/10 bg-white/[0.03] px-2 py-1.5 font-mono text-[10px] text-[#94A3B8] transition-colors hover:border-[#F5B942]/45 hover:text-[#F5B942]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Clear</span>
                  </button>
                )}
                <button
                  type="button"
                  id="neurosync-close-btn"
                  onClick={onClose}
                  aria-label="Close NeuroSync"
                  className="rounded-lg border border-white/10 p-1.5 text-[#94A3B8] hover:border-white/25 hover:text-[#F8FAFC]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Quick Prompt Chips */}
            <div className="flex flex-wrap gap-1.5 border-b border-white/[0.06] bg-white/[0.015] px-4 py-2.5 sm:px-5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => runQuickPrompt(prompt)}
                  className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-[#CBD5E1] transition-colors hover:border-[#22D3EE]/45 hover:bg-[#22D3EE]/10 hover:text-[#7EF9FF]"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Body: Instant Quick Card OR Conversation */}
            <div className="flex-1 overflow-y-auto p-4 sm:p-5">
              {mode === 'card' ? (
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeCard.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                    className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4"
                  >
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#22D3EE]">
                        {activeCard.intent}
                      </span>
                      <span className="rounded-full border border-[#F5B942]/30 bg-[#F5B942]/10 px-2 py-0.5 font-mono text-[9px] text-[#F5B942]">
                        Instant Card
                      </span>
                    </div>

                    <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
                      {activeCard.title}
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
                      {activeCard.body}
                    </p>

                    {activeCard.bullets && activeCard.bullets.length > 0 && (
                      <div className="mt-3.5 grid grid-cols-1 gap-2">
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

                    <div className="mt-4 flex flex-wrap items-center gap-2 border-t border-white/[0.07] pt-3.5">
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
                          className="btn-cyan inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-mono text-[11px] font-semibold"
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
                          className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-[#E2E8F0] hover:border-[#F5B942]/45 hover:text-[#F5B942]"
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
                  {/* Crisp Persistent Initial Greeting */}
                  <div className="flex items-start gap-2.5">
                    <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]">
                      <Sparkles className="h-3.5 w-3.5" />
                    </div>
                    <div className="min-w-0 max-w-[88%] flex-1 rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.028] px-3.5 py-2.5">
                      <div className="mb-1 flex items-center justify-between gap-2">
                        <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#22D3EE]">
                          {NEUROSYNC_NAME}
                        </span>
                        <span className="rounded-full border border-[#F5B942]/30 bg-[#F5B942]/10 px-2 py-0.5 font-mono text-[9px] text-[#F5B942]">
                          Ready
                        </span>
                      </div>
                      <FormattedReply text={NEUROSYNC_GREETING} />
                    </div>
                  </div>

                  {messages.map((msg) =>
                    msg.role === 'user' ? (
                      <motion.div
                        key={msg.id}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.18 }}
                        className="flex justify-end gap-2"
                      >
                        <div className="max-w-[84%] rounded-2xl rounded-tr-sm border border-[#22D3EE]/25 bg-[#22D3EE]/[0.1] px-3.5 py-2 text-xs leading-relaxed text-[#F8FAFC]">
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
                        <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]">
                          <Sparkles className="h-3.5 w-3.5" />
                        </div>
                        <div className="min-w-0 max-w-[88%] flex-1 rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.028] px-3.5 py-2.5">
                          <div className="mb-1.5 flex items-center justify-between gap-2">
                            <span className="font-mono text-[9px] uppercase tracking-[0.16em] text-[#22D3EE]">
                              {NEUROSYNC_NAME}
                            </span>
                            {renderSourceBadge(msg.source)}
                          </div>
                          <FormattedReply text={msg.text} />
                          {msg.note && (
                            <p className="mt-2 border-t border-white/[0.07] pt-2 font-mono text-[10px] text-[#F5B942]/90">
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
                      aria-label="NeuroSync is typing"
                    >
                      <div className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/10 text-[#22D3EE]">
                        <Sparkles className="h-3.5 w-3.5" />
                      </div>
                      <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-tl-sm border border-white/[0.08] bg-white/[0.028] px-4 py-3">
                        {[0, 1, 2].map((dot) => (
                          <motion.span
                            key={dot}
                            animate={{ opacity: [0.3, 1, 0.3], y: [0, -3, 0] }}
                            transition={{
                              duration: 0.9,
                              repeat: Infinity,
                              delay: dot * 0.16,
                            }}
                            className="h-1.5 w-1.5 rounded-full bg-[#22D3EE]"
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
                  <div className="space-y-2 px-4 py-3">
                    <p className="text-[11px] leading-relaxed text-[#94A3B8]">
                      Optional BYOK: paste your own free Google AI Studio{' '}
                      <span className="font-mono text-[#CBD5E1]">GEMINI_API_KEY</span>.
                      Stored <strong className="text-[#F8FAFC]">only in browser localStorage</strong>{' '}
                      — never sent to MARSHAL SAM servers.
                    </p>
                    <div className="flex flex-wrap items-center gap-2">
                      <input
                        id="neurosync-byok-input"
                        type="password"
                        autoComplete="off"
                        value={byokInput}
                        onChange={(e) => setByokInput(e.target.value)}
                        placeholder={
                          hasByokKey
                            ? 'Key saved — paste to replace'
                            : 'Paste Gemini API key'
                        }
                        className="min-w-0 flex-1 rounded-lg border border-white/12 bg-[#050810] px-3 py-1.5 font-mono text-[11px] text-[#F8FAFC] placeholder-[#64748B] focus:border-[#22D3EE]/55 focus:outline-none"
                      />
                      <button
                        type="submit"
                        id="neurosync-byok-save"
                        className="btn-cyan rounded-lg px-3 py-1.5 font-mono text-[10px] font-semibold"
                      >
                        Save
                      </button>
                      {hasByokKey && (
                        <button
                          type="button"
                          id="neurosync-byok-remove"
                          onClick={handleRemoveByokKey}
                          className="inline-flex items-center gap-1 rounded-lg border border-white/12 bg-white/[0.04] px-2.5 py-1.5 font-mono text-[10px] text-[#94A3B8] hover:border-red-400/50 hover:text-red-300"
                        >
                          <Trash2 className="h-3 w-3" />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                    {byokFeedback && (
                      <p className="font-mono text-[10px] text-[#22D3EE]">
                        {byokFeedback}
                      </p>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>

            {/* Input Row */}
            <form
              onSubmit={handleSubmit}
              className="flex items-center gap-2 border-t border-white/[0.08] bg-[#070C17]/75 px-4 py-3"
            >
              <input
                ref={inputRef}
                id="neurosync-input"
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Ask NeuroSync..."
                className="min-w-0 flex-1 rounded-xl border border-white/10 bg-[#050810]/90 px-3.5 py-2 text-xs text-[#F8FAFC] placeholder-[#64748B] focus:border-[#22D3EE]/55 focus:outline-none sm:text-[13px]"
                maxLength={1000}
              />
              <button
                type="submit"
                id="neurosync-send-btn"
                disabled={loading || !query.trim()}
                aria-label="Send message to NeuroSync"
                className="btn-cyan inline-flex shrink-0 items-center gap-1 rounded-xl px-3.5 py-2 font-mono text-[11px] font-semibold disabled:opacity-40"
              >
                <CornerDownLeft className="h-3.5 w-3.5" />
                <span className="hidden sm:inline">Send</span>
              </button>
            </form>

            {/* Compact Footer Controls */}
            <div className="flex items-center justify-between gap-2 border-t border-white/[0.06] bg-[#050810]/70 px-4 py-2 font-mono text-[10px] text-[#64748B]">
              <span>Smart Local • ₹0 Free</span>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  id="neurosync-byok-toggle"
                  onClick={() => setByokOpen((prev) => !prev)}
                  className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 transition-colors ${
                    hasByokKey
                      ? 'border-[#22D3EE]/40 bg-[#22D3EE]/10 text-[#7EF9FF]'
                      : 'border-white/10 bg-white/[0.03] text-[#94A3B8] hover:border-[#F5B942]/45 hover:text-[#F5B942]'
                  }`}
                >
                  <KeyRound className="h-3 w-3" />
                  <span>{hasByokKey ? 'Key Saved' : 'Own Key'}</span>
                </button>
                <span className="hidden sm:inline">Esc</span>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
