import { motion } from 'framer-motion';
import { ArrowDownRight, Download, Send } from 'lucide-react';
import type { ProfileData } from '../types/portfolio';
import { sanitizeExternalUrl } from '../utils/security';
import { NeuralCore3D } from './NeuralCore3D';

interface HeroProps {
  profile: ProfileData;
}

export function Hero({ profile }: HeroProps) {
  const safeResumeUrl = profile.resumeEnabled
    ? sanitizeExternalUrl(profile.resumeUrl, false)
    : '';

  return (
    <section
      id="home"
      className="relative flex min-h-screen items-center overflow-hidden pt-24 pb-16 sm:pt-28"
    >
      <div className="noise-overlay absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute top-1/4 left-1/2 h-[540px] w-[760px] -translate-x-1/2 rounded-full blur-[120px]"
        style={{
          background:
            'radial-gradient(ellipse, rgba(56,189,248,0.08) 0%, rgba(212,175,55,0.05) 45%, transparent 72%)',
        }}
        aria-hidden="true"
      />

      <div className="relative z-10 mx-auto grid w-full max-w-6xl grid-cols-1 items-center gap-10 px-5 sm:px-8 lg:grid-cols-12 lg:gap-6">
        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
          className="order-2 flex flex-col items-start lg:order-1 lg:col-span-7"
        >
          <div className="glass-subtle mb-6 inline-flex items-center gap-2.5 rounded-full px-3.5 py-1.5">
            <span className="h-2 w-2 rounded-full bg-[#38BDF8] shadow-[0_0_10px_#38BDF8]" />
            <span className="font-mono text-[11px] font-medium tracking-[0.16em] text-[#E2E8F0] uppercase">
              {profile.statusPill}
            </span>
          </div>

          <h1 className="font-display text-5xl font-bold tracking-[0.06em] text-[#F8FAFC] sm:text-6xl lg:text-[4.6rem] lg:leading-[1.03]">
            MARSHAL <span className="text-metallic">SAM</span>
          </h1>

          <p className="mt-5 max-w-xl font-display text-lg font-medium leading-snug text-[#F8FAFC]/95 sm:text-xl">
            {profile.heroIntro}
          </p>

          <p className="mt-4 max-w-xl text-sm leading-relaxed text-[#94A3B8] sm:text-base">
            {profile.heroTagline}
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-3.5">
            <a
              href="#projects"
              id="hero-cta-builds"
              className="gold-btn inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-semibold tracking-wide transition-all duration-200 hover:-translate-y-0.5"
            >
              <span>View Builds</span>
              <ArrowDownRight className="h-4 w-4" />
            </a>

            <a
              href="#connect"
              id="hero-cta-connect"
              className="glass-subtle inline-flex items-center gap-2 rounded-xl px-6 py-3 text-sm font-medium text-[#F8FAFC] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#38BDF8]/45 hover:bg-white/[0.06]"
            >
              <Send className="h-4 w-4 text-[#38BDF8]" />
              <span>Connect</span>
            </a>

            {safeResumeUrl && (
              <a
                href={safeResumeUrl}
                id="hero-cta-resume"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-xl border border-[#D4AF37]/35 bg-[#D4AF37]/10 px-5 py-3 text-sm font-medium text-[#F1D57A] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4AF37]/60 hover:bg-[#D4AF37]/15"
              >
                <Download className="h-4 w-4" />
                <span>Download Resume</span>
              </a>
            )}
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6 border-t border-white/[0.07] pt-6 font-mono text-[11px] tracking-wider text-[#94A3B8]">
            <div>
              <span className="text-[#F1D57A]">01</span>{' '}
              <span className="uppercase">YEAR • B.TECH CSE (AI &amp; ML)</span>
            </div>
            <div className="h-3 w-px bg-white/15" aria-hidden="true" />
            <div>
              <span className="text-[#38BDF8]">{profile.versionBadge}</span>{' '}
              <span className="uppercase">LIVING PORTFOLIO</span>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.92 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.85, delay: 0.2, ease: [0.22, 1, 0.36, 1] }}
          className="order-1 flex items-center justify-center lg:order-2 lg:col-span-5"
        >
          <NeuralCore3D />
        </motion.div>
      </div>
    </section>
  );
}
