import { useState } from 'react';
import { Save, Upload } from 'lucide-react';
import type { ProfileData } from '../../types/portfolio';
import { compressImageUpload } from '../../utils/imageCompression';
import {
  sanitizeExternalUrl,
  sanitizeImageSrc,
  sanitizeText,
} from '../../utils/security';
import { adminInputClass, adminLabelClass } from './adminStyles';

interface ProfileResumeTabProps {
  profile: ProfileData;
  onChange: (next: ProfileData) => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

export function ProfileResumeTab({
  profile,
  onChange,
  onNotify,
}: ProfileResumeTabProps) {
  const [draft, setDraft] = useState<ProfileData>(() => structuredClone(profile));
  const [uploadingIdx, setUploadingIdx] = useState<number | null>(null);

  const handleUploadAboutImage = async (
    idx: number,
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploadingIdx(idx);
    try {
      const compressed = await compressImageUpload(file, 800, 0.75);
      setDraft((prev) => ({
        ...prev,
        aboutImages: prev.aboutImages.map((img, i) =>
          i === idx ? { ...img, src: compressed } : img,
        ),
      }));
      onNotify(`About visual #${idx + 1} compressed and updated.`);
    } catch (err) {
      onNotify(err instanceof Error ? err.message : 'Upload failed.', 'err');
    } finally {
      setUploadingIdx(null);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const resumeRaw = draft.resumeUrl.trim();
    const safeResume = sanitizeExternalUrl(resumeRaw, false);

    if (draft.resumeEnabled && !safeResume) {
      onNotify('Enable Resume requires a valid https:// download URL.', 'err');
      return;
    }

    if (resumeRaw && !safeResume) {
      onNotify('Resume URL must start with https://', 'err');
      return;
    }

    const sanitizedImages = draft.aboutImages.map((img, i) => ({
      ...img,
      src: sanitizeImageSrc(img.src) || profile.aboutImages[i]?.src || '',
      caption: sanitizeText(img.caption, 80) || 'MARSHAL SAM',
      alt: sanitizeText(img.alt, 200) || 'Engineering visual',
    }));

    onChange({
      ...draft,
      brandName: 'MARSHAL SAM',
      versionBadge: sanitizeText(draft.versionBadge, 16) || 'v1.0',
      statusPill: sanitizeText(draft.statusPill, 64) || profile.statusPill,
      heroIntro: sanitizeText(draft.heroIntro, 180) || profile.heroIntro,
      heroTagline: sanitizeText(draft.heroTagline, 320, true) || profile.heroTagline,
      aboutBio: sanitizeText(draft.aboutBio, 1600, true) || profile.aboutBio,
      aboutImages: sanitizedImages,
      resumeEnabled: draft.resumeEnabled && Boolean(safeResume),
      resumeUrl: safeResume,
    });
    onNotify('Profile, brand badge & Resume settings saved.');
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>
          <label className={adminLabelClass} htmlFor="admin-prof-version">
            Site Version Badge
          </label>
          <input
            id="admin-prof-version"
            className={adminInputClass}
            value={draft.versionBadge}
            onChange={(e) =>
              setDraft((p) => ({ ...p, versionBadge: e.target.value }))
            }
            placeholder="v1.0"
            maxLength={16}
          />
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-prof-pill">
            Hero Status Pill
          </label>
          <input
            id="admin-prof-pill"
            className={adminInputClass}
            value={draft.statusPill}
            onChange={(e) => setDraft((p) => ({ ...p, statusPill: e.target.value }))}
            maxLength={64}
          />
        </div>
      </div>

      <div>
        <label className={adminLabelClass} htmlFor="admin-prof-intro">
          Hero Introduction Line
        </label>
        <input
          id="admin-prof-intro"
          className={adminInputClass}
          value={draft.heroIntro}
          onChange={(e) => setDraft((p) => ({ ...p, heroIntro: e.target.value }))}
          maxLength={180}
        />
      </div>

      <div>
        <label className={adminLabelClass} htmlFor="admin-prof-tagline">
          Hero Tagline
        </label>
        <textarea
          id="admin-prof-tagline"
          className={`${adminInputClass} min-h-[72px] resize-y`}
          value={draft.heroTagline}
          onChange={(e) => setDraft((p) => ({ ...p, heroTagline: e.target.value }))}
          maxLength={320}
        />
      </div>

      <div>
        <label className={adminLabelClass} htmlFor="admin-prof-bio">
          About Bio
        </label>
        <textarea
          id="admin-prof-bio"
          className={`${adminInputClass} min-h-[112px] resize-y`}
          value={draft.aboutBio}
          onChange={(e) => setDraft((p) => ({ ...p, aboutBio: e.target.value }))}
          maxLength={1600}
        />
      </div>

      <div className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5">
        <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
          About Section Visuals
        </h3>
        {draft.aboutImages.map((img, idx) => (
          <div
            key={img.id}
            className="grid grid-cols-1 gap-3 rounded-xl border border-white/[0.07] bg-white/[0.02] p-3.5 md:grid-cols-12"
          >
            <div className="md:col-span-4">
              <label className={adminLabelClass} htmlFor={`about-cap-${idx}`}>
                Caption #{idx + 1}
              </label>
              <input
                id={`about-cap-${idx}`}
                className={adminInputClass}
                value={img.caption}
                onChange={(e) =>
                  setDraft((p) => ({
                    ...p,
                    aboutImages: p.aboutImages.map((item, i) =>
                      i === idx ? { ...item, caption: e.target.value } : item,
                    ),
                  }))
                }
              />
            </div>
            <div className="md:col-span-8">
              <label className={adminLabelClass} htmlFor={`about-src-${idx}`}>
                Image URL (https://) or Upload
              </label>
              <div className="flex flex-col gap-2 sm:flex-row">
                <input
                  id={`about-src-${idx}`}
                  className={adminInputClass}
                  value={img.src}
                  onChange={(e) =>
                    setDraft((p) => ({
                      ...p,
                      aboutImages: p.aboutImages.map((item, i) =>
                        i === idx ? { ...item, src: e.target.value } : item,
                      ),
                    }))
                  }
                />
                <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3.5 py-2.5 font-mono text-xs text-[#7DD3FC]">
                  <Upload className="h-3.5 w-3.5" />
                  <span>{uploadingIdx === idx ? '...' : 'Upload'}</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    className="sr-only"
                    onChange={(e) => handleUploadAboutImage(idx, e)}
                    disabled={uploadingIdx === idx}
                  />
                </label>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="space-y-4 rounded-2xl border border-[#D4AF37]/25 bg-[#D4AF37]/[0.04] p-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="font-display text-sm font-semibold text-[#F8FAFC]">
              Resume Download Button
            </h3>
            <p className="text-xs text-[#94A3B8]">
              Hidden on the Hero by default until toggled ON with a valid https:// URL.
            </p>
          </div>
          <label className="inline-flex cursor-pointer items-center gap-2.5 font-mono text-xs text-[#F1D57A]">
            <input
              type="checkbox"
              checked={draft.resumeEnabled}
              onChange={(e) =>
                setDraft((p) => ({ ...p, resumeEnabled: e.target.checked }))
              }
              className="h-4 w-4 accent-[#D4AF37]"
            />
            <span>{draft.resumeEnabled ? 'Visible (ON)' : 'Hidden (OFF)'}</span>
          </label>
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-prof-resume">
            Resume URL (strictly https://)
          </label>
          <input
            id="admin-prof-resume"
            type="url"
            className={adminInputClass}
            value={draft.resumeUrl}
            onChange={(e) => setDraft((p) => ({ ...p, resumeUrl: e.target.value }))}
            placeholder="https://example.com/resume.pdf"
          />
        </div>
      </div>

      <button
        type="submit"
        className="gold-btn inline-flex items-center gap-2 rounded-xl px-6 py-2.5 text-sm font-semibold"
      >
        <Save className="h-4 w-4" />
        <span>Save Profile &amp; Resume</span>
      </button>
    </form>
  );
}
