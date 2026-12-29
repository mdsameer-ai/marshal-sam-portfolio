import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Code2, ExternalLink, Sparkles, X } from 'lucide-react';
import { VISUAL_EXPERIMENTS } from '../../data/labData';
import type { ProjectItem, VisualExperiment } from '../../types/portfolio';
import { sanitizeExternalUrl, sanitizeImageSrc } from '../../utils/security';
import { BentoCard } from './BentoCard';

interface FeaturedBuildsCardProps {
  projects: ProjectItem[];
  liteMode: boolean;
}

type ModalPayload =
  | { kind: 'project'; item: ProjectItem }
  | { kind: 'experiment'; item: VisualExperiment };

export function FeaturedBuildsCard({
  projects,
  liteMode,
}: FeaturedBuildsCardProps) {
  const [selected, setSelected] = useState<ModalPayload | null>(null);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  return (
    <>
      <BentoCard
        id="builds"
        accent="cyan"
        liteMode={liteMode}
        className="h-full p-6 sm:p-7"
      >
        <div className="flex flex-col gap-6">
          <div className="flex flex-wrap items-end justify-between gap-3">
            <div>
              <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-[#00F0FF]">
                03 // Featured Builds &amp; 3D Experiments
              </span>
              <h2 className="mt-2 font-display text-2xl font-semibold tracking-tight text-[#F8FAFC] sm:text-3xl">
                Engineering Builds &amp; Visual Lab
              </h2>
            </div>
            <span className="font-mono text-[11px] text-[#94A3B8]">
              Click any card for deep-dive
            </span>
          </div>

          {/* Primary Builds */}
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {projects.map((project) => {
              const safeCover = sanitizeImageSrc(project.coverImage);
              return (
                <button
                  key={project.id}
                  type="button"
                  onClick={() => setSelected({ kind: 'project', item: project })}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border border-white/[0.08] bg-[#050810]/70 text-left transition-all duration-200 hover:border-[#00F0FF]/45"
                >
                  <div className="relative aspect-[16/9] w-full overflow-hidden bg-[#0A0F1C]">
                    {safeCover ? (
                      <img
                        src={safeCover}
                        alt={`${project.title} preview`}
                        width={640}
                        height={360}
                        loading="lazy"
                        className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center">
                        <Code2 className="h-8 w-8 text-[#00F0FF]/55" />
                      </div>
                    )}
                    <div
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0"
                      style={{
                        background:
                          'linear-gradient(180deg, rgba(5,8,16,0.12) 0%, transparent 45%, rgba(5,8,16,0.78) 100%)',
                      }}
                    />
                    <span
                      className={`absolute top-3 right-3 rounded-full border px-2.5 py-0.5 font-mono text-[10px] backdrop-blur-md ${
                        project.status === 'Live'
                          ? 'border-[#00F0FF]/40 bg-[#00F0FF]/12 text-[#7EF9FF]'
                          : 'border-[#F5B942]/40 bg-[#F5B942]/12 text-[#F5B942]'
                      }`}
                    >
                      {project.status}
                    </span>
                    <span className="absolute bottom-2.5 left-3 rounded-md border border-white/12 bg-[#050810]/75 px-2 py-0.5 font-mono text-[10px] text-[#CBD5E1]">
                      {project.category} • {project.year}
                    </span>
                  </div>

                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-display text-base font-semibold text-[#F8FAFC] transition-colors group-hover:text-[#7EF9FF] sm:text-lg">
                        {project.title}
                      </h3>
                      <ArrowUpRight className="mt-0.5 h-4 w-4 shrink-0 text-[#94A3B8] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#00F0FF]" />
                    </div>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                      {project.summary}
                    </p>
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-4">
                      {project.techStack.slice(0, 5).map((tech) => (
                        <span
                          key={tech}
                          className="rounded-md border border-white/[0.07] bg-white/[0.03] px-2 py-0.5 font-mono text-[10px] text-[#CBD5E1]"
                        >
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>

          {/* 5-Card 3D AI/ML Visual Experiments Strip */}
          <div>
            <div className="mb-3 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5B942]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>3D AI / ML Concept Studies (01 – 05)</span>
            </div>
            <div className="flex gap-3 overflow-x-auto pb-2 snap-x snap-mandatory no-scrollbar">
              {VISUAL_EXPERIMENTS.map((exp) => (
                <button
                  key={exp.id}
                  type="button"
                  onClick={() => setSelected({ kind: 'experiment', item: exp })}
                  className="group relative aspect-[4/3] w-[220px] shrink-0 snap-start overflow-hidden rounded-xl border border-white/[0.08] bg-[#050810] text-left transition-all hover:border-[#00F0FF]/45 sm:w-[235px]"
                >
                  <img
                    src={exp.src}
                    alt={exp.alt}
                    width={460}
                    height={345}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 group-hover:scale-[1.06]"
                  />
                  <div
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-0"
                    style={{
                      background:
                        'linear-gradient(180deg, rgba(5,8,16,0.08) 0%, transparent 45%, rgba(5,8,16,0.88) 100%)',
                    }}
                  />
                  <div className="absolute inset-x-3 bottom-2.5">
                    <span
                      className={`font-mono text-[9px] tracking-[0.16em] uppercase ${
                        exp.accent === 'gold' ? 'text-[#F5B942]' : 'text-[#00F0FF]'
                      }`}
                    >
                      {exp.code} // Experiment
                    </span>
                    <p className="text-xs font-medium text-[#F8FAFC]">
                      {exp.title}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </BentoCard>

      {/* Deep-Dive Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-[82] flex items-center justify-center bg-[#050810]/85 p-4 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-label="Build deep dive"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 14 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 10 }}
              transition={{ type: 'spring', stiffness: 400, damping: 32 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-surface relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/[0.12] p-5 sm:p-6"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close modal"
                className="absolute top-4 right-4 z-10 inline-flex h-8 w-8 items-center justify-center rounded-lg border border-white/15 bg-[#050810]/80 text-[#F8FAFC] hover:border-[#00F0FF]/55"
              >
                <X className="h-4 w-4" />
              </button>

              {selected.kind === 'project' ? (
                <>
                  {sanitizeImageSrc(selected.item.coverImage) && (
                    <div className="mb-5 overflow-hidden rounded-xl border border-white/[0.08]">
                      <img
                        src={sanitizeImageSrc(selected.item.coverImage)}
                        alt={selected.item.title}
                        className="aspect-[16/9] w-full object-cover"
                      />
                    </div>
                  )}
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#00F0FF]">
                    {selected.item.category} • {selected.item.status} • {selected.item.year}
                  </span>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F8FAFC]">
                    {selected.item.title}
                  </h3>
                  <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#CBD5E1]">
                    {selected.item.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {selected.item.techStack.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-[#00F0FF]/25 bg-[#00F0FF]/10 px-2.5 py-1 font-mono text-[11px] text-[#7EF9FF]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                  <div className="mt-6 flex flex-wrap gap-3 border-t border-white/[0.08] pt-5">
                    {sanitizeExternalUrl(selected.item.demoUrl, false) && (
                      <a
                        href={sanitizeExternalUrl(selected.item.demoUrl, false)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn-cyan inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
                      >
                        <ExternalLink className="h-3.5 w-3.5" />
                        <span>Live Link</span>
                      </a>
                    )}
                    {sanitizeExternalUrl(selected.item.githubUrl, false) && (
                      <a
                        href={sanitizeExternalUrl(selected.item.githubUrl, false)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2 text-xs font-medium text-[#F8FAFC] hover:border-[#F5B942]/45 hover:text-[#F5B942]"
                      >
                        <Code2 className="h-3.5 w-3.5" />
                        <span>GitHub Repo</span>
                      </a>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <div className="mb-5 overflow-hidden rounded-xl border border-white/[0.08]">
                    <img
                      src={selected.item.src}
                      alt={selected.item.alt}
                      className="aspect-[4/3] w-full object-cover"
                    />
                  </div>
                  <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#F5B942]">
                    {selected.item.code} // 3D Concept Study
                  </span>
                  <h3 className="mt-1.5 font-display text-2xl font-semibold text-[#F8FAFC]">
                    {selected.item.title}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#00F0FF]">
                    {selected.item.subtitle}
                  </p>
                  <p className="mt-3 text-sm leading-relaxed text-[#CBD5E1]">
                    {selected.item.description}
                  </p>
                  <div className="mt-5 flex flex-wrap gap-1.5">
                    {selected.item.tags.map((t) => (
                      <span
                        key={t}
                        className="rounded-md border border-white/12 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-[#E2E8F0]"
                      >
                        {t}
                      </span>
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
