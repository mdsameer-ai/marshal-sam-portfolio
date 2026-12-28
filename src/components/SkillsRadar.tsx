import { motion } from 'framer-motion';
import { BrainCircuit, Code2, Wrench } from 'lucide-react';
import type { SkillCategory, SkillItem, SkillStage } from '../types/portfolio';
import { TiltCard } from './TiltCard';

interface SkillsRadarProps {
  skills: SkillItem[];
}

const CATEGORY_ORDER: SkillCategory[] = ['Languages', 'AI & Data', 'Core CS & Tools'];

const CATEGORY_META: Record<
  SkillCategory,
  { icon: typeof Code2; glow: 'gold' | 'cyan' | 'dual'; subtitle: string }
> = {
  Languages: {
    icon: Code2,
    glow: 'gold',
    subtitle: 'Syntax, memory & algorithmic expression',
  },
  'AI & Data': {
    icon: BrainCircuit,
    glow: 'cyan',
    subtitle: 'Machine learning foundations & workflows',
  },
  'Core CS & Tools': {
    icon: Wrench,
    glow: 'dual',
    subtitle: 'Data structures, version control & web craft',
  },
};

const STAGE_STYLES: Record<SkillStage, string> = {
  'Practicing Daily':
    'border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#F1D57A]',
  Foundations:
    'border-[#38BDF8]/35 bg-[#38BDF8]/10 text-[#7DD3FC]',
  Exploring:
    'border-white/15 bg-white/[0.06] text-[#CBD5E1]',
  Proficient:
    'border-emerald-400/35 bg-emerald-400/10 text-emerald-300',
};

export function SkillsRadar({ skills }: SkillsRadarProps) {
  return (
    <section id="skills" className="relative py-24 sm:py-30">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end"
        >
          <div className="flex flex-col gap-3">
            <span className="font-mono text-xs tracking-[0.22em] text-[#38BDF8] uppercase">
              02 // Skills &amp; Tech Radar
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
              Current Stack &amp; Learning Stages
            </h2>
          </div>

          <p className="max-w-sm text-sm text-[#94A3B8]">
            Honest stage indicators updated directly from the Owner Control Panel as
            each foundation compounds over 4 years.
          </p>
        </motion.div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {CATEGORY_ORDER.map((category, idx) => {
            const meta = CATEGORY_META[category];
            const Icon = meta.icon;
            const items = skills.filter((s) => s.category === category);

            return (
              <motion.div
                key={category}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.6,
                  delay: idx * 0.08,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="flex"
              >
                <TiltCard glowColor={meta.glow} maxTilt={5} className="w-full p-6 sm:p-7">
                  <div className="mb-6 flex items-start justify-between gap-3">
                    <div>
                      <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                        {category}
                      </h3>
                      <p className="mt-1 text-xs text-[#94A3B8]">{meta.subtitle}</p>
                    </div>
                    <div className="glass-subtle flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#D4AF37]">
                      <Icon className="h-5 w-5" />
                    </div>
                  </div>

                  <div className="flex flex-col gap-3">
                    {items.length === 0 ? (
                      <p className="rounded-xl border border-dashed border-white/10 px-4 py-5 text-center text-xs text-[#94A3B8]">
                        No skills listed in this category yet.
                      </p>
                    ) : (
                      items.map((skill) => (
                        <div
                          key={skill.id}
                          className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-3.5 transition-colors hover:border-white/15 hover:bg-white/[0.045]"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2">
                            <span className="font-medium text-[#F8FAFC] text-sm">
                              {skill.name}
                            </span>
                            <span
                              className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium tracking-wide ${STAGE_STYLES[skill.stage]}`}
                            >
                              {skill.stage}
                            </span>
                          </div>
                          {skill.note && (
                            <p className="mt-1.5 text-xs leading-relaxed text-[#94A3B8]">
                              {skill.note}
                            </p>
                          )}
                        </div>
                      ))
                    )}
                  </div>
                </TiltCard>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
