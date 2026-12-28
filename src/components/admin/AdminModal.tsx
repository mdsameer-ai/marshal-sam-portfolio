import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { onAuthStateChanged, signInWithPopup, signOut, type User } from 'firebase/auth';
import {
  Download,
  ExternalLink,
  Lock,
  LogOut,
  RotateCcw,
  ShieldCheck,
  Upload,
  X,
} from 'lucide-react';
import {
  OWNER_EMAIL,
  auth,
  getStandaloneBrowserUrl,
  googleProvider,
} from '../../lib/firebase';
import {
  exportPortfolioJson,
  parsePortfolioJsonFile,
} from '../../services/portfolioStore';
import type { PortfolioData } from '../../types/portfolio';
import { ProfileResumeTab } from './ProfileResumeTab';
import { ProjectsTab } from './ProjectsTab';
import { SkillsLogTab } from './SkillsLogTab';
import { SocialLinksTab } from './SocialLinksTab';

type AdminTab = 'projects' | 'skills' | 'profile' | 'social';

interface AdminModalProps {
  open: boolean;
  data: PortfolioData;
  onClose: () => void;
  onSaveData: (next: PortfolioData) => Promise<void>;
  onResetDefault: () => Promise<void>;
}

const TABS: Array<{ id: AdminTab; label: string }> = [
  { id: 'projects', label: 'Projects' },
  { id: 'skills', label: 'Skills & Log' },
  { id: 'profile', label: 'Profile & Resume' },
  { id: 'social', label: 'Social Links' },
];

