import { useState } from 'react';
import { Pencil, Plus, Trash2, Upload } from 'lucide-react';
import type {
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
} from '../../types/portfolio';
import { compressImageUpload } from '../../utils/imageCompression';
import {
  createSafeId,
  sanitizeExternalUrl,
  sanitizeImageSrc,
  sanitizeText,
} from '../../utils/security';
import {
  adminInputClass,
  adminLabelClass,
  adminSelectClass,
} from './adminStyles';

interface ProjectsTabProps {
  projects: ProjectItem[];
  onChange: (next: ProjectItem[]) => void;
  onNotify: (msg: string, tone?: 'ok' | 'err') => void;
}

const CATEGORIES: ProjectCategory[] = ['AI / ML', 'Web Apps', 'Python', 'DSA'];
const STATUSES: ProjectStatus[] = ['Live', 'In Progress', 'Archived'];

interface DraftProject {
  id: string;
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  year: string;
  summary: string;
  description: string;
  techInput: string;
  coverImage: string;
  demoUrl: string;
  githubUrl: string;
  featured: boolean;
}

function emptyDraft(): DraftProject {
  return {
    id: '',
    title: '',
    category: 'AI / ML',
    status: 'In Progress',
    year: String(new Date().getFullYear()),
    summary: '',
    description: '',
    techInput: 'Python',
    coverImage: '',
    demoUrl: '',
    githubUrl: '',
    featured: false,
  };
}

