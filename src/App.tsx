import { useCallback, useEffect, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { AdminModal } from './components/admin/AdminModal';
import { BentoGrid } from './components/bento/BentoGrid';
import { Footer } from './components/Footer';
import { SpatialHero } from './components/hero/SpatialHero';
import { Navbar } from './components/Navbar';
import { NeuroSyncFloatingTab } from './components/neurosync/NeuroSyncFloatingTab';
import { NeuroSyncWidget } from './components/neurosync/NeuroSyncWidget';
import { DeveloperTerminal } from './components/terminal/DeveloperTerminal';
import { Toast } from './components/Toast';
import { useClipboard } from './hooks/useClipboard';
import { useGlobalShortcuts } from './hooks/useGlobalShortcuts';
import { useLiteMode } from './hooks/useLiteMode';
import {
  fetchLivePortfolioData,
  getDefaultPortfolioData,
  resetCloudPortfolioToDefault,
  savePortfolioToCloud,
} from './services/portfolioStore';
import type { PortfolioData } from './types/portfolio';

export function App() {
  const [data, setData] = useState<PortfolioData>(() => getDefaultPortfolioData());
  const [neuroSyncOpen, setNeuroSyncOpen] = useState(false);
  const [adminOpen, setAdminOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const { liteMode, toggleLiteMode } = useLiteMode();

  const notify = useCallback((message: string) => {
    setToastMessage(message);
  }, []);

  const copyToClipboard = useClipboard(notify);

  useEffect(() => {
    if (!toastMessage) return;
    const timer = window.setTimeout(() => setToastMessage(null), 3000);
    return () => window.clearTimeout(timer);
  }, [toastMessage]);

  useEffect(() => {
    let active = true;
    void fetchLivePortfolioData().then((live) => {
      if (active) setData(live);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleToggleNeuroSync = useCallback(() => {
    setNeuroSyncOpen((prev) => !prev);
  }, []);

  const handleOpenOwner = useCallback(() => {
    setNeuroSyncOpen(false);
    setAdminOpen(true);
  }, []);

  useGlobalShortcuts({
    onToggleCommand: handleToggleNeuroSync,
    onOpenOwner: handleOpenOwner,
  });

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

  return (
    <MotionConfig reducedMotion="user">
      <div className="relative min-h-screen bg-[#050810] text-[#F8FAFC]">
        {!liteMode && <div className="film-grain" aria-hidden="true" />}

        <Navbar
          versionBadge={data.profile.versionBadge}
          liteMode={liteMode}
          onToggleLiteMode={toggleLiteMode}
          onOpenNeuroSync={() => setNeuroSyncOpen(true)}
        />

        <main>
          <SpatialHero
            profile={data.profile}
            liteMode={liteMode}
            onOpenNeuroSync={() => setNeuroSyncOpen(true)}
          />
          <BentoGrid
            data={data}
            liteMode={liteMode}
            onCopy={copyToClipboard}
          />
          <DeveloperTerminal data={data} liteMode={liteMode} />
        </main>

        <Footer
          versionBadge={data.profile.versionBadge}
          onOpenOwner={handleOpenOwner}
        />

        <NeuroSyncFloatingTab
          visible={!neuroSyncOpen && !adminOpen}
          onClick={() => setNeuroSyncOpen(true)}
        />

        <NeuroSyncWidget
          open={neuroSyncOpen}
          data={data}
          onClose={() => setNeuroSyncOpen(false)}
          onCopy={copyToClipboard}
        />

        <AdminModal
          open={adminOpen}
          data={data}
          onClose={() => setAdminOpen(false)}
          onSaveData={handleSaveData}
          onResetDefault={handleResetDefault}
        />

        <Toast message={toastMessage} />
      </div>
    </MotionConfig>
  );
}

export default App;
