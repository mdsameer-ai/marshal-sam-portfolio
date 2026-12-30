import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2 } from 'lucide-react';

interface ToastProps {
  message: string | null;
}

export function Toast({ message }: ToastProps) {
  return (
    <AnimatePresence>
      {message && (
        <motion.div
          role="status"
          aria-live="polite"
          initial={{ opacity: 0, y: 18, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: 12, scale: 0.97 }}
          transition={{ type: 'spring', stiffness: 420, damping: 32 }}
          className="glass-surface fixed right-4 bottom-16 z-[95] inline-flex items-center gap-2.5 rounded-xl border border-[#22D3EE]/35 px-4 py-3 font-mono text-xs text-[#F8FAFC] shadow-[0_0_28px_rgba(34,211,238,0.18)] sm:right-5 sm:bottom-5"
        >
          <CheckCircle2 className="h-4 w-4 shrink-0 text-[#00F0FF]" />
          <span>{message}</span>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
