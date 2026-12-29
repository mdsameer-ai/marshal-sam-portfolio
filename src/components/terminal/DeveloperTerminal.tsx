import { useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { Terminal as TerminalIcon } from 'lucide-react';
import { ROADMAP_PHASES } from '../../data/labData';
import type { PortfolioData, TerminalCommandName } from '../../types/portfolio';
import { BentoCard } from '../bento/BentoCard';

interface DeveloperTerminalProps {
  data: PortfolioData;
  liteMode: boolean;
}

interface HistoryEntry {
  id: number;
  command: string;
  lines: string[];
  tone?: 'normal' | 'accent' | 'error';
}

const COMMAND_CHIPS: TerminalCommandName[] = [
  'help',
  'about',
  'skills',
  'projects',
  'roadmap',
  'socials',
  'clear',
];

function evaluateCommand(
  raw: string,
  data: PortfolioData,
): { lines: string[]; tone?: 'normal' | 'accent' | 'error'; clear?: boolean } {
  const cmd = raw.trim().toLowerCase();

  switch (cmd) {
    case 'help':
      return {
        tone: 'accent',
        lines: [
          'Available commands:',
          '  about     — Identity, college & engineering focus',
          '  skills    — Current stack with honest stage labels',
          '  projects  — Shipped & in-progress builds',
          '  roadmap   — 4-year B.Tech AI/ML trajectory (2026–2030)',
          '  socials   — Verified profiles, YouTube & email',
          '  clear     — Clear terminal output',
        ],
      };

    case 'about':
      return {
        lines: [
          'Mohammad Sameer (Brand: MARSHAL SAM)',
          'Role    : 1st-Year B.Tech CSE (AI & ML) Student',
          'Campus  : Bansal Institute of Engineering & Technology (AKTU), Lucknow',
          'Focus   : Python, C, ML, DSA, AI Tools, React, Three.js, TypeScript',
          'Mission : Engineering intelligent systems from first principles.',
        ],
      };

    case 'skills':
      return {
        lines: data.skills.map(
          (skill) =>
            `  • ${skill.name.padEnd(18)} [${skill.stage}]`,
        ),
      };

    case 'projects':
      return {
        lines: data.projects.flatMap((p) => [
          `  ▸ ${p.title} (${p.status})`,
          `    ${p.summary}`,
        ]),
      };

    case 'roadmap':
      return {
        tone: 'accent',
        lines: ROADMAP_PHASES.map(
          (phase) =>
            `  ${phase.active ? '●' : '○'} ${phase.year} — ${phase.title}: ${phase.items}`,
        ),
      };

    case 'socials': {
      const hasEmail = data.socialLinks.some((link) => link.icon === 'email');
      const normalized = data.socialLinks.map((link) =>
        link.icon === 'youtube' && link.url.includes('results?search_query=MARSHALs')
          ? { ...link, url: 'https://www.youtube.com/@MARSHALs_SAM' }
          : link,
      );
      const hasYoutube = normalized.some((link) => link.icon === 'youtube');
      const withYoutube = hasYoutube
        ? normalized
        : [
            ...normalized,
            {
              id: 'social-youtube-default',
              label: 'YouTube',
              handle: 'MARSHALs SAM',
              url: 'https://www.youtube.com/@MARSHALs_SAM',
              icon: 'youtube' as const,
            },
          ];
      const links = hasEmail
        ? withYoutube
        : [
            ...withYoutube,
            {
              id: 'social-email-default',
              label: 'Email',
              handle: 'mdsameeransari669@gmail.com',
              url: 'mailto:mdsameeransari669@gmail.com',
              icon: 'email' as const,
            },
          ];
      return {
        lines: links.map(
          (link) => `  ${link.label.padEnd(12)} ${link.handle}  →  ${link.url}`,
        ),
      };
    }

    case 'clear':
      return { lines: [], clear: true };

    default:
      return {
        tone: 'error',
        lines: [
          `command not found: ${raw.trim() || '(empty)'}`,
          'Type "help" or tap one of the command chips below.',
        ],
      };
  }
}

export function DeveloperTerminal({ data, liteMode }: DeveloperTerminalProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const nextIdRef = useRef(2);
  const [input, setInput] = useState('');
  const [cmdHistory, setCmdHistory] = useState<string[]>([]);
  const [historyCursor, setHistoryCursor] = useState(-1);
  const [entries, setEntries] = useState<HistoryEntry[]>([
    {
      id: 1,
      command: 'help',
      tone: 'accent',
      lines: [
        'Welcome to MARSHAL SAM interactive CLI (v2.0).',
        'Try: help | about | skills | projects | roadmap | socials | clear',
      ],
    },
  ]);

  const execute = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return;

    const result = evaluateCommand(trimmed, data);
    setCmdHistory((prev) => [trimmed, ...prev.slice(0, 19)]);
    setHistoryCursor(-1);
    setInput('');

    if (result.clear) {
      setEntries([]);
      return;
    }

    const id = nextIdRef.current;
    nextIdRef.current += 1;
    setEntries((prev) => [
      ...prev.slice(-14),
      { id, command: trimmed, lines: result.lines, tone: result.tone },
    ]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (cmdHistory.length === 0) return;
      const next = Math.min(historyCursor + 1, cmdHistory.length - 1);
      setHistoryCursor(next);
      setInput(cmdHistory[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (historyCursor <= 0) {
        setHistoryCursor(-1);
        setInput('');
        return;
      }
      const next = historyCursor - 1;
      setHistoryCursor(next);
      setInput(cmdHistory[next]);
    }
  };

  return (
    <section
      id="terminal"
      aria-label="Interactive developer terminal"
      className="relative z-10 mx-auto w-full max-w-6xl px-5 pt-4 pb-20 sm:px-8 sm:pb-24 scroll-mt-24"
    >
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
      >
        <BentoCard accent="gold" liteMode={liteMode} className="overflow-hidden">
          {/* Terminal Window Chrome */}
          <div className="flex items-center justify-between border-b border-white/[0.08] bg-[#050810]/85 px-4 py-3 sm:px-5">
            <div className="flex items-center gap-2">
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-white/15" />
              <span className="h-2.5 w-2.5 rounded-full bg-[#00F0FF]/55" />
              <span className="ml-2 inline-flex items-center gap-1.5 font-mono text-[11px] text-[#94A3B8]">
                <TerminalIcon className="h-3.5 w-3.5 text-[#00F0FF]" />
                <span>sameer@marshal-sam: ~</span>
              </span>
            </div>
            <span className="font-mono text-[10px] text-[#64748B]">zsh • interactive</span>
          </div>

          {/* Output Body */}
          <div
            onClick={() => inputRef.current?.focus()}
            className="min-h-[220px] max-h-[340px] cursor-text overflow-y-auto bg-[#050810]/70 p-4 font-mono text-xs leading-relaxed sm:p-5"
          >
            {entries.map((entry) => (
              <div key={entry.id} className="mb-3.5">
                <p className="text-[#E2E8F0]">
                  <span className="text-[#00F0FF]">sameer@marshal-sam</span>
                  <span className="text-[#64748B]">:</span>
                  <span className="text-[#F5B942]">~</span>
                  <span className="text-[#64748B]">$ </span>
                  <span>{entry.command}</span>
                </p>
                <div
                  className={`mt-1 whitespace-pre-wrap break-words pl-1 ${
                    entry.tone === 'error'
                      ? 'text-rose-300'
                      : entry.tone === 'accent'
                        ? 'text-[#CBD5E1]'
                        : 'text-[#94A3B8]'
                  }`}
                >
                  {entry.lines.join('\n')}
                </div>
              </div>
            ))}

            <form
              onSubmit={(e) => {
                e.preventDefault();
                execute(input);
              }}
              className="flex items-center gap-1"
            >
              <label htmlFor="cli-input" className="shrink-0 select-none">
                <span className="text-[#00F0FF]">sameer@marshal-sam</span>
                <span className="text-[#64748B]">:</span>
                <span className="text-[#F5B942]">~</span>
                <span className="text-[#64748B]">$ </span>
              </label>
              <input
                ref={inputRef}
                id="cli-input"
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleKeyDown}
                autoComplete="off"
                spellCheck={false}
                placeholder="type a command (e.g. about)"
                className="w-full min-w-0 bg-transparent text-[#F8FAFC] placeholder-[#475569] focus:outline-none"
              />
            </form>
          </div>

          {/* Clickable Mobile Command Chips */}
          <div className="flex flex-wrap items-center gap-1.5 border-t border-white/[0.08] bg-white/[0.018] px-4 py-3 sm:px-5">
            <span className="mr-1 font-mono text-[10px] uppercase tracking-wider text-[#64748B]">
              Run:
            </span>
            {COMMAND_CHIPS.map((cmd) => (
              <button
                key={cmd}
                type="button"
                id={`cli-chip-${cmd}`}
                onClick={() => execute(cmd)}
                className="rounded-lg border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-[#CBD5E1] transition-colors hover:border-[#00F0FF]/50 hover:bg-[#00F0FF]/10 hover:text-[#7EF9FF]"
              >
                {cmd}
              </button>
            ))}
          </div>
        </BentoCard>
      </motion.div>
    </section>
  );
}
