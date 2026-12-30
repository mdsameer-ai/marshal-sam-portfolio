import { motion } from 'framer-motion';
import { ArrowDownRight, Command, Download, Sparkles, Terminal } from 'lucide-react';
import { VISUAL_EXPERIMENTS } from '../../data/labData';
import type { ProfileData } from '../../types/portfolio';
import { sanitizeExternalUrl } from '../../utils/security';
import { MagneticButton } from './MagneticButton';
import { NeuralFieldCanvas } from './NeuralFieldCanvas';

interface SpatialHeroProps {
  profile: ProfileData;
  liteMode: boolean;
  onOpenCommand: () => void;
}

export function SpatialHero({
  profile,
  liteMode,
  onOpenCommand,
}: SpatialHeroProps) {
  const safeResumeUrl = profile.resumeEnabled
    ? sanitizeExternalUrl(profile.resumeUrl, false)
    : '';

  return (
    <section
      id="home"
      className="relative flex min-h-[92vh] items-center overflow-hidden pt-26 pb-16 sm:pt-32 sm:pb-20"
    >
      <NeuralFieldCanvas disabled={liteMode} />

      {/* Subtle dark ambient fade blended seamlessly into obsidian background */}
      <div
        className="pointer-events-none absolute top-1/3 left-1/2 h-[340px] w-[520px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[110px]"
        style={{
          background:
            'radial-gradient(ellipse, rgba(0,240,255,0.038) 0%, rgba(245,185,66,0.022) 52%, transparent 74%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto w-full max-w-6xl px-5 sm:px-8">
        <div className="mx-auto flex max-w-4xl flex-col items-center text-center">
          {/* Minimalist Golden/Cyan AI Neural Node Emblem */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
            className="mb-5 flex items-center justify-center"
            aria-hidden="true"
          >
            <svg
              width="38"
              height="38"
              viewBox="0 0 40 40"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className={liteMode ? '' : 'drop-shadow-[0_0_14px_rgba(0,240,255,0.22)]'}
            >
              <line x1="20" y1="7" x2="32" y2="20" stroke="#00F0FF" strokeOpacity="0.45" strokeWidth="1" />
              <line x1="32" y1="20" x2="20" y2="33" stroke="#F5B942" strokeOpacity="0.45" strokeWidth="1" />
              <line x1="20" y1="33" x2="8" y2="20" stroke="#00F0FF" strokeOpacity="0.38" strokeWidth="1" />
              <line x1="8" y1="20" x2="20" y2="7" stroke="#F5B942" strokeOpacity="0.4" strokeWidth="1" />
              <line x1="20" y1="7" x2="20" y2="33" stroke="#94A3B8" strokeOpacity="0.22" strokeWidth="0.8" />
              <line x1="8" y1="20" x2="32" y2="20" stroke="#94A3B8" strokeOpacity="0.22" strokeWidth="0.8" />
              <circle cx="20" cy="7" r="2.1" fill="#00F0FF" />
              <circle cx="32" cy="20" r="1.9" fill="#F5B942" />
              <circle cx="20" cy="33" r="1.9" fill="#00F0FF" fillOpacity="0.85" />
              <circle cx="8" cy="20" r="1.9" fill="#F5B942" fillOpacity="0.85" />
              <circle cx="20" cy="20" r="3" fill="#050810" stroke="#00F0FF" strokeWidth="1.2" />
              <circle cx="20" cy="20" r="1.15" fill="#F5B942" />
            </svg>
          </motion.div>

          {/* Live Status Pill */}
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
            className="glass-chip mb-7 inline-flex items-center gap-2.5 rounded-full px-4 py-1.5"
          >
            <span className="h-2 w-2 shrink-0 rounded-full bg-[#00F0FF] shadow-[0_0_10px_#00F0FF]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.06em] text-[#E2E8F0]">
              {profile.statusPill}
            </span>
          </motion.div>

          {/* Main Spatial Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
            className="font-display text-4xl font-semibold tracking-[-0.035em] text-[#F8FAFC] sm:text-6xl sm:leading-[1.04] lg:text-[4.55rem]"
          >
            Engineering Intelligent Systems,{' '}
            <span className="text-gradient-accent">Not Just Code.</span>
          </motion.h1>

          {/* Identity & Subheadline */}
          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.14, ease: [0.22, 1, 0.36, 1] }}
            className="mt-6 max-w-2xl text-sm leading-relaxed text-[#CBD5E1] sm:text-base lg:text-[17px]"
          >
            <span className="font-medium text-[#F8FAFC]">Mohammad Sameer</span>{' '}
            <span className="text-white/30">•</span> 1st-Year B.Tech CSE (AI &amp; ML)
            at Bansal Institute of Engineering &amp; Technology (AKTU), Lucknow.{' '}
            Practicing Python, C, Machine Learning, DSA, React, TypeScript &amp; Three.js.
          </motion.p>

          {/* Magnetic CTAs */}
          <motion.div
            initial={{ opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="mt-9 flex flex-wrap items-center justify-center gap-3.5"
          >
            <MagneticButton
              id="hero-cta-lab"
              href="#lab"
              disabled={liteMode}
              className="btn-cyan inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold tracking-tight transition-all duration-200"
            >
              <span>Explore Live Lab</span>
              <ArrowDownRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              id="hero-cta-ai"
              onClick={onOpenCommand}
              disabled={liteMode}
              className="glass-surface inline-flex items-center gap-2.5 rounded-xl px-5 py-3 text-sm font-medium text-[#F8FAFC] transition-all duration-200 hover:border-[#00F0FF]/45 hover:text-[#7EF9FF]"
            >
              <Sparkles className="h-4 w-4 text-[#00F0FF]" />
              <span>Launch AI Assistant</span>
              <kbd className="inline-flex items-center gap-0.5 rounded-md border border-white/15 bg-white/[0.06] px-1.5 py-0.5 font-mono text-[10px] text-[#CBD5E1]">
                <Command className="h-2.5 w-2.5" />K
              </kbd>
            </MagneticButton>

            {safeResumeUrl && (
              <MagneticButton
                id="hero-cta-resume"
                href={safeResumeUrl}
                disabled={liteMode}
                className="inline-flex items-center gap-2 rounded-xl border border-[#F5B942]/35 bg-[#F5B942]/10 px-5 py-3 text-sm font-medium text-[#F5B942] transition-colors hover:border-[#F5B942]/65"
              >
                <Download className="h-4 w-4" />
                <span>Resume</span>
              </MagneticButton>
            )}
          </motion.div>

          {/* Compact High-Craft Lab Snapshot Strip */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, delay: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="mt-14 w-full max-w-4xl"
          >
            <div className="glass-surface flex flex-col items-stretch justify-between gap-4 rounded-2xl p-3 sm:flex-row sm:items-center sm:px-5 sm:py-3.5">
              <div className="flex items-center gap-3 overflow-x-auto no-scrollbar py-0.5">
                {VISUAL_EXPERIMENTS.slice(0, 3).map((exp, idx) => (
                  <a
                    key={exp.id}
                    href="#builds"
                    className="group flex shrink-0 items-center gap-2.5 rounded-xl border border-white/[0.07] bg-white/[0.025] p-1.5 pr-3 transition-colors hover:border-[#00F0FF]/35"
                  >
                    <img
                      src={exp.src}
                      alt={exp.alt}
                      width={56}
                      height={42}
                      loading={idx === 0 ? 'eager' : 'lazy'}
                      className="h-9 w-12 rounded-lg object-cover"
                    />
                    <div className="text-left">
                      <p className="font-mono text-[9px] tracking-wider text-[#00F0FF]">
                        {exp.code} // 3D
                      </p>
                      <p className="text-[11px] font-medium text-[#E2E8F0] transition-colors group-hover:text-white">
                        {exp.title}
                      </p>
                    </div>
                  </a>
                ))}
              </div>

              <a
                href="#terminal"
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2 font-mono text-[11px] text-[#94A3B8] transition-colors hover:border-[#F5B942]/45 hover:text-[#F5B942]"
              >
                <Terminal className="h-3.5 w-3.5" />
                <span>sameer@marshal-sam:~$</span>
              </a>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
