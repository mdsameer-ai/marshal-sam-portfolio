import { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowUpRight, Code2, ExternalLink, X } from 'lucide-react';
import type { ProjectCategory, ProjectItem } from '../types/portfolio';
import { sanitizeExternalUrl, sanitizeImageSrc } from '../utils/security';
import { TiltCard } from './TiltCard';

interface ProjectsShowcaseProps {
  projects: ProjectItem[];
}

const FILTERS: Array<'All' | ProjectCategory> = [
  'All',
  'AI / ML',
  'Web Apps',
  'Python',
  'DSA',
];

const STATUS_STYLE: Record<ProjectItem['status'], string> = {
  Live: 'border-emerald-400/35 bg-emerald-400/12 text-emerald-300',
  'In Progress': 'border-[#D4AF37]/40 bg-[#D4AF37]/12 text-[#F1D57A]',
  Archived: 'border-white/15 bg-white/[0.06] text-[#94A3B8]',
};

export function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  const [activeFilter, setActiveFilter] = useState<'All' | ProjectCategory>('All');
  const [selected, setSelected] = useState<ProjectItem | null>(null);

  const visibleProjects =
    activeFilter === 'All'
      ? projects
      : projects.filter((project) => project.category === activeFilter);

  useEffect(() => {
    if (!selected) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelected(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selected]);

  const selectedCover = selected ? sanitizeImageSrc(selected.coverImage) : '';
  const selectedDemo = selected ? sanitizeExternalUrl(selected.demoUrl, false) : '';
  const selectedGithub = selected ? sanitizeExternalUrl(selected.githubUrl, false) : '';

  return (
    <section id="projects" className="relative py-24 sm:py-30">
      <div className="mx-auto max-w-6xl px-5 sm:px-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="mb-10 flex flex-col justify-between gap-6 lg:flex-row lg:items-end"
        >
          <div className="flex flex-col gap-3">
            <span className="font-mono text-xs tracking-[0.22em] text-[#D4AF37] uppercase">
              03 // Builds &amp; Experiments
            </span>
            <h2 className="font-display text-3xl font-semibold tracking-tight text-[#F8FAFC] sm:text-4xl">
              Selected Projects
            </h2>
          </div>

          <div
            className="flex flex-wrap gap-2"
            role="tablist"
            aria-label="Filter projects by category"
          >
            {FILTERS.map((filter) => {
              const isActive = activeFilter === filter;
              return (
                <button
                  key={filter}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => setActiveFilter(filter)}
                  className={`rounded-xl border px-3.5 py-2 font-mono text-xs transition-all duration-200 ${
                    isActive
                      ? 'border-[#D4AF37]/55 bg-[#D4AF37]/15 text-[#F1D57A]'
                      : 'border-white/[0.09] bg-white/[0.03] text-[#94A3B8] hover:border-white/20 hover:text-[#F8FAFC]'
                  }`}
                >
                  {filter}
                </button>
              );
            })}
          </div>
        </motion.div>

        {visibleProjects.length === 0 ? (
          <div className="glass-panel flex flex-col items-center justify-center rounded-2xl px-6 py-16 text-center">
            <Code2 className="mb-3 h-8 w-8 text-[#38BDF8]/70" />
            <p className="font-display text-lg font-medium text-[#F8FAFC]">
              No builds in {activeFilter} yet
            </p>
            <p className="mt-1 max-w-md text-sm text-[#94A3B8]">
              Upcoming experiments and coursework builds will appear here as they ship.
              You can add one anytime inside the Owner Control Panel.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            {visibleProjects.map((project, idx) => {
              const safeCover = sanitizeImageSrc(project.coverImage);
              const safeDemo = sanitizeExternalUrl(project.demoUrl, false);
              const safeGithub = sanitizeExternalUrl(project.githubUrl, false);

              return (
                <motion.div
                  key={project.id}
                  layout
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{
                    duration: 0.55,
                    delay: idx * 0.06,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="h-full"
                >
                  <TiltCard
                    glowColor={idx % 2 === 0 ? 'gold' : 'cyan'}
                    maxTilt={4.5}
                    className="h-full cursor-pointer p-3"
                    onClick={() => setSelected(project)}
                  >
                    <div className="flex h-full flex-col">
                    <div className="relative overflow-hidden rounded-xl border border-white/[0.08] bg-[#05070D]">
                      {safeCover ? (
                        <img
                          src={safeCover}
                          alt={`${project.title} preview`}
                          loading="lazy"
                          className="aspect-[16/9] w-full object-cover transition-transform duration-700 group-hover:scale-[1.04]"
                        />
                      ) : (
                        <div className="flex aspect-[16/9] w-full items-center justify-center bg-gradient-to-br from-[#0B101D] to-[#05070D]">
                          <Code2 className="h-10 w-10 text-[#D4AF37]/55" />
                        </div>
                      )}
                      <div
                        className="pointer-events-none absolute inset-0"
                        style={{
                          background:
                            'linear-gradient(180deg, rgba(5,7,13,0.18) 0%, transparent 45%, rgba(5,7,13,0.72) 100%)',
                        }}
                      />
                      <div className="absolute top-3 right-3 flex items-center gap-2">
                        <span
                          className={`rounded-full border px-2.5 py-1 font-mono text-[10px] font-medium tracking-wide backdrop-blur-md ${STATUS_STYLE[project.status]}`}
                        >
                          {project.status}
                        </span>
                      </div>
                      <span className="absolute bottom-3 left-3 rounded-md border border-white/15 bg-[#05070D]/75 px-2.5 py-1 font-mono text-[10px] tracking-wider text-[#E2E8F0] backdrop-blur-md">
                        {project.category} • {project.year}
                      </span>
                    </div>

                    <div className="flex flex-1 flex-col p-4 pt-5">
                      <div className="flex items-start justify-between gap-3">
                        <h3 className="font-display text-xl font-semibold text-[#F8FAFC] transition-colors group-hover:text-[#F1D57A]">
                          {project.title}
                        </h3>
                        <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-[#94A3B8] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#38BDF8]" />
                      </div>

                      <p className="mt-2.5 text-sm leading-relaxed text-[#94A3B8]">
                        {project.summary}
                      </p>

                      <div className="mb-5 mt-5 flex flex-wrap gap-1.5">
                        {project.techStack.map((tech) => (
                          <span
                            key={tech}
                            className="rounded-md border border-white/[0.08] bg-white/[0.03] px-2.5 py-1 font-mono text-[10px] text-[#CBD5E1]"
                          >
                            {tech}
                          </span>
                        ))}
                      </div>

                      <div
                        className="mt-auto flex flex-wrap items-center gap-3 border-t border-white/[0.07] pt-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          onClick={() => setSelected(project)}
                          className="font-mono text-xs text-[#F1D57A] transition-colors hover:text-[#F8FAFC]"
                        >
                          Inspect Build →
                        </button>

                        <div className="ml-auto flex items-center gap-2.5">
                          {safeDemo && (
                            <a
                              href={safeDemo}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-2.5 py-1 font-mono text-[11px] text-[#7DD3FC] transition-colors hover:border-[#38BDF8]/60"
                            >
                              <ExternalLink className="h-3 w-3" />
                              <span>Live</span>
                            </a>
                          )}
                          {safeGithub && (
                            <a
                              href={safeGithub}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-flex items-center gap-1 rounded-lg border border-white/15 bg-white/[0.04] px-2.5 py-1 font-mono text-[11px] text-[#E2E8F0] transition-colors hover:border-[#D4AF37]/50"
                            >
                              <Code2 className="h-3 w-3" />
                              <span>Code</span>
                            </a>
                          )}
                        </div>
                      </div>
                    </div>
                    </div>
                  </TiltCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-[#05070D]/80 p-4 backdrop-blur-md"
            onClick={() => setSelected(null)}
            role="dialog"
            aria-modal="true"
            aria-labelledby="project-modal-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel relative max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-white/15 p-5 sm:p-7"
            >
              <button
                type="button"
                onClick={() => setSelected(null)}
                aria-label="Close project details"
                className="glass-subtle absolute top-4 right-4 z-10 inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#F8FAFC] hover:border-[#D4AF37]/50"
              >
                <X className="h-4 w-4" />
              </button>

              {selectedCover && (
                <div className="mb-5 overflow-hidden rounded-xl border border-white/10 bg-[#05070D]">
                  <img
                    src={selectedCover}
                    alt={`${selected.title} detail visual`}
                    className="aspect-[16/9] w-full object-cover"
                  />
                </div>
              )}

              <div className="mb-3 flex flex-wrap items-center gap-2">
                <span
                  className={`rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-medium ${STATUS_STYLE[selected.status]}`}
                >
                  {selected.status}
                </span>
                <span className="rounded-full border border-white/12 bg-white/[0.04] px-2.5 py-0.5 font-mono text-[10px] text-[#94A3B8]">
                  {selected.category} • {selected.year}
                </span>
              </div>

              <h3
                id="project-modal-title"
                className="font-display text-2xl font-semibold text-[#F8FAFC]"
              >
                {selected.title}
              </h3>

              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-[#CBD5E1] sm:text-[15px]">
                {selected.description}
              </p>

              <div className="mt-5 flex flex-wrap gap-2">
                {selected.techStack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded-md border border-[#D4AF37]/25 bg-[#D4AF37]/10 px-2.5 py-1 font-mono text-[11px] text-[#F1D57A]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
                {selectedDemo && (
                  <a
                    href={selectedDemo}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="gold-btn inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-semibold tracking-wide"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Live Demo</span>
                  </a>
                )}
                {selectedGithub && (
                  <a
                    href={selectedGithub}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="glass-subtle inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-xs font-medium text-[#F8FAFC] hover:border-[#38BDF8]/45"
                  >
                    <Code2 className="h-3.5 w-3.5 text-[#38BDF8]" />
                    <span>GitHub Code</span>
                  </a>
                )}
                {!selectedDemo && !selectedGithub && (
                  <span className="font-mono text-xs text-[#94A3B8]">
                    You are viewing this live build right now.
                  </span>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
