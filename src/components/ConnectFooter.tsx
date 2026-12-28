import { motion } from 'framer-motion';
import { ArrowUpRight, Lock } from 'lucide-react';
import type { SocialLinkItem } from '../types/portfolio';
import { sanitizeExternalUrl } from '../utils/security';
import { LogoMark } from './LogoMark';
import { SocialIcon } from './SocialIcon';
import { TiltCard } from './TiltCard';

interface ConnectFooterProps {
  socialLinks: SocialLinkItem[];
  versionBadge: string;
  onOpenOwner: () => void;
}

export function ConnectFooter({
  socialLinks,
  versionBadge,
  onOpenOwner,
}: ConnectFooterProps) {
  const safeLinks = socialLinks
    .map((item) => ({
      ...item,
      safeUrl: sanitizeExternalUrl(item.url, item.icon === 'email'),
    }))
    .filter((item) => Boolean(item.safeUrl));

  return (
    <footer id="connect" className="relative border-t border-white/[0.07] pt-24 pb-10">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 flex flex-col gap-3"
        >
          <span className="font-mono text-xs tracking-[0.22em] text-[#D4AF37] uppercase">
            05 // Connect
          </span>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
            Verified Profiles &amp; Channels
          </h2>
          <p className="max-w-lg text-sm text-[#94A3B8]">
            Follow daily engineering logs, open-source Python &amp; DSA commits, and ML
            notebooks across my verified channels.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {safeLinks.map((item, idx) => (
            <motion.a
              key={item.id}
              href={item.safeUrl}
              target={item.icon === 'email' ? undefined : '_blank'}
              rel={item.icon === 'email' ? undefined : 'noopener noreferrer'}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: idx * 0.06,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="block rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60"
            >
              <TiltCard
                glowColor={idx % 2 === 0 ? 'gold' : 'cyan'}
                maxTilt={5}
                className="flex h-full flex-col justify-between p-5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="glass-subtle flex h-11 w-11 items-center justify-center rounded-xl text-[#F1D57A] transition-colors group-hover:text-[#38BDF8]">
                    <SocialIcon icon={item.icon} className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-[#94A3B8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#F8FAFC]" />
                </div>

                <div className="mt-5">
                  <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                    {item.label}
                  </h3>
                  <p className="mt-0.5 font-mono text-xs text-[#38BDF8]">
                    {item.handle}
                  </p>
                  {item.description && (
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                      {item.description}
                    </p>
                  )}
                </div>
              </TiltCard>
            </motion.a>
          ))}
        </div>

        <div className="mt-16 flex flex-col items-center justify-between gap-4 border-t border-white/[0.07] pt-8 sm:flex-row">
          <div className="flex items-center gap-3">
            <LogoMark size={26} />
            <p className="text-xs text-[#94A3B8]">
              © 2027 MARSHAL SAM™. All Rights Reserved.
            </p>
          </div>

          <div className="flex items-center gap-4">
            <span className="font-mono text-[10px] tracking-widest text-[#64748B] uppercase">
              {versionBadge} • Built in public
            </span>
            <button
              type="button"
              id="owner-lock-trigger"
              onClick={onOpenOwner}
              aria-label="Owner Control Panel"
              title="Owner Control Panel (Ctrl + Shift + A)"
              className="inline-flex items-center gap-1.5 rounded-lg border border-white/[0.07] bg-white/[0.02] px-2.5 py-1.5 font-mono text-[10px] text-[#64748B] transition-colors hover:border-[#D4AF37]/40 hover:text-[#F1D57A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60"
            >
              <Lock className="h-3 w-3" />
              <span>Owner</span>
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
}
