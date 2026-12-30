import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Command, Menu, Sparkles, X, Zap } from 'lucide-react';
import { LogoMark } from './LogoMark';

interface NavbarProps {
  versionBadge: string;
  liteMode: boolean;
  onToggleLiteMode: () => void;
  onOpenNeuroSync: () => void;
}

const NAV_LINKS = [
  { label: 'About', href: '#about' },
  { label: 'Lab', href: '#lab' },
  { label: 'Builds', href: '#builds' },
  { label: 'Stack', href: '#tech-stack' },
  { label: 'CLI', href: '#terminal' },
  { label: 'Connect', href: '#connect' },
];

export function Navbar({
  versionBadge,
  liteMode,
  onToggleLiteMode,
  onOpenNeuroSync,
}: NavbarProps) {
  const [scrolled, setScrolled] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 18);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'border-b border-white/[0.08] bg-[#050810]/85 backdrop-blur-xl'
          : 'border-b border-transparent bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:h-[70px] sm:px-8">
        <a
          href="#home"
          id="nav-brand-logo"
          className="group flex shrink-0 items-center gap-2.5 rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-[#00F0FF]/60"
        >
          <LogoMark
            size={32}
            className="transition-transform duration-300 group-hover:scale-105"
          />
          <div className="flex items-center gap-2">
            <span className="font-display text-sm font-semibold tracking-[0.18em] text-[#F8FAFC]">
              MARSHAL SAM
            </span>
            <span className="hidden rounded-md border border-[#F5B942]/30 bg-[#F5B942]/10 px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#F5B942] sm:inline-block">
              {versionBadge}
            </span>
          </div>
        </a>

        <nav aria-label="Primary navigation" className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-1.5 text-xs font-medium text-[#94A3B8] transition-colors hover:bg-white/[0.04] hover:text-[#F8FAFC]"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          {/* Performance Mode Toggle */}
          <button
            type="button"
            id="perf-mode-toggle"
            onClick={onToggleLiteMode}
            aria-pressed={liteMode}
            title={
              liteMode
                ? 'Lite Mode active (canvas & blur disabled). Click for Full Visuals.'
                : 'Full Visuals active. Click to switch to Lite Mode.'
            }
            className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 font-mono text-[10px] transition-colors ${
              liteMode
                ? 'border-[#F5B942]/40 bg-[#F5B942]/12 text-[#F5B942]'
                : 'border-white/[0.09] bg-white/[0.03] text-[#94A3B8] hover:border-[#00F0FF]/40 hover:text-[#00F0FF]'
            }`}
          >
            <Zap className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">{liteMode ? 'Lite' : 'Full'}</span>
          </button>

          {/* NeuroSync AI Assistant Trigger */}
          <button
            type="button"
            id="nav-neurosync-trigger"
            onClick={onOpenNeuroSync}
            aria-label="Open NeuroSync AI assistant"
            className="glass-chip inline-flex items-center gap-1.5 rounded-xl px-2.5 py-1.5 text-xs font-medium text-[#E2E8F0] transition-colors hover:border-[#22D3EE]/45 hover:text-[#22D3EE] sm:px-3"
          >
            <Sparkles className="h-3.5 w-3.5 text-[#22D3EE]" />
            <span className="hidden sm:inline">NeuroSync</span>
            <kbd className="hidden items-center gap-0.5 rounded border border-white/15 bg-white/[0.06] px-1 py-0.5 font-mono text-[9px] text-[#94A3B8] md:inline-flex">
              <Command className="h-2.5 w-2.5" />K
            </kbd>
          </button>

          <button
            type="button"
            id="nav-mobile-toggle"
            onClick={() => setDrawerOpen((prev) => !prev)}
            aria-label={drawerOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={drawerOpen}
            className="glass-chip inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#F8FAFC] lg:hidden"
          >
            {drawerOpen ? <X className="h-4.5 w-4.5" /> : <Menu className="h-4.5 w-4.5" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {drawerOpen && (
          <motion.nav
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            aria-label="Mobile navigation"
            className="overflow-hidden border-b border-white/[0.08] bg-[#050810]/96 backdrop-blur-xl lg:hidden"
          >
            <div className="mx-auto grid max-w-6xl grid-cols-2 gap-1.5 px-4 py-4">
              {NAV_LINKS.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setDrawerOpen(false)}
                  className="rounded-xl border border-white/[0.06] bg-white/[0.02] px-4 py-2.5 text-sm font-medium text-[#CBD5E1] hover:border-[#00F0FF]/35 hover:text-[#F8FAFC]"
                >
                  {link.label}
                </a>
              ))}
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
