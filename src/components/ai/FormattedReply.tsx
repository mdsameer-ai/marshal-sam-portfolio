import { Fragment } from 'react';
import { sanitizeExternalUrl } from '../../utils/security';

interface FormattedReplyProps {
  text: string;
}

const INLINE_TOKEN_REGEX =
  /(`[^`\n]+`|\[[^\]\n]+\]\((?:https:\/\/[^\s)]+|mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})\)|\*\*[^*\n]+\*\*|\*[^*\n]+\*|https:\/\/[^\s)]+|mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,})/g;

const MARKDOWN_LINK_REGEX = /^\[([^\]\n]+)\]\(([^)\s]+)\)$/;

function renderInline(line: string, keyPrefix: string) {
  const parts = line.split(INLINE_TOKEN_REGEX);
  return parts.map((part, idx) => {
    const key = `${keyPrefix}-${idx}`;
    if (!part) return null;

    if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
      return (
        <code
          key={key}
          className="rounded bg-white/[0.08] px-1.5 py-0.5 font-mono text-[11px] text-[#7EF9FF]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }

    const mdLink = MARKDOWN_LINK_REGEX.exec(part);
    if (mdLink) {
      const label = mdLink[1];
      const rawUrl = mdLink[2];
      const isMailto = rawUrl.startsWith('mailto:');
      const safeHref = sanitizeExternalUrl(rawUrl, isMailto);
      if (safeHref) {
        return (
          <a
            key={key}
            href={safeHref}
            target={isMailto ? undefined : '_blank'}
            rel={isMailto ? undefined : 'noopener noreferrer'}
            className="text-[#00F0FF] underline decoration-[#00F0FF]/40 underline-offset-2 hover:text-[#7EF9FF]"
          >
            {label}
          </a>
        );
      }
      return <Fragment key={key}>{label}</Fragment>;
    }

    if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
      return (
        <strong key={key} className="font-semibold text-[#F8FAFC]">
          {part.slice(2, -2)}
        </strong>
      );
    }

    if (part.startsWith('*') && part.endsWith('*') && part.length >= 3) {
      return (
        <em key={key} className="italic text-[#E2E8F0]">
          {part.slice(1, -1)}
        </em>
      );
    }

    if (part.startsWith('https://') || part.startsWith('mailto:')) {
      const cleaned = part.replace(/[.,;:!?]+$/, '');
      const trailing = part.slice(cleaned.length);
      const safeHref = sanitizeExternalUrl(cleaned, part.startsWith('mailto:'));
      if (safeHref) {
        return (
          <Fragment key={key}>
            <a
              href={safeHref}
              target={part.startsWith('mailto:') ? undefined : '_blank'}
              rel={part.startsWith('mailto:') ? undefined : 'noopener noreferrer'}
              className="text-[#00F0FF] underline decoration-[#00F0FF]/40 underline-offset-2 hover:text-[#7EF9FF]"
            >
              {cleaned}
            </a>
            {trailing}
          </Fragment>
        );
      }
    }

    return <Fragment key={key}>{part}</Fragment>;
  });
}

export function FormattedReply({ text }: FormattedReplyProps) {
  const segments = text.split(/(```[\s\S]*?```)/g);

  return (
    <div className="space-y-2 text-xs leading-relaxed text-[#CBD5E1] sm:text-[13px]">
      {segments.map((segment, segIdx) => {
        if (!segment.trim()) return null;

        if (segment.startsWith('```') && segment.endsWith('```')) {
          const inner = segment.slice(3, -3).replace(/^[a-zA-Z0-9_-]*\n/, '');
          return (
            <pre
              key={`code-${segIdx}`}
              className="overflow-x-auto rounded-lg border border-white/[0.08] bg-[#050810]/90 p-3 font-mono text-[11px] leading-relaxed text-[#E2E8F0]"
            >
              <code>{inner}</code>
            </pre>
          );
        }

        const lines = segment.split('\n');
        return (
          <div key={`txt-${segIdx}`} className="space-y-1.5">
            {lines.map((line, lineIdx) => {
              const trimmed = line.trim();
              if (!trimmed) return null;

              if (/^[-*•]\s+/.test(trimmed)) {
                return (
                  <div key={`li-${lineIdx}`} className="flex items-start gap-2 pl-1">
                    <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-[#00F0FF]" />
                    <span>
                      {renderInline(
                        trimmed.replace(/^[-*•]\s+/, ''),
                        `${segIdx}-${lineIdx}`,
                      )}
                    </span>
                  </div>
                );
              }

              return (
                <p key={`p-${lineIdx}`}>
                  {renderInline(line, `${segIdx}-${lineIdx}`)}
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}
