import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { LogoMark } from './LogoMark';

export function Preloader() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    const delay = prefersReduced ? 350 : 950;
    const timer = window.setTimeout(() => setVisible(false), delay);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <AnimatePresence>
      {visible && (
        <motion.div
          key="marshal-preloader"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0, filter: 'blur(8px)' }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-[#05070D]"
          aria-label="Loading MARSHAL SAM"
        >
          <div
            className="pointer-events-none absolute h-72 w-72 rounded-full blur-3xl"
            style={{
              background:
                'radial-gradient(circle, rgba(212,175,55,0.18) 0%, rgba(56,189,248,0.12) 48%, transparent 74%)',
            }}
          />

          <motion.div
            initial={{ scale: 0.86, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="relative flex flex-col items-center gap-5"
          >
            <div className="relative">
              <div
                className="absolute -inset-3 rounded-full opacity-60 blur-xl"
                style={{
                  background:
                    'linear-gradient(135deg, rgba(212,175,55,0.45), rgba(56,189,248,0.35))',
                }}
              />
              <LogoMark size={76} className="relative" />
            </div>

            <motion.p
              initial={{ opacity: 0, letterSpacing: '0.46em' }}
              animate={{ opacity: 1, letterSpacing: '0.32em' }}
              transition={{ duration: 0.65, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="font-display text-xl font-semibold text-[#F8FAFC] sm:text-2xl pl-[0.32em]"
            >
              MARSHAL SAM
            </motion.p>

            <div className="h-px w-36 overflow-hidden rounded-full bg-white/10">
              <motion.div
                initial={{ x: '-100%' }}
                animate={{ x: '0%' }}
                transition={{ duration: 0.85, ease: [0.22, 1, 0.36, 1] }}
                className="h-full w-full"
                style={{
                  background:
                    'linear-gradient(90deg, rgba(212,175,55,0.2), #D4AF37, #38BDF8)',
                }}
              />
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
