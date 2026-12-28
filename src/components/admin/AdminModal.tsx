import { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Download,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import type { PortfolioData } from '../../types/portfolio';
import {
  INACTIVITY_TIMEOUT_MS,
  MAX_FAILED_ATTEMPTS,
  clearLockoutState,
  getLockoutState,
  recordFailedAttempt,
  verifyAdminPasscode,
} from '../../utils/security';
import {
  exportPortfolioJson,
  importPortfolioJson,
} from '../../services/portfolioStore';
import { ProfileResumeTab } from './ProfileResumeTab';
import { ProjectsTab } from './ProjectsTab';
import { SkillsLogTab } from './SkillsLogTab';
import { SocialLinksTab } from './SocialLinksTab';

type AdminTab = 'projects' | 'skills' | 'profile' | 'social';

interface AdminModalProps {
  open: boolean;
  data: PortfolioData;
  onClose: () => void;
  onSaveData: (next: PortfolioData) => void;
  onResetDefault: () => void;
}

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills & Log' },
  { id: 'profile', label: 'Profile & Resume' },
  { id: 'social', label: 'Social Links' },
];

function formatCountdown(ms: number): string {
  const totalSec = Math.max(0, Math.ceil(ms / 1000));
  const min = Math.floor(totalSec / 60);
  const sec = totalSec % 60;
  return `${String(min).padStart(2, '0')}:${String(sec).padStart(2, '0')}`;
}