export function AdminModal({
  open,
  data,
  onClose,
  onSaveData,
  onResetDefault,
}: AdminModalProps) {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState('');
  const [showBrowserFallback, setShowBrowserFallback] = useState(
    () => typeof window !== 'undefined' && window.self !== window.top,
  );
  const [activeTab, setActiveTab] = useState<AdminTab>('projects');
  const [toast, setToast] = useState<{ msg: string; tone: 'ok' | 'err' } | null>(
    null,
  );
  const [confirmReset, setConfirmReset] = useState(false);
  const [saving, setSaving] = useState(false);

  const isVerifiedOwner = Boolean(
    user && user.email === OWNER_EMAIL && user.emailVerified,
  );

  const notify = useCallback((msg: string, tone: 'ok' | 'err' = 'ok') => {
    setToast({ msg, tone });
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return () => unsub();
  }, []);

  useEffect(() => {
    if (!toast) return;
    const t = window.setTimeout(() => setToast(null), 4500);
    return () => window.clearTimeout(t);
  }, [toast]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open, onClose]);

  const handleGoogleSignIn = async () => {
    setSigningIn(true);
    setAuthError('');
    try {
      const standaloneUrl = new URL(window.location.href);
      if (standaloneUrl.hostname === '127.0.0.1') {
        standaloneUrl.hostname = 'localhost';
        window.location.replace(standaloneUrl.toString());
        return;
      }

      const credential = await signInWithPopup(auth, googleProvider);
      if (
        credential.user.email !== OWNER_EMAIL ||
        !credential.user.emailVerified
      ) {
        setAuthError(
          `Signed in as ${credential.user.email ?? 'unknown account'}, which is not the authorized portfolio owner.`,
        );
        return;
      }
      notify('Owner Control Panel unlocked.');
    } catch (err) {
      const code =
        err && typeof err === 'object' && 'code' in err
          ? String((err as { code?: unknown }).code)
          : '';
      if (
        code === 'auth/popup-blocked' ||
        code === 'auth/popup-closed-by-user' ||
        code === 'auth/cancelled-popup-request' ||
        code === 'auth/unauthorized-domain'
      ) {
        setShowBrowserFallback(true);
      }
      setAuthError(
        code === 'auth/unauthorized-domain'
          ? 'This preview domain is still authorizing Google Sign-In. Open in a new browser tab or reload in a moment.'
          : err instanceof Error
            ? err.message
            : 'Google Sign-In failed.',
      );
    } finally {
      setSigningIn(false);
    }
  };

  const handleSignOut = async () => {
    await signOut(auth);
    setConfirmReset(false);
    setAuthError('');
  };

  const persist = async (next: PortfolioData) => {
    setSaving(true);
    try {
      await onSaveData(next);
    } catch (err) {
      notify(
        err instanceof Error ? err.message : 'Unable to save changes right now.',
        'err',
      );
    } finally {
      setSaving(false);
    }
  };

  const handleExport = () => {
    exportPortfolioJson(data);
    notify('Exported portfolioData.json backup.');
  };

  const handleImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const parsed = await parsePortfolioJsonFile(file);
      await persist(parsed);
      notify('Imported and saved portfolio JSON.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Import failed.', 'err');
    }
  };

  const handleConfirmReset = async () => {
    setSaving(true);
    try {
      await onResetDefault();
      setConfirmReset(false);
      notify('Reset portfolio back to defaults.');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Reset failed.', 'err');
    } finally {
      setSaving(false);
    }
  };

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
                  {isVerifiedOwner ? (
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
                    {isVerifiedOwner
                      ? `MARSHAL SAM CMS • ${saving ? 'Saving...' : 'Synced'}`
                      : 'Protected Owner Sign-In'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {user && (
                  <button
                    type="button"
                    id="owner-logout-btn"
                    onClick={handleSignOut}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-rose-400/30 bg-rose-500/10 px-3 py-1.5 font-mono text-[11px] text-rose-200 transition-colors hover:border-rose-400/60"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span>Sign Out</span>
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

            {!isVerifiedOwner ? (
              <div className="flex flex-col items-center justify-center px-6 py-14">
                <div className="w-full max-w-sm space-y-5 rounded-2xl border border-white/10 bg-white/[0.025] p-6 text-center sm:p-7">
                  <div>
                    <p className="font-mono text-[11px] tracking-[0.2em] text-[#D4AF37] uppercase">
                      MARSHAL SAM
                    </p>
                    <h3 className="mt-1 font-display text-xl font-semibold text-[#F8FAFC]">
                      Owner Verification
                    </h3>
                    <p className="mt-2 text-xs leading-relaxed text-[#94A3B8]">
                      Sign in with your verified Google account to edit projects,
                      skills, learning logs, resume visibility, and social channels.
                    </p>
                  </div>

                  {authError && (
                    <p
                      role="alert"
                      className="rounded-xl border border-amber-400/30 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-200"
                    >
                      {authError}
                    </p>
                  )}

                  {user && !isVerifiedOwner && (
                    <p className="font-mono text-[11px] text-[#94A3B8]">
                      Currently signed in as {user.email}. Switch to the owner
                      Google account to unlock editing.
                    </p>
                  )}

                  <button
                    type="button"
                    id="owner-google-signin-btn"
                    disabled={!authReady || signingIn}
                    onClick={handleGoogleSignIn}
                    className="gold-btn inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span>
                      {signingIn ? 'Opening Google Sign-In...' : 'Sign in with Google'}
                    </span>
                  </button>

                  {showBrowserFallback && (
                    <a
                      href={getStandaloneBrowserUrl()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1.5 font-mono text-xs text-[#38BDF8] underline-offset-4 hover:underline"
                    >
                      <span>Open in Browser to Sign In</span>
                      <ExternalLink className="h-3.5 w-3.5" />
                    </a>
                  )}
                </div>
              </div>
            ) : (
              <>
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
                      onChange={(projects) => void persist({ ...data, projects })}
                      onNotify={notify}
                    />
                  )}
                  {activeTab === 'skills' && (
                    <SkillsLogTab
                      skills={data.skills}
                      learningLog={data.learningLog}
                      milestones={data.milestones}
                      onChangeSkills={(skills) => void persist({ ...data, skills })}
                      onChangeLog={(learningLog) =>
                        void persist({ ...data, learningLog })
                      }
                      onChangeMilestones={(milestones) =>
                        void persist({ ...data, milestones })
                      }
                      onNotify={notify}
                    />
                  )}
                  {activeTab === 'profile' && (
                    <ProfileResumeTab
                      profile={data.profile}
                      onChange={(profile) => void persist({ ...data, profile })}
                      onNotify={notify}
                    />
                  )}
                  {activeTab === 'social' && (
                    <SocialLinksTab
                      socialLinks={data.socialLinks}
                      onChange={(socialLinks) =>
                        void persist({ ...data, socialLinks })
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
