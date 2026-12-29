import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, Circle } from 'lucide-react';
import { LEARNING_TRACKS } from '../../data/labData';
import type { LearningTrack } from '../../types/portfolio';
import { BentoCard } from './BentoCard';

interface LearningLabCardProps {
  liteMode: boolean;
}

export function LearningLabCard({ liteMode }: LearningLabCardProps) {
  const [activeId, setActiveId] = useState<LearningTrack['id']>('python');
  const track =
    LEARNING_TRACKS.find((t) => t.id === activeId) ?? LEARNING_TRACKS[0];

  return (
    <BentoCard
      id="lab"
      accent="gold"
      liteMode={liteMode}
      className="h-full p-6 sm:p-7"
    >
      <div className="flex h-full flex-col">
        <div className="flex items-start justify-between gap-2">
          <div>
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#F5B942]">
              02 // Live Learning Lab
            </span>
            <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F8FAFC]">
              Active Tracks
            </h2>
          </div>
          <span className="rounded-full border border-[#00F0FF]/30 bg-[#00F0FF]/10 px-2.5 py-1 font-mono text-[10px] text-[#7EF9FF]">
            {track.cadence}
          </span>
        </div>

        {/* Interactive Track Switcher */}
        <div
          className="mt-5 grid grid-cols-4 gap-1.5"
          role="tablist"
          aria-label="Select learning track"
        >
          {LEARNING_TRACKS.map((item) => {
            const active = item.id === activeId;
            return (
              <button
                key={item.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveId(item.id)}
                className={`rounded-xl border px-2 py-2 font-mono text-[11px] font-medium transition-all ${
                  active
                    ? 'border-[#00F0FF]/55 bg-[#00F0FF]/12 text-[#7EF9FF]'
                    : 'border-white/[0.07] bg-white/[0.025] text-[#94A3B8] hover:border-white/20 hover:text-[#F8FAFC]'
                }`}
              >
                {item.shortLabel}
              </button>
            );
          })}
        </div>

        {/* Animated Track Detail */}
        <AnimatePresence mode="wait">
          <motion.div
            key={track.id}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 flex flex-1 flex-col rounded-xl border border-white/[0.07] bg-[#050810]/60 p-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="font-display text-lg font-semibold text-[#F8FAFC]">
                  {track.name}
                </h3>
                <p className="font-mono text-[10px] text-[#F5B942]">
                  {track.stage}
                </p>
              </div>
              <span className="font-mono text-xl font-semibold text-[#00F0FF]">
                {track.progressPercent}%
              </span>
            </div>

            <div className="mt-3 h-1.5 w-full overflow-hidden rounded-full bg-white/[0.08]">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${track.progressPercent}%` }}
                transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                className="h-full rounded-full"
                style={{
                  background:
                    'linear-gradient(90deg, #00F0FF 0%, #7EF9FF 60%, #F5B942 100%)',
                }}
              />
            </div>

            <p className="mt-3 text-xs leading-relaxed text-[#94A3B8]">
              {track.focusLine}
            </p>

            <ul className="mt-4 space-y-2 border-t border-white/[0.06] pt-3.5">
              {track.topics.map((topic) => (
                <li
                  key={topic.label}
                  className="flex items-start gap-2 text-xs text-[#CBD5E1]"
                >
                  {topic.done ? (
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#00F0FF]" />
                  ) : (
                    <Circle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#475569]" />
                  )}
                  <span className={topic.done ? 'text-[#F8FAFC]' : 'text-[#94A3B8]'}>
                    {topic.label}
                  </span>
                </li>
              ))}
            </ul>
          </motion.div>
        </AnimatePresence>
      </div>
    </BentoCard>
  );
}