export function AdminModal({
  open,
  data,
  onClose,
  onSaveData,
  onResetDefault,
}: AdminModalProps) {
  const [authenticated, setAuthenticated] = useState(false);
  const [passcode, setPasscode] = useState('');
  const [authError, setAuthError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [toast, setToast] = useState<{ msg: string; tone: 'ok' | 'err' } | null>(
    null,
  );
  const [confirmReset, setConfirmReset] = useState(false);

  const [lockedUntil, setLockedUntil] = useState<number | null>(
    () => getLockoutState().lockedUntil,
  );
  const [remainingLockMs, setRemainingLockMs] = useState<number>(() => {
    const until = getLockoutState().lockedUntil;
    return until ? Math.max(0, until - Date.now()) : 0;
  });

  const lastActivityRef = useRef<number>(0);
  const [sessionRemainingMs, setSessionRemainingMs] = useState(
    INACTIVITY_TIMEOUT_MS,
  );

  const notify = useCallback((msg: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ msg, tone });
  }, []);

  const lockAndLogout = useCallback(
    (reason?: string) => {
      setAuthenticated(false);
      setPasscode('');
      setConfirmReset(false);
      if (reason) setAuthError(reason);
    },
    [],
  );

  // Sync toast dismissal
  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4000);
    return () => window.clearTimeout(t);
  }, [toast]);

  // Countdown tick for failed-login lockout
  useEffect(() => {
    if (!lockedUntil) return;
    const id = window.setInterval(() => {
      const left = lockedUntil - Date.now();
      if (left <= 0) {
        clearLockoutState();
        setLockedUntil(null);
        setRemainingLockMs(0);
        setAuthError('');
      } else {
        setRemainingLockMs(left);
      }
    }, 500);
    return () => window.clearInterval(id);
  }, [lockedUntil]);

  // 15-minute inactivity auto-lock while authenticated
  useEffect(() => {
    if (!authenticated || !open) return;
    lastActivityRef.current = Date.now();

    const bumpActivity = () => {
      lastActivityRef.current = Date.now();
    };

    window.addEventListener('pointerdown', bumpActivity, { passive: true });
    window.addEventListener('keydown', bumpActivity, { passive: true });

    const interval = window.setInterval(() => {
      const elapsed = Date.now() - lastActivityRef.current;
      const left = Math.max(0, INACTIVITY_TIMEOUT_MS - elapsed);
      setSessionRemainingMs(left);
      if (left <= 0) {
        lockAndLogout('Session auto-locked after 15 minutes of inactivity.');
      }
    }, 1000);

    return () => {
      window.removeEventListener('pointerdown', bumpActivity);
      window.removeEventListener('keydown', bumpActivity);
      window.clearInterval(interval);
    };
  }, [authenticated, open, lockAndLogout]);

  // Close with Escape
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    const guard = getLockoutState();
    if (guard.lockedUntil && guard.lockedUntil > Date.now()) {
      setLockedUntil(guard.lockedUntil);
      setRemainingLockMs(guard.lockedUntil - Date.now());
      return;
    }

    setVerifying(true);
    setAuthError('');
    try {
      const valid = await verifyAdminPasscode(passcode);
      if (valid) {
        clearLockoutState();
        setLockedUntil(null);
        setRemainingLockMs(0);
        setPasscode('');
        lastActivityRef.current = Date.now();
        setSessionRemainingMs(INACTIVITY_TIMEOUT_MS);
        setAuthenticated(true);
        notify('Owner Control Panel unlocked.');
      } else {
        const next = recordFailedAttempt();
        if (next.lockedUntil) {
          setLockedUntil(next.lockedUntil);
          setRemainingLockMs(next.lockedUntil - Date.now());
          setAuthError('Too many failed attempts. Locked for 5 minutes.');
        } else {
          const attemptsLeft = MAX_FAILED_ATTEMPTS - next.failedAttempts;
          setAuthError(
            `Invalid passcode. ${attemptsLeft} attempt${attemptsLeft === 1 ? '' : 's'} remaining.`,
          );
        }
        setPasscode('');
      }
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : 'Passcode verification failed.',
      );
    } finally {
      setVerifying(false);
    }
  };

  const handleExport = () => {
    exportPortfolioJson(data);
    notify('Exported portfolioData.json — commit it to src/data/ to publish permanently.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const imported = await importPortfolioJson(file);
      onSaveData(imported);
      notify('Imported and validated portfolio JSON successfully.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Import failed.', 'err');
    }
  };

  const handleConfirmReset = () => {
    onResetDefault();
    setConfirmReset(false);
    notify('Reset local preview back to default portfolioData.json.');
  };

  const isLockedOut = Boolean(lockedUntil && remainingLockMs > 0);

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
          className="fixed inset-0 z-[85] flex items-center justify-center bg-[#05070D]/88 p-3 backdrop-blur-lg sm:p-6"
          onClick={onClose}
          role="dialog"
          aria-modal="true"
          aria-labelledby="owner-panel-heading"
        >
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 18 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel relative flex max-h-[92vh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/15"
          >
            {/* Header */}
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 bg-[#05070D]/70 px-5 py-4 sm:px-6">
              <div className="flex items-center gap-3">
                <div className="glass-subtle flex h-9 w-9 items-center justify-center rounded-xl text-[#D4AF37]">
                  {authenticated ? (
                    <ShieldCheck className="h-4.5 w-4.5" />
                  ) : (
                    <Lock className="h-4.5 w-4.5" />
                  )}
                </div>
                <div>
                  <h2
                    id="owner-panel-heading"
                    className="font-display text-base font-semibold tracking-wide text-[#F8FAFC] sm:text-lg"
                  >
                    Owner Control Panel
                  </h2>
                  <p className="font-mono text-[10px] tracking-wider text-[#94A3B8] uppercase">
                    {authenticated
                      ? `MARSHAL SAM CMS • Auto-lock ${formatCountdown(sessionRemainingMs)}`
                      : 'SHA-256 Protected Access'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {authenticated && (
                  <button
                    type="button"
                    id="owner-logout-btn"
                    onClick={() => lockAndLogout()}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 font-mono text-[11px] text-rose-200 transition-colors hover:border-rose-400/60"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Lock &amp; Logout</span>
                  </button>
                )}
                <button
                  type="button"
                  id="owner-close-btn"
                  onClick={onClose}
                  aria-label="Close Owner Control Panel"
                  className="glass-subtle inline-flex h-9 w-9 items-center justify-center rounded-xl text-[#F8FAFC] hover:border-[#D4AF37]/45"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* Body */}
            {!authenticated ? (
              <div className="flex flex-col items-center justify-center px-6 py-14">
                <form
                  onSubmit={handleLogin}
                  className="w-full max-w-sm space-y-5 rounded-2xl border border-white/10 bg-white/[0.025] p-6 sm:p-7"
                >
                  <div className="text-center">
                    <p className="font-mono text-[11px] tracking-[0.2em] text-[#D4AF37] uppercase">
                      MARSHAL SAM
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-[#F8FAFC]">
                      Enter Owner Passcode
                    </h3>
                    <p className="mt-1.5 text-xs text-[#94A3B8]">
                      Verified at runtime via SHA-256. 5 failed attempts trigger a
                      5-minute lockout.
                    </p>
                  </div>

                  <div>
                    <label
                      htmlFor="owner-passcode-input"
                      className="mb-1.5 block font-mono text-[11px] uppercase tracking-wider text-[#94A3B8]"
                    >
                      Passcode
                    </label>
                    <input
                      id="owner-passcode-input"
                      type="password"
                      autoComplete="off"
                      disabled={isLockedOut || verifying}
                      value={passcode}
                      onChange={(e) => setPasscode(e.target.value)}
                      placeholder="Enter passcode..."
                      className="w-full rounded-xl border border-white/15 bg-[#05070D]/90 px-4 py-3 font-mono text-sm tracking-widest text-[#F8FAFC] placeholder-[#64748B] focus:border-[#D4AF37]/70 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]/40 disabled:opacity-50"
                      required
                    />
                  </div>

                  {isLockedOut && (
                    <div
                      role="alert"
                      className="rounded-xl border border-rose-400/35 bg-rose-500/10 px-4 py-3 text-center font-mono text-xs text-rose-200"
                    >
                      Temporarily locked. Try again in{' '}
                      <span className="font-semibold text-[#F8FAFC]">
                        {formatCountdown(remainingLockMs)}
                      </span>
                    </div>
                  )}

                  {authError && !isLockedOut && (
                    <p
                      role="alert"
                      className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-center text-xs text-amber-200"
                    >
                      {authError}
                    </p>
                  )}

                  <button
                    type="submit"
                    id="owner-unlock-btn"
                    disabled={isLockedOut || verifying}
                    className="gold-btn w-full rounded-xl px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    {verifying ? 'Verifying...' : 'Unlock Control Panel'}
                  </button>
                </form>
              </div>
            ) : (
              <>
                {/* Toolbar */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/[0.08] bg-white/[0.02] px-5 py-3 sm:px-6">
                  <div className="flex flex-wrap gap-1.5" role="tablist">
                    {TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={activeTab === tab.id}
                        onClick={() => setActiveTab(tab.id)}
                        className={`rounded-lg border px-3 py-1.5 font-mono text-xs transition-colors ${
                          activeTab === tab.id
                            ? 'border-[#D4AF37]/50 bg-[#D4AF37]/15 text-[#F1D57A]'
                            : 'border-white/10 bg-white/[0.03] text-[#94A3B8] hover:text-[#F8FAFC]'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      id="owner-export-json"
                      onClick={handleExport}
                      className="inline-flex items-center gap-1.5 rounded-lg border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3 py-1.5 font-mono text-[11px] text-[#7DD3FC] hover:border-[#38BDF8]/65"
                    >
                      <Download className="h-3.5 w-3.5" />
                      <span>Export portfolioData.json</span>
                    </button>

                    <label className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.04] px-3 py-1.5 font-mono text-[11px] text-[#E2E8F0] hover:border-[#D4AF37]/45">
                      <Upload className="h-3.5 w-3.5" />
                      <span>Import JSON</span>
                      <input
                        type="file"
                        accept="application/json,.json"
                        className="sr-only"
                        onChange={handleImport}
                      />
                    </label>

                    {confirmReset ? (
                      <div className="inline-flex items-center gap-1.5 rounded-lg border border-rose-400/40 bg-rose-500/15 px-2.5 py-1">
                        <span className="font-mono text-[10px] text-rose-200">
                          Reset?
                        </span>
                        <button
                          type="button"
                          onClick={handleConfirmReset}
                          className="font-mono text-[10px] font-semibold text-[#F8FAFC] underline"
                        >
                          Yes
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmReset(false)}
                          className="font-mono text-[10px] text-[#94A3B8]"
                        >
                          No
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmReset(true)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-white/12 bg-white/[0.03] px-3 py-1.5 font-mono text-[11px] text-[#94A3B8] hover:border-rose-400/45 hover:text-rose-200"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                        <span>Reset to Default</span>
                      </button>
                    )}
                  </div>
                </div>

                {toast && (
                  <div
                    role="status"
                    className={`border-b px-6 py-2.5 font-mono text-xs ${
                      toast.tone === 'err'
                        ? 'border-rose-400/30 bg-rose-500/12 text-rose-200'
                        : 'border-emerald-400/25 bg-emerald-500/10 text-emerald-200'
                    }`}
                  >
                    {toast.msg}
                  </div>
                )}

                <div className="flex-1 overflow-y-auto p-5 sm:p-6">
                  {activeTab === 'projects' && (
                    <ProjectsTab
                      projects={data.projects}
                      onChange={(projects) => onSaveData({ ...data, projects })}
                      onNotify={notify}
                    />
                  )}
                  {activeTab === 'skills' && (
                    <SkillsLogTab
                      skills={data.skills}
                      learningLog={data.learningLog}
                      milestones={data.milestones}
                      onChangeSkills={(skills) => onSaveData({ ...data, skills })}
                      onChangeLog={(learningLog) =>
                        onSaveData({ ...data, learningLog })
                      }
                      onChangeMilestones={(milestones) =>
                        onSaveData({ ...data, milestones })
                      }
                      onNotify={notify}
                    />
                  )}
                  {activeTab === 'profile' && (
                    <ProfileResumeTab
                      profile={data.profile}
                      onChange={(profile) => onSaveData({ ...data, profile })}
                      onNotify={notify}
                    />
                  )}
                  {activeTab === 'social' && (
                    <SocialLinksTab
                      socialLinks={data.socialLinks}
                      onChange={(socialLinks) =>
                        onSaveData({ ...data, socialLinks })
                      }
                      onNotify={notify}
                    />
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
