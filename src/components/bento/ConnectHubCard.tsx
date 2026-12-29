import { useEffect, useState } from 'react';
import { ArrowUpRight, Check, Copy } from 'lucide-react';
import type { SocialLinkItem } from '../../types/portfolio';
import { sanitizeExternalUrl } from '../../utils/security';
import { SocialIcon } from '../SocialIcon';
import { BentoCard } from './BentoCard';

const OWNER_CONTACT_EMAIL = 'mdsameeransari669@gmail.com';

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
  const [copiedEmail, setCopiedEmail] = useState(false);

  useEffect(() => {
    if (!copiedEmail) return;
    const t = window.setTimeout(() => setCopiedEmail(false), 2000);
    return () => window.clearTimeout(t);
  }, [copiedEmail]);

  const sanitized = socialLinks
    .map((item) => {
      const resolvedUrl =
        item.icon === 'youtube' && item.url.includes('results?search_query=MARSHALs')
          ? 'https://www.youtube.com/@MARSHALs_SAM'
          : item.url;
      return {
        ...item,
        url: resolvedUrl,
        safeUrl: sanitizeExternalUrl(resolvedUrl, item.icon === 'email'),
      };
    })
    .filter((item) => Boolean(item.safeUrl));

  // Ensure direct owner email always remains reachable even if an older cloud doc omitted it.
  const hasEmail = sanitized.some((item) => item.icon === 'email');
  const safeLinks = hasEmail
    ? sanitized
    : [
        ...sanitized,
        {
          id: 'social-email-default',
          label: 'Email',
          handle: OWNER_CONTACT_EMAIL,
          url: `mailto:${OWNER_CONTACT_EMAIL}`,
          safeUrl: `mailto:${OWNER_CONTACT_EMAIL}`,
          icon: 'email' as const,
          description: 'Collaborations & direct contact',
        },
      ];

  const handleCopyEmail = (address: string) => {
    onCopy(address, 'Email');
    setCopiedEmail(true);
  };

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
            Verified channels and direct email — click to message or copy in one tap.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {safeLinks.map((item) => {
            const isEmail = item.icon === 'email';
            if (isEmail) {
              return (
                <div
                  key={item.id}
                  className="group flex flex-col justify-between gap-2.5 rounded-xl border border-white/[0.08] bg-[#050810]/65 p-3 transition-colors hover:border-[#00F0FF]/45"
                >
                  <a
                    id="contact-email-link"
                    href={item.safeUrl}
                    className="flex min-w-0 items-center gap-3 focus:outline-none"
                  >
                    <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#00F0FF]/25 bg-[#00F0FF]/[0.06] text-[#00F0FF] transition-colors group-hover:border-[#00F0FF]/55">
                      <SocialIcon icon="email" className="h-4 w-4" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate font-display text-sm font-medium text-[#F8FAFC]">
                        {item.label}
                      </p>
                      <p className="break-all font-mono text-[10px] text-[#7EF9FF] sm:truncate">
                        {item.handle}
                      </p>
                    </div>
                  </a>

                  <button
                    type="button"
                    id="copy-email-btn"
                    onClick={() => handleCopyEmail(item.handle)}
                    aria-label="Copy email address"
                    className={`inline-flex w-full items-center justify-center gap-1.5 rounded-lg border px-2.5 py-1.5 font-mono text-[10px] font-medium transition-all ${
                      copiedEmail
                        ? 'border-[#00F0FF]/60 bg-[#00F0FF]/15 text-[#7EF9FF]'
                        : 'border-white/10 bg-white/[0.04] text-[#CBD5E1] hover:border-[#00F0FF]/45 hover:bg-[#00F0FF]/[0.08] hover:text-[#00F0FF]'
                    }`}
                  >
                    {copiedEmail ? (
                      <>
                        <Check className="h-3 w-3" />
                        <span>Email copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy Email</span>
                      </>
                    )}
                  </button>
                </div>
              );
            }

            return (
              <div
                key={item.id}
                className="group flex items-center justify-between gap-2 rounded-xl border border-white/[0.08] bg-[#050810]/65 p-3 transition-colors hover:border-[#00F0FF]/40"
              >
                <a
                  href={item.safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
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

                <a
                  href={item.safeUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`Open ${item.label}`}
                  className="inline-flex h-8 w-8 shrink-0 items-center justify-center text-[#64748B] transition-colors group-hover:text-[#00F0FF]"
                >
                  <ArrowUpRight className="h-4 w-4" />
                </a>
              </div>
            );
          })}
        </div>
      </div>
    </BentoCard>
  );
}
