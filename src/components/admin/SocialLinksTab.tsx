import { useState } from 'react';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import type { SocialLinkItem, SocialPlatformIcon } from '../../types/portfolio';
import {
  createSafeId,
  sanitizeExternalUrl,
  sanitizeText,
} from '../../utils/security';
import { SocialIcon } from '../SocialIcon';
import {
  adminInputClass,
  adminLabelClass,
  adminSelectClass,
} from './adminStyles';

interface SocialLinksTabProps {
  socialLinks: SocialLinkItem[];
  onChange: (next: SocialLinkItem[]) => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

const ICON_OPTIONS: Array<{ value: SocialPlatformIcon; label: string }> = [
  { value: 'github', label: 'GitHub' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'kaggle', label: 'Kaggle' },
  { value: 'x', label: 'X (Twitter)' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'instagram', label: 'Instagram' },
  { value: 'discord', label: 'Discord' },
  { value: 'website', label: 'Website' },
  { value: 'email', label: 'Email' },
];

export function SocialLinksTab({
  socialLinks,
  onChange,
  onNotify,
}: SocialLinksTabProps) {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [label, setLabel] = useState('');
  const [handle, setHandle] = useState('');
  const [url, setUrl] = useState('');
  const [icon, setIcon] = useState<SocialPlatformIcon>('github');
  const [description, setDescription] = useState('');

  const resetForm = () => {
    setEditingId(null);
    setLabel('');
    setHandle('');
    setUrl('');
    setIcon('github');
    setDescription('');
  };

  const handleEdit = (item: SocialLinkItem) => {
    setEditingId(item.id);
    setLabel(item.label);
    setHandle(item.handle);
    setUrl(item.url);
    setIcon(item.icon);
    setDescription(item.description ?? '');
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanLabel = sanitizeText(label, 40);
    if (!cleanLabel) {
      onNotify('Platform label is required.', 'err');
      return;
    }

    const safeUrl = sanitizeExternalUrl(url, icon === 'email');
    if (!safeUrl) {
      onNotify(
        icon === 'email'
          ? 'Email link must be mailto:name@domain.com or an https:// URL.'
          : 'Social link URL must start with https://',
        'err',
      );
      return;
    }

    const nextItem: SocialLinkItem = {
      id: editingId || createSafeId('social'),
      label: cleanLabel,
      handle: sanitizeText(handle, 80) || cleanLabel,
      url: safeUrl,
      icon,
      description: sanitizeText(description, 100) || undefined,
    };

    if (editingId) {
      onChange(socialLinks.map((s) => (s.id === editingId ? nextItem : s)));
      onNotify(`Updated ${cleanLabel}.`);
    } else {
      onChange([...socialLinks, nextItem]);
      onNotify(`Added ${cleanLabel}.`);
    }
    resetForm();
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5 lg:col-span-5"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
            {editingId ? 'Edit Social Link' : 'Add Social Platform'}
          </h3>
          {editingId && (
            <button
              type="button"
              onClick={resetForm}
              className="font-mono text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              Cancel
            </button>
          )}
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-soc-icon">
            Platform Icon
          </label>
          <select
            id="admin-soc-icon"
            className={adminSelectClass}
            value={icon}
            onChange={(e) => setIcon(e.target.value as SocialPlatformIcon)}
          >
            {ICON_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-soc-label">
            Display Name
          </label>
          <input
            id="admin-soc-label"
            className={adminInputClass}
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="e.g., YouTube"
            maxLength={40}
            required
          />
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-soc-handle">
            Handle
          </label>
          <input
            id="admin-soc-handle"
            className={adminInputClass}
            value={handle}
            onChange={(e) => setHandle(e.target.value)}
            placeholder="@handle"
            maxLength={80}
          />
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-soc-url">
            {icon === 'email' ? 'Email URL (mailto: or https://)' : 'Profile URL (https://)'}
          </label>
          <input
            id="admin-soc-url"
            className={adminInputClass}
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder={icon === 'email' ? 'mailto:hello@example.com' : 'https://...'}
            required
          />
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-soc-desc">
            Short Note (optional)
          </label>
          <input
            id="admin-soc-desc"
            className={adminInputClass}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Tutorials, builds & demos"
            maxLength={100}
          />
        </div>

        <button
          type="submit"
          className="gold-btn inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          <span>{editingId ? 'Save Link' : 'Add Social Link'}</span>
        </button>
      </form>

      <div className="space-y-3 lg:col-span-7">
        <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
          Active Channels ({socialLinks.length})
        </h3>
        {socialLinks.map((item) => (
          <div
            key={item.id}
            className="flex items-center justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4"
          >
            <div className="flex min-w-0 items-center gap-3.5">
              <div className="glass-subtle flex h-10 w-10 shrink-0 items-center justify-center rounded-xl text-[#F1D57A]">
                <SocialIcon icon={item.icon} className="h-4.5 w-4.5" />
              </div>
              <div className="min-w-0">
                <p className="font-display text-sm font-semibold text-[#F8FAFC]">
                  {item.label}{' '}
                  <span className="font-mono text-xs font-normal text-[#38BDF8]">
                    {item.handle}
                  </span>
                </p>
                <p className="truncate font-mono text-[11px] text-[#94A3B8]">
                  {item.url}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleEdit(item)}
                aria-label={`Edit ${item.label}`}
                className="rounded-lg border border-white/10 p-2 text-[#CBD5E1] hover:border-[#D4AF37]/45 hover:text-[#F1D57A]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange(socialLinks.filter((s) => s.id !== item.id));
                  if (editingId === item.id) resetForm();
                  onNotify(`Removed ${item.label}.`);
                }}
                aria-label={`Delete ${item.label}`}
                className="rounded-lg border border-white/10 p-2 text-[#94A3B8] hover:border-rose-400/50 hover:text-rose-300"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
