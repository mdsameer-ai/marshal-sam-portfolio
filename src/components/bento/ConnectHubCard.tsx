import { ArrowUpRight, Copy } from 'lucide-react';
import type { SocialLinkItem } from '../../types/portfolio';
import { sanitizeExternalUrl } from '../../utils/security';
import { SocialIcon } from '../SocialIcon';
import { BentoCard } from './BentoCard';

interface ConnectHubCardProps {
  socialLinks: SocialLinkItem[];
  liteMode: boolean;
  onCopy: (text: string, label: string) => void;
}

export function ConnectHubCard({
  socialLinks,
  liteMode,
  onCopy,
}: ConnectHubCardProps) {
  const safeLinks = socialLinks
    .map((item) => ({
      ...item,
      safeUrl: sanitizeExternalUrl(item.url, item.icon === 'email'),
    }))
    .filter((item) => Boolean(item.safeUrl));

  return (
    <BentoCard
      id="connect"
      accent="gold"
      liteMode={liteMode}
      className="h-full p-6 sm:p-7"
    >
      <div className="flex h-full flex-col justify-between gap-5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5B942]">
            05 // Connect Hub
          </span>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F8FAFC]">
            Let&apos;s Build &amp; Collaborate
          </h2>
          <p className="mt-1.5 text-xs text-[#94A3B8]">
            One-click verified links — copy Email straight to clipboard.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {safeLinks.map((item) => {
            const isEmail = item.icon === 'email';
            return (
              <div
                key={item.id}
                className="group flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#050810]/65 p-3 transition-colors hover:border-[#00F0FF]/40"
              >
                <a
                  href={item.safeUrl}
                  target={isEmail ? undefined : '_blank'}
                  rel={isEmail ? undefined : 'noopener noreferrer'}
                  className="flex min-w-0 flex-1 items-center gap-3 focus:outline-none"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-white/[0.08] bg-white/[0.03] text-[#CBD5E1] transition-colors group-hover:border-[#00F0FF]/35 group-hover:text-[#00F0FF]">
                    <SocialIcon icon={item.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-sm font-medium text-[#F8FAFC]">
                      {item.label}
                    </p>
                    <p className="truncate font-mono text-[10px] text-[#94A3B8]">
                      {item.handle}
                    </p>
                  </div>
                </a>

                {isEmail ? (
                  <button
                    type="button"
                    id="copy-email-btn"
                    onClick={() => onCopy(item.handle, 'Email')}
                    aria-label="Copy email address"
                    title="Copy email"
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-white/10 bg-white/[0.04] text-[#CBD5E1] transition-colors hover:border-[#F5B942]/50 hover:text-[#F5B942]"
                  >
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                ) : (
                  <a
                    href={item.safeUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Open ${item.label}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#64748B] transition-colors group-hover:text-[#00F0FF]"
                  >
                    <ArrowUpRight className="h-4 w-4" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </BentoCard>
  );
}
