import type {
  JourneyMilestone,
  LearningLogEntry,
  PortfolioData,
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
  SkillCategory,
  SkillItem,
  SkillStage,
  SocialLinkItem,
  SocialPlatformIcon,
} from '../types/portfolio';

const VALID_SKILL_CATEGORIES: readonly SkillCategory[] = [
  'Languages',
  'AI & Data',
  'Core CS & Tools',
];

const VALID_SKILL_STAGES: readonly SkillStage[] = [
  'Practicing Daily',
  'Foundations',
  'Exploring',
  'Proficient',
];

const VALID_PROJECT_CATEGORIES: readonly ProjectCategory[] = [
  'AI / ML',
  'Web Apps',
  'Python',
  'DSA',
];

const VALID_PROJECT_STATUSES: readonly ProjectStatus[] = [
  'Live',
  'In Progress',
  'Archived',
];

const VALID_MILESTONE_TYPES: readonly JourneyMilestone['type'][] = [
  'Education',
  'Certification',
  'Hackathon',
  'Internship',
  'Milestone',
];

const VALID_SOCIAL_ICONS: readonly SocialPlatformIcon[] = [
  'github',
  'linkedin',
  'kaggle',
  'x',
  'youtube',
  'instagram',
  'discord',
  'website',
  'email',
];

const LOCAL_IMAGE_REGEX = /^\/images\/[a-zA-Z0-9._-]+\.(?:jpg|jpeg|png|webp)$/;
const DATA_IMAGE_REGEX = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const SAFE_EMAIL_REGEX = /^mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export function sanitizeText(
  value: unknown,
  maxLength = 500,
  allowNewlines = false,
): string {
  if (typeof value !== 'string') return '';
  let stripped = '';
  for (let i = 0; i < value.length; i += 1) {
    const ch = value[i];
    const code = value.charCodeAt(i);
    if (ch === '<' || ch === '>') continue;
    if (code === 127) continue;
    if (code < 32) {
      if (allowNewlines && (code === 10 || code === 13 || code === 9)) {
        stripped += ch;
      } else if (!allowNewlines) {
        stripped += ' ';
      }
      continue;
    }
    stripped += ch;
  }

  const normalized = allowNewlines
    ? stripped
    : stripped.replace(/\s+/g, ' ');

  return normalized.trim().slice(0, maxLength);
}

export function sanitizeExternalUrl(raw: unknown, allowMailto = false): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().slice(0, 1000);
  if (!trimmed) return '';

  if (allowMailto && trimmed.toLowerCase().startsWith('mailto:')) {
    return SAFE_EMAIL_REGEX.test(trimmed) ? trimmed : '';
  }

  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'https:') return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function sanitizeImageSrc(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.length > 400_000) return '';

  if (LOCAL_IMAGE_REGEX.test(trimmed)) return trimmed;
  if (DATA_IMAGE_REGEX.test(trimmed)) return trimmed;

  return sanitizeExternalUrl(trimmed, false);
}

export function createSafeId(prefix: string): string {
  const safePrefix = prefix.replace(/[^a-z0-9-]/gi, '').toLowerCase() || 'item';
  const rand =
    globalThis.crypto?.randomUUID?.().slice(0, 8) ??
    Math.random().toString(36).slice(2, 10);
  return `${safePrefix}-${rand}`;
}

function asEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
  fallback: T,
): T {
  return typeof value === 'string' && allowed.includes(value as T)
    ? (value as T)
    : fallback;
}

export function sanitizeSkill(raw: unknown): SkillItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const name = sanitizeText(obj.name, 60);
  if (!name) return null;
  const note = sanitizeText(obj.note, 140);
  return {
    id: sanitizeText(obj.id, 60) || createSafeId('skill'),
    name,
    category: asEnum(obj.category, VALID_SKILL_CATEGORIES, 'Core CS & Tools'),
    stage: asEnum(obj.stage, VALID_SKILL_STAGES, 'Exploring'),
    ...(note ? { note } : {}),
  };
}

export function sanitizeProject(raw: unknown): ProjectItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const title = sanitizeText(obj.title, 120);
  if (!title) return null;

  const techStack = Array.isArray(obj.techStack)
    ? obj.techStack
        .map((t) => sanitizeText(t, 36))
        .filter(Boolean)
        .slice(0, 12)
    : [];

  return {
    id: sanitizeText(obj.id, 80) || createSafeId('proj'),
    title,
    category: asEnum(obj.category, VALID_PROJECT_CATEGORIES, 'Web Apps'),
    status: asEnum(obj.status, VALID_PROJECT_STATUSES, 'In Progress'),
    summary: sanitizeText(obj.summary, 220),
    description: sanitizeText(obj.description, 2000, true),
    techStack,
    coverImage: sanitizeImageSrc(obj.coverImage),
    demoUrl: sanitizeExternalUrl(obj.demoUrl, false),
    githubUrl: sanitizeExternalUrl(obj.githubUrl, false),
    featured: Boolean(obj.featured),
    year: sanitizeText(obj.year, 12) || String(new Date().getFullYear()),
  };
}

