import { motion } from 'framer-motion';
import type { PortfolioData } from '../../types/portfolio';
import { AboutBentoCard } from './AboutBentoCard';
import { ConnectHubCard } from './ConnectHubCard';
import { FeaturedBuildsCard } from './FeaturedBuildsCard';
import { LearningLabCard } from './LearningLabCard';
import { TechStackMatrixCard } from './TechStackMatrixCard';

interface BentoGridProps {
  data: PortfolioData;
  liteMode: boolean;
  onCopy: (text: string, label: string) => void;
}

const reveal = {
  initial: { opacity: 0, y: 18 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, amount: 0.12 },
  transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] as const },
};

export function BentoGrid({ data, liteMode, onCopy }: BentoGridProps) {
  return (
    <section
      aria-label="Portfolio showcase bento grid"
      className="relative z-10 mx-auto w-full max-w-6xl px-5 py-10 sm:px-8 sm:py-14"
    >
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-12 lg:gap-5">
        {/* Row 1: Asymmetric 7 / 5 */}
        <motion.div {...reveal} className="lg:col-span-7">
          <AboutBentoCard profile={data.profile} liteMode={liteMode} />
        </motion.div>
        <motion.div
          {...reveal}
          transition={{ ...reveal.transition, delay: 0.06 }}
          className="lg:col-span-5"
        >
          <LearningLabCard liteMode={liteMode} />
        </motion.div>

        {/* Row 2: Full 12 Featured Builds + 3D Experiments */}
        <motion.div
          {...reveal}
          transition={{ ...reveal.transition, delay: 0.08 }}
          className="lg:col-span-12"
        >
          <FeaturedBuildsCard projects={data.projects} liteMode={liteMode} />
        </motion.div>

        {/* Row 3: Asymmetric 5 / 7 */}
        <motion.div
          {...reveal}
          transition={{ ...reveal.transition, delay: 0.06 }}
          className="lg:col-span-5"
        >
          <TechStackMatrixCard skills={data.skills} liteMode={liteMode} />
        </motion.div>
        <motion.div
          {...reveal}
          transition={{ ...reveal.transition, delay: 0.1 }}
          className="lg:col-span-7"
        >
          <ConnectHubCard
            socialLinks={data.socialLinks}
            liteMode={liteMode}
            onCopy={onCopy}
          />
        </motion.div>
      </div>
    </section>
  );
}
