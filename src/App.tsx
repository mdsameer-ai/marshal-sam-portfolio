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
  fetchLivePortfolioData,
  getDefaultPortfolioData,
  resetCloudPortfolioToDefault,
  savePortfolioToCloud,
} from './services/portfolioStore';
import type { PortfolioData } from './types/portfolio';

export function App() {
  const [data, setData] = useState<PortfolioData>(() => getDefaultPortfolioData());
  const [adminOpen, setAdminOpen] = useState(false);

  // Hydrate live public showcase content once on mount; gracefully retains seed data if empty/offline.
  useEffect(() => {
    let active = true;
    void fetchLivePortfolioData().then((live) => {
      if (active) setData(live);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleSaveData = useCallback(
    async (next: PortfolioData) => {
      const persisted = await savePortfolioToCloud(data, next);
      setData(persisted);
    },
    [data],
  );

  const handleResetDefault = useCallback(async () => {
    const restored = await resetCloudPortfolioToDefault(data);
    setData(restored);
  }, [data]);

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
