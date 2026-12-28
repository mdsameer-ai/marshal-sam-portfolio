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

export const DEFAULT_ADMIN_PASSCODE = 'MARSHAL2027';
export const MAX_FAILED_ATTEMPTS = 5;
export const LOCKOUT_DURATION_MS = 5 * 60 * 1000;
export const INACTIVITY_TIMEOUT_MS = 15 * 60 * 1000;

const LOCKOUT_STORAGE_KEY = 'marshal_sam_auth_guard_v1';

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

const HEX_SHA256_REGEX = /^[a-f0-9]{64}$/;
const LOCAL_IMAGE_REGEX = /^\/images\/[a-zA-Z0-9._-]+\.(?:jpg|jpeg|png|webp)$/;
const DATA_IMAGE_REGEX = /^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const SAFE_EMAIL_REGEX = /^mailto:[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}$/;

export interface LockoutState {
  failedAttempts: number;
  lockedUntil: number | null;
}

export async function sha256Hex(value: string): Promise<string> {
  if (!globalThis.crypto?.subtle) {
    throw new Error('Secure hashing is unavailable in this browser context.');
  }
  const encoded = new TextEncoder().encode(value);
  const digest = await globalThis.crypto.subtle.digest('SHA-256', encoded);
  return Array.from(new Uint8Array(digest))
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('');
}

function timingSafeEqualHex(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i += 1) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

export async function verifyAdminPasscode(input: string): Promise<boolean> {
  const normalized = input.trim();
  if (!normalized || normalized.length > 128) return false;

  const inputHash = await sha256Hex(normalized);
  const configuredHash = (
    import.meta.env.VITE_ADMIN_PASS_HASH as string | undefined
  )
    ?.trim()
    .toLowerCase();

  const expectedHash =
    configuredHash && HEX_SHA256_REGEX.test(configuredHash)
      ? configuredHash
      : await sha256Hex(DEFAULT_ADMIN_PASSCODE);

  return timingSafeEqualHex(inputHash, expectedHash);
}

export function getLockoutState(): LockoutState {
  try {
    const raw = localStorage.getItem(LOCKOUT_STORAGE_KEY);
    if (!raw) return { failedAttempts: 0, lockedUntil: null };
    const parsed = JSON.parse(raw) as Partial<LockoutState>;
    const failedAttempts =
      typeof parsed.failedAttempts === 'number' && Number.isFinite(parsed.failedAttempts)
        ? Math.max(0, Math.floor(parsed.failedAttempts))
        : 0;
    const lockedUntil =
      typeof parsed.lockedUntil === 'number' && Number.isFinite(parsed.lockedUntil)
        ? parsed.lockedUntil
        : null;

    if (lockedUntil && lockedUntil <= Date.now()) {
      clearLockoutState();
      return { failedAttempts: 0, lockedUntil: null };
    }
    return { failedAttempts, lockedUntil };
  } catch {
    return { failedAttempts: 0, lockedUntil: null };
  }
}

export function recordFailedAttempt(): LockoutState {
  const current = getLockoutState();
  const nextAttempts = current.failedAttempts + 1;
  const lockedUntil =
    nextAttempts >= MAX_FAILED_ATTEMPTS ? Date.now() + LOCKOUT_DURATION_MS : null;
  const nextState: LockoutState = {
    failedAttempts: nextAttempts,
    lockedUntil,
  };
  try {
    localStorage.setItem(LOCKOUT_STORAGE_KEY, JSON.stringify(nextState));
  } catch {
    // Ignore storage quota issues for lockout persistence.
  }
  return nextState;
}

export function clearLockoutState(): void {
  try {
    localStorage.removeItem(LOCKOUT_STORAGE_KEY);
  } catch {
    // Ignore storage errors.
  }
}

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
  if (!trimmed) return '';

  if (LOCAL_IMAGE_REGEX.test(trimmed)) return trimmed;
  if (DATA_IMAGE_REGEX.test(trimmed) && trimmed.length <= 1_500_000) return trimmed;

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
  return {
    id: sanitizeText(obj.id, 60) || createSafeId('skill'),
    name,
    category: asEnum(obj.category, VALID_SKILL_CATEGORIES, 'Core CS & Tools'),
    stage: asEnum(obj.stage, VALID_SKILL_STAGES, 'Exploring'),
    note: sanitizeText(obj.note, 140) || undefined,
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
    id: sanitizeText(obj.id, 60) || createSafeId('proj'),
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
  return {
    id: sanitizeText(obj.id, 60) || createSafeId('log'),
    dateLabel: sanitizeText(obj.dateLabel, 32) || 'Dec 2026',
    title,
    details: sanitizeText(obj.details, 600, true),
    tag: sanitizeText(obj.tag, 28) || undefined,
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
  return {
    id: sanitizeText(obj.id, 60) || createSafeId('social'),
    label,
    handle: sanitizeText(obj.handle, 80),
    url,
    icon,
    description: sanitizeText(obj.description, 100) || undefined,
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

  return {
    schemaVersion: 1,
    updatedAt:
      typeof obj.updatedAt === 'string' && !Number.isNaN(Date.parse(obj.updatedAt))
        ? obj.updatedAt
        : new Date().toISOString(),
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
