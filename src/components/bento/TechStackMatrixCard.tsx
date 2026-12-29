import { useState } from 'react';
import type { SkillItem } from '../../types/portfolio';
import { BentoCard } from './BentoCard';

interface TechStackMatrixCardProps {
  skills: SkillItem[];
  liteMode: boolean;
}

export function TechStackMatrixCard({
  skills,
  liteMode,
}: TechStackMatrixCardProps) {
  const [selectedId, setSelectedId] = useState<string>(skills[0]?.id ?? '');
  const selected = skills.find((s) => s.id === selectedId) ?? skills[0];

  return (
    <BentoCard
      id="tech-stack"
      accent="cyan"
      liteMode={liteMode}
      className="h-full p-6 sm:p-7"
    >
      <div className="flex h-full flex-col justify-between gap-5">
        <div>
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#00F0FF]">
            04 // Tech Stack Matrix
          </span>
          <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F8FAFC]">
            Tools &amp; Core Stack
          </h2>
          <p className="mt-1.5 text-xs text-[#94A3B8]">
            Select any badge to inspect its honest learning stage.
          </p>

          <div className="mt-5 flex flex-wrap gap-2">
            {skills.map((skill) => {
              const active = selected?.id === skill.id;
              return (
                <button
                  key={skill.id}
                  type="button"
                  onClick={() => setSelectedId(skill.id)}
                  className={`rounded-lg border px-3 py-1.5 font-mono text-[11px] transition-all duration-200 ${
                    active
                      ? 'border-[#00F0FF]/60 bg-[#00F0FF]/12 text-[#00F0FF] shadow-[0_0_16px_rgba(0,240,255,0.16)]'
                      : 'border-white/[0.08] bg-white/[0.025] text-[#CBD5E1] grayscale hover:border-[#00F0FF]/45 hover:bg-[#00F0FF]/[0.07] hover:text-[#00F0FF] hover:grayscale-0'
                  }`}
                >
                  {skill.name}
                </button>
              );
            })}
          </div>
        </div>

        {selected && (
          <div className="rounded-xl border border-white/[0.08] bg-[#050810]/65 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-display text-sm font-semibold text-[#F8FAFC]">
                {selected.name}
              </span>
              <span className="rounded-full border border-[#F5B942]/30 bg-[#F5B942]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#F5B942]">
                {selected.stage}
              </span>
            </div>
            <p className="mt-1 font-mono text-[10px] text-[#64748B]">
              {selected.category}
            </p>
            {selected.note && (
              <p className="mt-2 text-xs leading-relaxed text-[#CBD5E1]">
                {selected.note}
              </p>
            )}
          </div>
        )}
      </div>
    </BentoCard>
  );
}
