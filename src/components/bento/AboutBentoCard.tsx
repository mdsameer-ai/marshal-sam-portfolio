import { GraduationCap, MapPin, Target } from 'lucide-react';
import type { ProfileData } from '../../types/portfolio';
import { sanitizeImageSrc } from '../../utils/security';
import { BentoCard } from './BentoCard';

interface AboutBentoCardProps {
  profile: ProfileData;
  liteMode: boolean;
}

export function AboutBentoCard({ profile, liteMode }: AboutBentoCardProps) {
  const images = profile.aboutImages
    .map((img) => ({ ...img, safeSrc: sanitizeImageSrc(img.src) }))
    .filter((img) => Boolean(img.safeSrc))
    .slice(0, 2);

  return (
    <BentoCard
      id="about"
      accent="cyan"
      liteMode={liteMode}
      className="h-full p-6 sm:p-7"
    >
      <div className="flex h-full flex-col justify-between gap-6">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#00F0FF]">
            01 // About &amp; Philosophy
          </span>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-[1.65rem]">
            First-Principles AI Engineering From Day One
          </h2>
          <p className="mt-4 text-sm leading-[1.78] text-[#CBD5E1]">
            {profile.aboutBio}
          </p>

          <div className="mt-5 grid grid-cols-1 gap-3 border-t border-white/[0.07] pt-5 sm:grid-cols-3">
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#00F0FF]">
                <GraduationCap className="h-3.5 w-3.5" />
                <span>Degree</span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#F8FAFC]">
                B.Tech CSE (AI &amp; ML)
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#F5B942]">
                <MapPin className="h-3.5 w-3.5" />
                <span>Campus</span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#F8FAFC]">
                BIET (AKTU), Lucknow
              </p>
            </div>
            <div className="rounded-xl border border-white/[0.06] bg-white/[0.02] p-3">
              <div className="flex items-center gap-1.5 font-mono text-[10px] uppercase text-[#94A3B8]">
                <Target className="h-3.5 w-3.5" />
                <span>Horizon</span>
              </div>
              <p className="mt-1 text-xs font-medium text-[#F8FAFC]">
                2026 – 2030 Lab
              </p>
            </div>
          </div>
        </div>

        {images.length > 0 && (
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {images.map((img) => (
              <div
                key={img.id}
                className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#050810]"
              >
                <img
                  src={img.safeSrc}
                  alt={img.alt}
                  width={600}
                  height={338}
                  loading="lazy"
                  className="aspect-[16/9] w-full object-cover transition-transform duration-700 hover:scale-[1.03]"
                />
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background:
                      'linear-gradient(180deg, transparent 48%, rgba(5,8,16,0.86) 100%)',
                  }}
                />
                <span className="absolute bottom-2.5 left-3 font-mono text-[10px] tracking-wide text-[#E2E8F0]">
                  {img.caption}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    </BentoCard>
  );
}