export function ProjectsTab({ projects, onChange, onNotify }: ProjectsTabProps) {
  const [draft, setDraft] = useState<DraftProject>(emptyDraft);
  const [isEditing, setIsEditing] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleEdit = (project: ProjectItem) => {
    setDraft({
      id: project.id,
      title: project.title,
      category: project.category,
      status: project.status,
      year: project.year,
      summary: project.summary,
      description: project.description,
      techInput: project.techStack.join(', '),
      coverImage: project.coverImage,
      demoUrl: project.demoUrl,
      githubUrl: project.githubUrl,
      featured: project.featured,
    });
    setIsEditing(true);
  };

  const handleUploadCover = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setUploading(true);
    try {
      const compressed = await compressImageUpload(file, 800, 0.75);
      setDraft((prev) => ({ ...prev, coverImage: compressed }));
      onNotify('Cover image compressed (max 800px) and ready to save.');
    } catch (err) {
      onNotify(
        err instanceof Error ? err.message : 'Image upload failed.',
        'err',
      );
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const title = sanitizeText(draft.title, 120);
    if (!title) {
      onNotify('Project title is required.', 'err');
      return;
    }

    const demoRaw = draft.demoUrl.trim();
    const githubRaw = draft.githubUrl.trim();
    const coverRaw = draft.coverImage.trim();

    if (demoRaw && !sanitizeExternalUrl(demoRaw, false)) {
      onNotify('Live Demo URL must start with https://', 'err');
      return;
    }
    if (githubRaw && !sanitizeExternalUrl(githubRaw, false)) {
      onNotify('GitHub URL must start with https://', 'err');
      return;
    }
    if (coverRaw && !sanitizeImageSrc(coverRaw)) {
      onNotify(
        'Cover image must be a compressed upload or a valid https:// image URL.',
        'err',
      );
      return;
    }

    const techStack = draft.techInput
      .split(',')
      .map((item) => sanitizeText(item, 36))
      .filter(Boolean)
      .slice(0, 12);

    const record: ProjectItem = {
      id: draft.id || createSafeId('proj'),
      title,
      category: draft.category,
      status: draft.status,
      year: sanitizeText(draft.year, 12) || String(new Date().getFullYear()),
      summary: sanitizeText(draft.summary, 220) || title,
      description:
        sanitizeText(draft.description, 2000, true) ||
        sanitizeText(draft.summary, 220) ||
        title,
      techStack,
      coverImage: sanitizeImageSrc(coverRaw),
      demoUrl: sanitizeExternalUrl(demoRaw, false),
      githubUrl: sanitizeExternalUrl(githubRaw, false),
      featured: draft.featured,
    };

    if (isEditing && draft.id) {
      onChange(projects.map((p) => (p.id === draft.id ? record : p)));
      onNotify(`Updated project "${record.title}".`);
    } else {
      onChange([record, ...projects]);
      onNotify(`Added project "${record.title}".`);
    }

    setDraft(emptyDraft());
    setIsEditing(false);
  };

  const handleDelete = (id: string, title: string) => {
    onChange(projects.filter((p) => p.id !== id));
    if (draft.id === id) {
      setDraft(emptyDraft());
      setIsEditing(false);
    }
    onNotify(`Removed project "${title}".`);
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-2xl border border-white/10 bg-white/[0.02] p-5 lg:col-span-6"
      >
        <div className="flex items-center justify-between">
          <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
            {isEditing ? 'Edit Project' : 'Add New Project'}
          </h3>
          {isEditing && (
            <button
              type="button"
              onClick={() => {
                setDraft(emptyDraft());
                setIsEditing(false);
              }}
              className="font-mono text-xs text-[#94A3B8] hover:text-[#F8FAFC]"
            >
              Cancel Edit
            </button>
          )}
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-proj-title">
            Project Title
          </label>
          <input
            id="admin-proj-title"
            className={adminInputClass}
            value={draft.title}
            onChange={(e) => setDraft((p) => ({ ...p, title: e.target.value }))}
            placeholder="e.g., Sentiment Classifier v1"
            maxLength={120}
            required
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          <div>
            <label className={adminLabelClass} htmlFor="admin-proj-cat">
              Category
            </label>
            <select
              id="admin-proj-cat"
              className={adminSelectClass}
              value={draft.category}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  category: e.target.value as ProjectCategory,
                }))
              }
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={adminLabelClass} htmlFor="admin-proj-status">
              Status
            </label>
            <select
              id="admin-proj-status"
              className={adminSelectClass}
              value={draft.status}
              onChange={(e) =>
                setDraft((p) => ({
                  ...p,
                  status: e.target.value as ProjectStatus,
                }))
              }
            >
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className={adminLabelClass} htmlFor="admin-proj-year">
              Year
            </label>
            <input
              id="admin-proj-year"
              className={adminInputClass}
              value={draft.year}
              onChange={(e) => setDraft((p) => ({ ...p, year: e.target.value }))}
              placeholder="2027"
              maxLength={12}
            />
          </div>
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-proj-summary">
            Short Card Summary
          </label>
          <input
            id="admin-proj-summary"
            className={adminInputClass}
            value={draft.summary}
            onChange={(e) => setDraft((p) => ({ ...p, summary: e.target.value }))}
            placeholder="One concise sentence for the card grid."
            maxLength={220}
          />
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-proj-desc">
            Full Modal Description
          </label>
          <textarea
            id="admin-proj-desc"
            className={`${adminInputClass} min-h-[88px] resize-y`}
            value={draft.description}
            onChange={(e) =>
              setDraft((p) => ({ ...p, description: e.target.value }))
            }
            placeholder="Architecture notes, learnings, and milestones..."
            maxLength={2000}
          />
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-proj-tech">
            Tech Stack (comma-separated)
          </label>
          <input
            id="admin-proj-tech"
            className={adminInputClass}
            value={draft.techInput}
            onChange={(e) => setDraft((p) => ({ ...p, techInput: e.target.value }))}
            placeholder="Python, scikit-learn, Pandas"
          />
        </div>

        <div>
          <label className={adminLabelClass} htmlFor="admin-proj-cover">
            Cover Image (Compressed Upload or https:// URL)
          </label>
          <div className="flex flex-col gap-2 sm:flex-row">
            <input
              id="admin-proj-cover"
              className={adminInputClass}
              value={draft.coverImage}
              onChange={(e) =>
                setDraft((p) => ({ ...p, coverImage: e.target.value }))
              }
              placeholder="https://... or upload an image"
            />
            <label className="inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-4 py-2.5 font-mono text-xs text-[#7DD3FC] hover:border-[#38BDF8]/65">
              <Upload className="h-3.5 w-3.5" />
              <span>{uploading ? 'Compressing...' : 'Upload'}</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                className="sr-only"
                onChange={handleUploadCover}
                disabled={uploading}
              />
            </label>
          </div>
          {draft.coverImage && sanitizeImageSrc(draft.coverImage) && (
            <div className="mt-2 flex items-center gap-3">
              <img
                src={sanitizeImageSrc(draft.coverImage)}
                alt="Cover preview"
                className="h-12 w-20 rounded-lg border border-white/10 object-cover"
              />
              <button
                type="button"
                onClick={() => setDraft((p) => ({ ...p, coverImage: '' }))}
                className="font-mono text-[11px] text-[#94A3B8] hover:text-rose-300"
              >
                Clear cover
              </button>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label className={adminLabelClass} htmlFor="admin-proj-demo">
              Live Demo URL (https://)
            </label>
            <input
              id="admin-proj-demo"
              type="url"
              className={adminInputClass}
              value={draft.demoUrl}
              onChange={(e) => setDraft((p) => ({ ...p, demoUrl: e.target.value }))}
              placeholder="https://..."
            />
          </div>
          <div>
            <label className={adminLabelClass} htmlFor="admin-proj-github">
              GitHub URL (https://)
            </label>
            <input
              id="admin-proj-github"
              type="url"
              className={adminInputClass}
              value={draft.githubUrl}
              onChange={(e) =>
                setDraft((p) => ({ ...p, githubUrl: e.target.value }))
              }
              placeholder="https://github.com/..."
            />
          </div>
        </div>

        <button
          type="submit"
          id="admin-proj-submit"
          className="gold-btn inline-flex w-full items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold"
        >
          <Plus className="h-4 w-4" />
          <span>{isEditing ? 'Save Project Changes' : 'Add Project'}</span>
        </button>
      </form>

      <div className="space-y-3 lg:col-span-6">
        <h3 className="font-display text-base font-semibold text-[#F8FAFC]">
          Saved Projects ({projects.length})
        </h3>
        {projects.map((project) => (
          <div
            key={project.id}
            className="flex items-start justify-between gap-3 rounded-xl border border-white/[0.08] bg-white/[0.025] p-4"
          >
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="truncate font-display text-sm font-semibold text-[#F8FAFC]">
                  {project.title}
                </span>
                <span className="rounded-full border border-[#D4AF37]/30 bg-[#D4AF37]/10 px-2 py-0.5 font-mono text-[10px] text-[#F1D57A]">
                  {project.status}
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-[#38BDF8]">
                {project.category} • {project.year}
              </p>
              <p className="mt-1 line-clamp-2 text-xs text-[#94A3B8]">
                {project.summary}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1.5">
              <button
                type="button"
                onClick={() => handleEdit(project)}
                aria-label={`Edit ${project.title}`}
                className="rounded-lg border border-white/10 p-2 text-[#CBD5E1] hover:border-[#D4AF37]/45 hover:text-[#F1D57A]"
              >
                <Pencil className="h-3.5 w-3.5" />
              </button>
              <button
                type="button"
                onClick={() => handleDelete(project.id, project.title)}
                aria-label={`Delete ${project.title}`}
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
