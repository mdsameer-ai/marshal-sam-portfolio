import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface CarouselSlide {
  id: string;
  caption: string;
  src: string;
  alt: string;
  accent: 'cyan' | 'gold';
}

const SLIDES: CarouselSlide[] = [
  {
    id: 'neural-network-core',
    caption: '01 // Neural Network Core',
    src: '/assets/hero-carousel/neural-network-core.webp',
    alt: 'Futuristic 3D glassmorphic neural network core with cyan and champagne gold synaptic pathways',
    accent: 'cyan',
  },
  {
    id: 'ai-compute-processor',
    caption: '02 // AI Compute Core',
    src: '/assets/hero-carousel/ai-compute-processor.webp',
    alt: '3D isometric obsidian AI microchip GPU with gold traces and glowing electric cyan data trails',
    accent: 'gold',
  },
  {
    id: 'deep-learning-tensors',
    caption: '03 // Transformer Tensors',
    src: '/assets/hero-carousel/deep-learning-tensors.webp',
    alt: 'Translucent 3D floating tensor layers illuminated by cyan attention beams in dark space',
    accent: 'cyan',
  },
  {
    id: 'algorithmic-dsa-structure',
    caption: '04 // Algorithmic Intelligence',
    src: '/assets/hero-carousel/algorithmic-dsa-structure.webp',
    alt: 'Crystalline 3D algorithmic data structure lattice connected by electric cyan optical edges and gold caps',
    accent: 'gold',
  },
  {
    id: 'autonomous-ai-sphere',
    caption: '05 // Autonomous AI Systems',
    src: '/assets/hero-carousel/autonomous-ai-sphere.webp',
    alt: 'Faceted obsidian autonomous AI core orb encircled by brushed gold orbital rings and holographic telemetry arcs',
    accent: 'cyan',
  },
];

const AUTO_ADVANCE_MS = 4500;
const INTERACTION_COOLDOWN_MS = 6000;

