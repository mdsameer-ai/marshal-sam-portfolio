import { motion } from 'framer-motion';
import { GraduationCap, Layers, Terminal } from 'lucide-react';
import type { ProfileData } from '../types/portfolio';
import { sanitizeImageSrc } from '../utils/security';
import { TiltCard } from './TiltCard';

interface AboutProps {
  profile: ProfileData;
}

export function About({ profile }: AboutProps) {
  const images = profile.aboutImages
    .map((img) => ({ ...img, safeSrc: sanitizeImageSrc(img.src) }))
    .filter((img) => Boolean(img.safeSrc))
    .slice(0, 2);

  return (
    <section id="about" className="relative py-24 sm:py-30">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 flex flex-col gap-3"
        >
          <span className="font-mono text-xs tracking-[0.22em] text-[#D4AF37] uppercase">
            01 // About The Lab
          </span>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
            Engineering From First Principles
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <TiltCard glowColor="gold" maxTilt={4} className="p-7 sm:p-9">
              <p className="text-base leading-[1.82] text-[#E2E8F0] sm:text-[17px]">
                {profile.aboutBio}
              </p>

              <div className="mt-8 grid grid-cols-1 gap-4 border-t border-white/[0.08] pt-6 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#F1D57A]">
                    <GraduationCap className="h-3.5 w-3.5" />
                    <span>Track</span>
                  </div>
                  <span className="text-sm font-medium text-[#F8FAFC]">
                    B.Tech AI &amp; ML
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#38BDF8]">
                    <Terminal className="h-3.5 w-3.5" />
                    <span>Daily Focus</span>
                  </div>
                  <span className="text-sm font-medium text-[#F8FAFC]">
                    Python • ML • DSA
                  </span>
                </div>

                <div className="flex flex-col gap-1.5">
                  <div className="inline-flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]">
                    <Layers className="h-3.5 w-3.5" />
                    <span>Horizon</span>
                  </div>
                  <span className="text-sm font-medium text-[#F8FAFC]">
                    2026 – 2030 Lab
                  </span>
                </div>
              </div>
            </TiltCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.7, delay: 0.16, ease: [0.22, 1, 0.36, 1] }}
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:col-span-6 lg:grid-cols-1"
          >
            {images.map((img, idx) => (
              <TiltCard
                key={img.id}
                glowColor={idx === 0 ? 'cyan' : 'gold'}
                maxTilt={5}
                className="p-2.5"
              >
                <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#05070D]">
                  <img
                    src={img.safeSrc}
                    alt={img.alt}
                    loading="lazy"
                    className={`w-full object-cover transition-transform duration-700 group-hover:scale-[1.03] ${
                      idx === 0 ? 'aspect-[16/9]' : 'aspect-[16/8]'
                    }`}
                  />
                  <div
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, transparent 48%, rgba(5,7,13,0.86) 100%)',
                    }}
                  />
                  <div className="absolute inset-x-4 bottom-3 flex items-center justify-between">
                    <span className="font-mono text-[11px] tracking-wider text-[#F8FAFC]/90">
                      {img.caption}
                    </span>
                    <span
                      className={`h-1.5 w-8 rounded-full ${
                        idx === 0
                          ? 'bg-gradient-to-r from-[#38BDF8] to-[#D4AF37]/60'
                          : 'bg-gradient-to-r from-[#D4AF37] to-[#38BDF8]/60'
                      }`}
                    />
                  </div>
                </div>
              </TiltCard>
            ))}
          </motion.div>
        </div>
      </div>
    </section>
  );
}
