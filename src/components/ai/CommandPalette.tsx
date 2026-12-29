import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Copy,
  CornerDownLeft,
  RotateCcw,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import type {
  AssistantCardResponse,
  ChatHistoryTurn,
  ChatMessage,
  PortfolioData,
} from '../../types/portfolio';
import { QUICK_PROMPTS, resolveAssistantQuery } from '../../utils/aiAssistant';
import { sendChatMessage } from '../../utils/chatClient';
import { createSafeId, sanitizeExternalUrl } from '../../utils/security';
import { FormattedReply } from './FormattedReply';

interface CommandPaletteProps {
  open: boolean;
  data: PortfolioData;
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
}

type PaletteMode = 'card' | 'chat';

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

  useEffect(() => {
    if (!open) return;
    const t = window.setTimeout(() => inputRef.current?.focus(), 60);
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.clearTimeout(t);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [open, onClose]);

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

  const sendFreeFormMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || loading) return;

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    const historyPayload: ChatHistoryTurn[] = messages
      .filter((m) => m.source !== 'fallback')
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

    const result = await sendChatMessage(text, historyPayload, controller.signal);
    if (controller.signal.aborted) return;

    setLoading(false);

    if (result.ok) {
      setMessages((prev) => [
        ...prev,
        {
          id: createSafeId('msg-a'),
          role: 'assistant',
          text: result.reply,
          source: 'gemini',
        },
      ]);
      return;
    }

    // Graceful fallback: still answer portfolio questions locally while surfacing a clean status note.
    const localCard = resolveAssistantQuery(text, data);
    const localSummary =
      localCard.intent !== 'Local Assistant Help'
        ? `${localCard.title}\n${localCard.body}${
            localCard.bullets?.length
              ? `\n${localCard.bullets.map((b) => `- **${b.label}:** ${b.value}`).join('\n')}`
              : ''
          }`
        : result.error;

    setMessages((prev) => [
      ...prev,
      {
        id: createSafeId('msg-f'),
        role: 'assistant',
        text: localSummary,
        source: 'fallback',
        note: result.error,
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
                placeholder='Ask anything... "Hi", "What is Sameer learning?", or a coding question'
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

            {/* Body: Instant Quick Card OR Multi-Turn Gemini Conversation */}
            <div className="max-h-[58vh] overflow-y-auto p-4 sm:p-5">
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
                            {msg.source === 'fallback' && (
                              <span className="rounded-full border border-[#F5B942]/30 bg-[#F5B942]/10 px-2 py-0.5 font-mono text-[9px] text-[#F5B942]">
                                Offline Fallback
                              </span>
                            )}
                          </div>
                          <FormattedReply text={msg.text} />
                          {msg.source === 'fallback' && msg.note && msg.note !== msg.text && (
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

            {/* Subtle Footer Hint */}
            <div className="flex items-center justify-between border-t border-white/[0.06] bg-[#050810]/60 px-4 py-2 font-mono text-[10px] text-[#64748B] sm:px-5">
              <span>
                {mode === 'chat'
                  ? 'Multi-turn session • Follow-ups supported'
                  : 'Click a chip for instant info, or type to chat'}
              </span>
              <span className="hidden sm:inline">Esc to close</span>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