export function sanitizeLogEntry(raw: unknown): LearningLogEntry | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const title = sanitizeText(obj.title, 120);
  if (!title) return null;
  const tag = sanitizeText(obj.tag, 28);
  return {
    id: sanitizeText(obj.id, 60) || createSafeId('log'),
    dateLabel: sanitizeText(obj.dateLabel, 32) || 'Dec 2026',
    title,
    details: sanitizeText(obj.details, 600, true),
    ...(tag ? { tag } : {}),
  };
}

export function sanitizeMilestone(raw: unknown): JourneyMilestone | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const title = sanitizeText(obj.title, 120);
  if (!title) return null;
  return {
    id: sanitizeText(obj.id, 60) || createSafeId('mile'),
    period: sanitizeText(obj.period, 40) || '2026',
    title,
    organization: sanitizeText(obj.organization, 140),
    description: sanitizeText(obj.description, 600, true),
    type: asEnum(obj.type, VALID_MILESTONE_TYPES, 'Milestone'),
  };
}

export function sanitizeSocialLink(raw: unknown): SocialLinkItem | null {
  if (!raw || typeof raw !== 'object') return null;
  const obj = raw as Record<string, unknown>;
  const label = sanitizeText(obj.label, 40);
  const icon = asEnum(obj.icon, VALID_SOCIAL_ICONS, 'website');
  const url = sanitizeExternalUrl(obj.url, icon === 'email');
  if (!label || !url) return null;
  const description = sanitizeText(obj.description, 100);
  return {
    id: sanitizeText(obj.id, 60) || createSafeId('social'),
    label,
    handle: sanitizeText(obj.handle, 80),
    url,
    icon,
    ...(description ? { description } : {}),
  };
}

export function sanitizePortfolioData(
  raw: unknown,
  fallback: PortfolioData,
): PortfolioData {
  if (!raw || typeof raw !== 'object') return fallback;
  const obj = raw as Record<string, unknown>;
  const profileRaw = (obj.profile ?? {}) as Record<string, unknown>;

  const rawAboutImages = Array.isArray(profileRaw.aboutImages)
    ? profileRaw.aboutImages
    : fallback.profile.aboutImages;

  const aboutImages = rawAboutImages
    .map((img, idx) => {
      if (!img || typeof img !== 'object') return null;
      const item = img as Record<string, unknown>;
      const src = sanitizeImageSrc(item.src);
      if (!src) return null;
      return {
        id: sanitizeText(item.id, 50) || `about-img-${idx + 1}`,
        src,
        alt: sanitizeText(item.alt, 200) || 'Engineering visual',
        caption: sanitizeText(item.caption, 80) || 'MARSHAL SAM',
      };
    })
    .filter((img): img is NonNullable<typeof img> => Boolean(img))
    .slice(0, 4);

  const resumeUrl = sanitizeExternalUrl(profileRaw.resumeUrl, false);
  const resumeEnabled = Boolean(profileRaw.resumeEnabled) && Boolean(resumeUrl);

  const skills = Array.isArray(obj.skills)
    ? obj.skills.map(sanitizeSkill).filter((s): s is SkillItem => Boolean(s)).slice(0, 60)
    : fallback.skills;

  const projects = Array.isArray(obj.projects)
    ? obj.projects.map(sanitizeProject).filter((p): p is ProjectItem => Boolean(p)).slice(0, 60)
    : fallback.projects;

  const learningLog = Array.isArray(obj.learningLog)
    ? obj.learningLog.map(sanitizeLogEntry).filter((l): l is LearningLogEntry => Boolean(l)).slice(0, 80)
    : fallback.learningLog;

  const milestones = Array.isArray(obj.milestones)
    ? obj.milestones.map(sanitizeMilestone).filter((m): m is JourneyMilestone => Boolean(m)).slice(0, 40)
    : fallback.milestones;

  const socialLinks = Array.isArray(obj.socialLinks)
    ? obj.socialLinks.map(sanitizeSocialLink).filter((s): s is SocialLinkItem => Boolean(s)).slice(0, 20)
    : fallback.socialLinks;

  const updatedAtRaw = obj.updatedAt;
  const updatedAt =
    typeof updatedAtRaw === 'string' && !Number.isNaN(Date.parse(updatedAtRaw))
      ? updatedAtRaw
      : updatedAtRaw && typeof updatedAtRaw === 'object' && 'toDate' in updatedAtRaw &&
          typeof (updatedAtRaw as { toDate: () => Date }).toDate === 'function'
        ? (updatedAtRaw as { toDate: () => Date }).toDate().toISOString()
        : new Date().toISOString();

  return {
    schemaVersion: 1,
    updatedAt,
    profile: {
      brandName: 'MARSHAL SAM',
      versionBadge: sanitizeText(profileRaw.versionBadge, 16) || fallback.profile.versionBadge,
      statusPill: sanitizeText(profileRaw.statusPill, 64) || fallback.profile.statusPill,
      heroIntro: sanitizeText(profileRaw.heroIntro, 180) || fallback.profile.heroIntro,
      heroTagline: sanitizeText(profileRaw.heroTagline, 320, true) || fallback.profile.heroTagline,
      aboutBio: sanitizeText(profileRaw.aboutBio, 1600, true) || fallback.profile.aboutBio,
      aboutImages: aboutImages.length > 0 ? aboutImages : fallback.profile.aboutImages,
      resumeEnabled,
      resumeUrl,
    },
    skills,
    projects,
    learningLog,
    milestones,
    socialLinks,
  };
}
