import { AnimatePresence, motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';

interface NeuroSyncFloatingTabProps {
  visible: boolean;
  onClick: () => void;
}

export function NeuroSyncFloatingTab({
  visible,
  onClick,
}: NeuroSyncFloatingTabProps) {
  return (
    <AnimatePresence>
      {visible && (
        <>
          {/* Desktop / Tablet: persistent middle-right vertical glass edge tab */}
          <motion.div
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ type: 'spring', stiffness: 360, damping: 30 }}
            className="fixed top-1/2 right-0 z-[60] hidden -translate-y-1/2 sm:flex sm:items-center"
          >
            <button
              type="button"
              id="neurosync-floating-tab"
              onClick={onClick}
              aria-label="Open NeuroSync AI assistant"
              className="group relative flex flex-col items-center gap-2.5 rounded-l-2xl border border-r-0 border-[#22D3EE]/30 bg-[#0A0F1C]/88 px-2.5 py-4 text-[#F8FAFC] shadow-[-8px_0_32px_-12px_rgba(6,182,212,0.45)] backdrop-blur-xl transition-all duration-200 hover:-translate-x-0.5 hover:border-[#22D3EE]/60 hover:bg-[#0D1628]/95 hover:pr-3.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]/70"
            >
              {/* Hover tooltip sliding left */}
              <span
                role="tooltip"
                className="pointer-events-none absolute top-1/2 right-full mr-3 -translate-y-1/2 translate-x-2 whitespace-nowrap rounded-lg border border-[#22D3EE]/30 bg-[#0A0F1C]/95 px-3 py-1.5 font-mono text-[11px] font-medium text-[#E2E8F0] opacity-0 shadow-xl backdrop-blur-xl transition-all duration-200 group-hover:translate-x-0 group-hover:opacity-100"
              >
                Ask NeuroSync AI
              </span>

              <span className="relative flex h-6 w-6 items-center justify-center rounded-lg border border-[#22D3EE]/30 bg-[#22D3EE]/12 text-[#22D3EE]">
                <span className="absolute -top-0.5 -right-0.5 h-2 w-2 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE] animate-pulse" />
                <Sparkles className="h-3.5 w-3.5" />
              </span>

              <span
                className="font-mono text-[11px] font-semibold tracking-[0.14em] text-[#E2E8F0] transition-colors group-hover:text-[#7EF9FF]"
                style={{ writingMode: 'vertical-rl' }}
              >
                NeuroSync
              </span>
            </button>
          </motion.div>

          {/* Mobile (<640px): compact bottom-right floating pill safe from header & text */}
          <motion.button
            type="button"
            id="neurosync-floating-pill-mobile"
            initial={{ opacity: 0, y: 18, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 14, scale: 0.94 }}
            transition={{ type: 'spring', stiffness: 400, damping: 30 }}
            onClick={onClick}
            aria-label="Open NeuroSync AI assistant"
            title="Ask NeuroSync AI"
            className="fixed right-3 bottom-4 z-[60] inline-flex items-center gap-2 rounded-full border border-[#22D3EE]/40 bg-[#0A0F1C]/92 px-3.5 py-2.5 text-[#F8FAFC] shadow-[0_12px_32px_-8px_rgba(6,182,212,0.5)] backdrop-blur-xl transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#22D3EE]/70 sm:hidden"
          >
            <span className="relative flex h-4.5 w-4.5 items-center justify-center text-[#22D3EE]">
              <span className="absolute -top-0.5 -right-0.5 h-1.5 w-1.5 rounded-full bg-[#22D3EE] shadow-[0_0_8px_#22D3EE] animate-pulse" />
              <Sparkles className="h-3.5 w-3.5" />
            </span>
            <span className="font-mono text-[11px] font-semibold tracking-[0.06em] text-[#E2E8F0]">
              NeuroSync
            </span>
          </motion.button>
        </>
      )}
    </AnimatePresence>
  );
}
