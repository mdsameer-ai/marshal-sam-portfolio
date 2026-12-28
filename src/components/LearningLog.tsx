import { motion } from 'framer-motion';
import { CalendarDays, Compass, Milestone } from 'lucide-react';
import type { JourneyMilestone, LearningLogEntry } from '../types/portfolio';
import { TiltCard } from './TiltCard';

interface LearningLogProps {
  learningLog: LearningLogEntry[];
  milestones: JourneyMilestone[];
}

export function LearningLog({ learningLog, milestones }: LearningLogProps) {
  return (
    <section id="log" className="relative py-24 sm:py-30">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-12 flex flex-col gap-3"
        >
          <span className="font-mono text-xs tracking-[0.22em] text-[#38BDF8] uppercase">
            04 // Learning Log &amp; Journey
          </span>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
            Now Tracker &amp; Academic Timeline
          </h2>
        </motion.div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <TiltCard glowColor="cyan" maxTilt={3.5} className="p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="glass-subtle flex h-10 w-10 items-center justify-center rounded-xl text-[#38BDF8]">
                  <CalendarDays className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                    Now / Learning Log
                  </h3>
                  <p className="font-mono text-[11px] text-[#94A3B8]">
                    Continuous dated build notes
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                {learningLog.length === 0 ? (
                  <p className="text-sm text-[#94A3B8]">No log entries yet.</p>
                ) : (
                  learningLog.map((entry) => (
                    <article
                      key={entry.id}
                      className="rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-medium text-[#38BDF8]">
                          {entry.dateLabel}
                        </span>
                        {entry.tag && (
                          <span className="rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#7DD3FC]">
                            {entry.tag}
                          </span>
                        )}
                      </div>
                      <h4 className="mt-2 font-display text-base font-medium text-[#F8FAFC]">
                        {entry.title}
                      </h4>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#94A3B8]">
                        {entry.details}
                      </p>
                    </article>
                  ))
                )}
              </div>
            </TiltCard>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 22 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.6, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-6"
          >
            <TiltCard glowColor="gold" maxTilt={3.5} className="p-6 sm:p-8">
              <div className="mb-6 flex items-center gap-3">
                <div className="glass-subtle flex h-10 w-10 items-center justify-center rounded-xl text-[#D4AF37]">
                  <Compass className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-display text-xl font-semibold text-[#F8FAFC]">
                    Academic &amp; Milestone Timeline
                  </h3>
                  <p className="font-mono text-[11px] text-[#94A3B8]">
                    Degrees, certifications, hackathons &amp; roles
                  </p>
                </div>
              </div>

              <div className="relative space-y-5 pl-6 before:absolute before:top-2 before:bottom-2 before:left-[7px] before:w-px before:bg-gradient-to-b before:from-[#D4AF37]/70 before:via-[#38BDF8]/45 before:to-transparent">
                {milestones.length === 0 ? (
                  <p className="text-sm text-[#94A3B8]">No milestones recorded yet.</p>
                ) : (
                  milestones.map((item) => (
                    <article
                      key={item.id}
                      className="relative rounded-xl border border-white/[0.07] bg-white/[0.025] p-4"
                    >
                      <span
                        className="absolute top-5 -left-[22px] h-3 w-3 rounded-full border-2 border-[#05070D] bg-[#D4AF37] shadow-[0_0_10px_rgba(212,175,55,0.65)]"
                        aria-hidden="true"
                      />
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-xs font-medium text-[#F1D57A]">
                          {item.period}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-2.5 py-0.5 font-mono text-[10px] text-[#F1D57A]">
                          <Milestone className="h-2.5 w-2.5" />
                          <span>{item.type}</span>
                        </span>
                      </div>
                      <h4 className="mt-2 font-display text-base font-semibold text-[#F8FAFC]">
                        {item.title}
                      </h4>
                      {item.organization && (
                        <p className="mt-0.5 text-xs font-medium text-[#CBD5E1]">
                          {item.organization}
                        </p>
                      )}
                      {item.description && (
                        <p className="mt-2 text-sm leading-relaxed text-[#94A3B8]">
                          {item.description}
                        </p>
                      )}
                    </article>
                  ))
                )}
              </div>
            </TiltCard>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