export function HeroCarousel() {
  const trackRef = useRef<HTMLDivElement>(null);
  const rafRef = useRef<number | null>(null);
  const resumeAtRef = useRef<number>(0);

  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const scrollToSlide = useCallback((index: number, fromUser = false) => {
    const track = trackRef.current;
    const bounded = ((index % SLIDES.length) + SLIDES.length) % SLIDES.length;
    setActiveIndex(bounded);

    if (fromUser) {
      resumeAtRef.current = Date.now() + INTERACTION_COOLDOWN_MS;
    }

    if (!track) return;
    track.scrollTo({
      left: bounded * track.clientWidth,
      behavior: 'smooth',
    });
  }, []);

  const handleScroll = useCallback(() => {
    if (rafRef.current !== null) return;
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      const track = trackRef.current;
      if (!track || !track.clientWidth) return;
      const idx = Math.round(track.scrollLeft / track.clientWidth);
      const bounded = Math.max(0, Math.min(SLIDES.length - 1, idx));
      setActiveIndex((prev) => (prev === bounded ? prev : bounded));
    });
  }, []);

  useEffect(() => {
    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
    };
  }, []);

  // Gentle 4.5s auto-advance paused immediately on hover, touch, drag, focus, or reduced motion
  useEffect(() => {
    if (isPaused) return;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }

    const interval = window.setInterval(() => {
      if (Date.now() < resumeAtRef.current) return;
      setActiveIndex((prev) => {
        const next = (prev + 1) % SLIDES.length;
        const track = trackRef.current;
        if (track) {
          track.scrollTo({
            left: next * track.clientWidth,
            behavior: 'smooth',
          });
        }
        return next;
      });
    }, AUTO_ADVANCE_MS);

    return () => window.clearInterval(interval);
  }, [isPaused]);

  const pauseInteraction = () => {
    resumeAtRef.current = Date.now() + INTERACTION_COOLDOWN_MS;
    setIsPaused(true);
  };

  const resumeInteraction = () => {
    setIsPaused(false);
  };

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    if (event.key === 'ArrowRight') {
      event.preventDefault();
      scrollToSlide(activeIndex + 1, true);
    } else if (event.key === 'ArrowLeft') {
      event.preventDefault();
      scrollToSlide(activeIndex - 1, true);
    }
  };

  return (
    <div
      className="relative w-full max-w-[540px] select-none"
      role="region"
      aria-roledescription="carousel"
      aria-label="3D AI and Machine Learning Visuals"
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={pauseInteraction}
      onMouseLeave={resumeInteraction}
      onTouchStart={pauseInteraction}
      onTouchEnd={resumeInteraction}
      onPointerDown={pauseInteraction}
      onPointerUp={resumeInteraction}
      onFocusCapture={pauseInteraction}
      onBlurCapture={resumeInteraction}
    >
      {/* Ambient Obsidian, Gold & Cyan Halo */}
      <div
        className="pointer-events-none absolute -inset-6 -z-10 rounded-[2rem] blur-3xl"
        style={{
          background:
            'radial-gradient(circle at 35% 35%, rgba(56,189,248,0.16) 0%, rgba(212,175,55,0.12) 48%, transparent 74%)',
        }}
        aria-hidden="true"
      />

      {/* Outer Frosted Glass Frame */}
      <div className="glass-panel relative rounded-2xl p-2.5 sm:p-3">
        <div
          ref={trackRef}
          onScroll={handleScroll}
          className="no-scrollbar flex w-full snap-x snap-mandatory overflow-x-auto rounded-xl bg-[#05070D]"
        >
          {SLIDES.map((slide, index) => (
            <div
              key={slide.id}
              className="relative aspect-[4/3] w-full shrink-0 snap-center snap-always overflow-hidden bg-[#05070D]"
              role="group"
              aria-roledescription="slide"
              aria-label={`${index + 1} of ${SLIDES.length}: ${slide.caption}`}
            >
              <img
                src={slide.src}
                alt={slide.alt}
                width={1152}
                height={864}
                loading={index === 0 ? 'eager' : 'lazy'}
                decoding={index === 0 ? 'sync' : 'async'}
                fetchPriority={index === 0 ? 'high' : 'low'}
                draggable={false}
                className="h-full w-full object-cover transition-transform duration-700 ease-out"
              />

              {/* Subtle bottom vignette for caption legibility */}
              <div
                className="pointer-events-none absolute inset-0"
                style={{
                  background:
                    'linear-gradient(180deg, rgba(5,7,13,0.06) 0%, transparent 56%, rgba(5,7,13,0.78) 100%)',
                }}
                aria-hidden="true"
              />

              {/* Glassmorphic Caption Pill */}
              <motion.div
                initial={false}
                animate={{
                  opacity: activeIndex === index ? 1 : 0.72,
                  y: activeIndex === index ? 0 : 4,
                }}
                transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
                className={`absolute bottom-3.5 left-3.5 inline-flex max-w-[calc(100%-1.75rem)] items-center gap-2 rounded-full border bg-[#05070D]/72 px-3.5 py-1.5 backdrop-blur-md ${
                  slide.accent === 'cyan'
                    ? 'border-[#38BDF8]/40 shadow-[0_0_20px_rgba(56,189,248,0.18)]'
                    : 'border-[#D4AF37]/40 shadow-[0_0_20px_rgba(212,175,55,0.18)]'
                }`}
              >
                <span
                  className={`h-1.5 w-1.5 shrink-0 rounded-full ${
                    slide.accent === 'cyan'
                      ? 'bg-[#38BDF8] shadow-[0_0_8px_#38BDF8]'
                      : 'bg-[#D4AF37] shadow-[0_0_8px_#D4AF37]'
                  }`}
                />
                <span className="truncate font-mono text-[11px] font-medium tracking-[0.12em] text-[#F8FAFC] uppercase">
                  {slide.caption}
                </span>
              </motion.div>
            </div>
          ))}
        </div>

        {/* Left / Right Subtle Navigation Arrows */}
        <button
          type="button"
          id="hero-carousel-prev"
          onClick={() => scrollToSlide(activeIndex - 1, true)}
          aria-label="Previous slide"
          className="absolute top-1/2 left-4 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#05070D]/70 text-[#F8FAFC] backdrop-blur-md transition-all duration-200 hover:border-[#D4AF37]/60 hover:bg-[#0B101D]/90 hover:text-[#F1D57A] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60 sm:left-5"
        >
          <ChevronLeft className="h-4.5 w-4.5" />
        </button>

        <button
          type="button"
          id="hero-carousel-next"
          onClick={() => scrollToSlide(activeIndex + 1, true)}
          aria-label="Next slide"
          className="absolute top-1/2 right-4 z-10 inline-flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-[#05070D]/70 text-[#F8FAFC] backdrop-blur-md transition-all duration-200 hover:border-[#38BDF8]/60 hover:bg-[#0B101D]/90 hover:text-[#7DD3FC] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#38BDF8]/60 sm:right-5"
        >
          <ChevronRight className="h-4.5 w-4.5" />
        </button>
      </div>

      {/* Pagination Dots & Counter */}
      <div className="mt-4 flex items-center justify-between px-1">
        <div
          className="flex items-center gap-2"
          role="tablist"
          aria-label="Select hero slide"
        >
          {SLIDES.map((slide, index) => {
            const isActive = activeIndex === index;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`Show ${slide.caption}`}
                onClick={() => scrollToSlide(index, true)}
                className="group flex h-6 items-center focus:outline-none focus-visible:ring-2 focus-visible:ring-[#D4AF37]/60 rounded-full"
              >
                <span
                  className={`block h-1.5 rounded-full transition-all duration-300 ${
                    isActive
                      ? 'w-8 bg-gradient-to-r from-[#D4AF37] to-[#38BDF8] shadow-[0_0_12px_rgba(56,189,248,0.4)]'
                      : 'w-2 bg-white/20 group-hover:bg-white/45'
                  }`}
                />
              </button>
            );
          })}
        </div>

        <span className="font-mono text-[11px] tracking-[0.16em] text-[#94A3B8]">
          <span className="text-[#F1D57A]">0{activeIndex + 1}</span>
          <span className="mx-1 text-white/25">/</span>
          <span>0{SLIDES.length}</span>
        </span>
      </div>
    </div>
  );
}
