import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Copy, CornerDownLeft, Sparkles, X } from 'lucide-react';
import type { AssistantCardResponse, PortfolioData } from '../../types/portfolio';
import { QUICK_PROMPTS, resolveAssistantQuery } from '../../utils/aiAssistant';
import { sanitizeExternalUrl } from '../../utils/security';

interface CommandPaletteProps {
  open: boolean;
  data: PortfolioData;
  onClose: () => void;
  onCopy: (text: string, label: string) => void;
}

export function CommandPalette({
  open,
  data,
  onClose,
  onCopy,
}: CommandPaletteProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState('');
  const [response, setResponse] = useState<AssistantCardResponse>(() =>
    resolveAssistantQuery('Who is Sameer?', data),
  );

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

  const runQuery = (text: string) => {
    if (!text.trim()) return;
    setQuery(text);
    setResponse(resolveAssistantQuery(text, data));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    runQuery(query);
  };

  const safeActionHref = response.action
    ? response.action.external
      ? sanitizeExternalUrl(response.action.href, false)
      : response.action.href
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
          className="fixed inset-0 z-[80] flex items-start justify-center bg-[#050810]/80 px-4 pt-16 pb-6 backdrop-blur-md sm:pt-24"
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
                placeholder='Ask anything... e.g. "Who is Sameer?", "Projects", "YouTube"'
                className="w-full bg-transparent text-sm text-[#F8FAFC] placeholder-[#64748B] focus:outline-none"
                maxLength={140}
              />
              <button
                type="submit"
                aria-label="Submit query"
                className="hidden items-center gap-1 rounded-lg border border-white/10 bg-white/[0.04] px-2 py-1 font-mono text-[10px] text-[#94A3B8] hover:border-[#00F0FF]/45 hover:text-[#00F0FF] sm:inline-flex"
              >
                <CornerDownLeft className="h-3 w-3" />
                <span>Ask</span>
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

            {/* Quick Prompts */}
            <div className="flex flex-wrap gap-1.5 border-b border-white/[0.06] bg-white/[0.015] px-4 py-2.5 sm:px-5">
              {QUICK_PROMPTS.map((prompt) => (
                <button
                  key={prompt}
                  type="button"
                  onClick={() => runQuery(prompt)}
                  className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-[#CBD5E1] transition-colors hover:border-[#00F0FF]/45 hover:bg-[#00F0FF]/10 hover:text-[#7EF9FF]"
                >
                  {prompt}
                </button>
              ))}
            </div>

            {/* Animated Assistant Response Card */}
            <div className="max-h-[58vh] overflow-y-auto p-4 sm:p-5">
              <AnimatePresence mode="wait">
                <motion.div
                  key={response.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
                  className="rounded-xl border border-white/[0.08] bg-white/[0.025] p-4 sm:p-5"
                >
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-[#00F0FF]">
                      {response.intent}
                    </span>
                    <span className="rounded-full border border-[#F5B942]/30 bg-[#F5B942]/10 px-2 py-0.5 font-mono text-[9px] text-[#F5B942]">
                      Local AI • Zero API Key
                    </span>
                  </div>

                  <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    {response.title}
                  </h3>
                  <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1] sm:text-sm">
                    {response.body}
                  </p>

                  {response.bullets && response.bullets.length > 0 && (
                    <div className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {response.bullets.map((item) => (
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
                    {response.action && safeActionHref && (
                      <a
                        href={safeActionHref}
                        target={response.action.external ? '_blank' : undefined}
                        rel={response.action.external ? 'noopener noreferrer' : undefined}
                        onClick={() => {
                          if (!response.action?.external) onClose();
                        }}
                        className="btn-cyan inline-flex items-center gap-1.5 rounded-lg px-3.5 py-2 font-mono text-[11px] font-semibold"
                      >
                        <span>{response.action.label}</span>
                        <ArrowRight className="h-3.5 w-3.5" />
                      </a>
                    )}

                    {response.copyValue && (
                      <button
                        type="button"
                        onClick={() =>
                          onCopy(
                            response.copyValue!.value,
                            response.copyValue!.label,
                          )
                        }
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3.5 py-2 font-mono text-[11px] text-[#E2E8F0] hover:border-[#F5B942]/45 hover:text-[#F5B942]"
                      >
                        <Copy className="h-3.5 w-3.5" />
                        <span>Copy {response.copyValue.label}</span>
                      </button>
                    )}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
