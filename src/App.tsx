import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { About } from './components/About';
import { ConnectFooter } from './components/ConnectFooter';
import { Hero } from './components/Hero';
import { LearningLog } from './components/LearningLog';
import { Navbar } from './components/Navbar';
import { Preloader } from './components/Preloader';
import { ProjectsShowcase } from './components/ProjectsShowcase';
import { SkillsRadar } from './components/SkillsRadar';
import { AdminModal } from './components/admin/AdminModal';
import {
  loadPortfolioData,
  resetPortfolioData,
  savePortfolioData,
} from './services/portfolioStore';
import type { PortfolioData } from './types/portfolio';

export function App() {
  const [data, setData] = useState<PortfolioData>(() => loadPortfolioData());
  const [adminOpen, setAdminOpen] = useState(false);

  const handleSaveData = useCallback((next: PortfolioData) => {
    const persisted = savePortfolioData(next);
    setData(persisted);
  }, []);

  const handleResetDefault = useCallback(() => {
    const restored = resetPortfolioData();
    setData(restored);
  }, []);

  // Global shortcut: Ctrl + Shift + A (also Cmd + Shift + A on macOS)
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (
        (event.ctrlKey || event.metaKey) &&
        event.shiftKey &&
        event.key.toLowerCase() === 'a'
      ) {
        event.preventDefault();
        setAdminOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#05070D] text-[#F8FAFC]">
        <Preloader />
        <Navbar versionBadge={data.profile.versionBadge} />

        <main>
          <Hero profile={data.profile} />
          <About profile={data.profile} />
          <SkillsRadar skills={data.skills} />
          <ProjectsShowcase projects={data.projects} />
          <LearningLog
            learningLog={data.learningLog}
            milestones={data.milestones}
          />
        </main>

        <ConnectFooter
          socialLinks={data.socialLinks}
          versionBadge={data.profile.versionBadge}
          onOpenOwner={() => setAdminOpen(true)}
        />

        <AdminModal
          open={adminOpen}
          data={data}
          onClose={() => setAdminOpen(false)}
          onSaveData={handleSaveData}
          onResetDefault={handleResetDefault}
        />
      </div>
    </MotionConfig>
  );
}

export default App;
