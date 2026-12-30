export type SkillCategory = 'Languages' | 'AI & Data' | 'Core CS & Tools';

export type SkillStage =
  | 'Practicing Daily'
  | 'Foundations'
  | 'Exploring'
  | 'Proficient';

export type ProjectCategory = 'AI / ML' | 'Web Apps' | 'Python' | 'DSA';

export type ProjectStatus = 'Live' | 'In Progress' | 'Archived';

export type SocialPlatformIcon =
  | 'github'
  | 'linkedin'
  | 'kaggle'
  | 'x'
  | 'youtube'
  | 'instagram'
  | 'discord'
  | 'website'
  | 'email';

export interface ProfileData {
  brandName: string;
  versionBadge: string;
  statusPill: string;
  heroIntro: string;
  heroTagline: string;
  aboutBio: string;
  aboutImages: {
    id: string;
    src: string;
    alt: string;
    caption: string;
  }[];
  resumeEnabled: boolean;
  resumeUrl: string;
}

export interface SkillItem {
  id: string;
  name: string;
  category: SkillCategory;
  stage: SkillStage;
  note?: string;
}

export interface ProjectItem {
  id: string;
  title: string;
  category: ProjectCategory;
  status: ProjectStatus;
  summary: string;
  description: string;
  techStack: string[];
  coverImage: string;
  demoUrl: string;
  githubUrl: string;
  featured: boolean;
  year: string;
}

export interface LearningLogEntry {
  id: string;
  dateLabel: string;
  title: string;
  details: string;
  tag?: string;
}

export interface JourneyMilestone {
  id: string;
  period: string;
  title: string;
  organization: string;
  description: string;
  type: 'Education' | 'Certification' | 'Hackathon' | 'Internship' | 'Milestone';
}

export interface SocialLinkItem {
  id: string;
  label: string;
  handle: string;
  url: string;
  icon: SocialPlatformIcon;
  description?: string;
}

export interface PortfolioData {
  schemaVersion: number;
  updatedAt: string;
  profile: ProfileData;
  skills: SkillItem[];
  projects: ProjectItem[];
  learningLog: LearningLogEntry[];
  milestones: JourneyMilestone[];
  socialLinks: SocialLinkItem[];
}

export interface LearningTrack {
  id: 'python' | 'c' | 'ml' | 'dsa';
  name: string;
  shortLabel: string;
  stage: SkillStage;
  progressPercent: number;
  focusLine: string;
  cadence: string;
  topics: {
    label: string;
    done: boolean;
  }[];
}

export interface VisualExperiment {
  id: string;
  code: string;
  title: string;
  subtitle: string;
  description: string;
  src: string;
  alt: string;
  tags: string[];
  accent: 'cyan' | 'gold';
}

export type TerminalCommandName =
  | 'help'
  | 'about'
  | 'skills'
  | 'projects'
  | 'roadmap'
  | 'socials'
  | 'clear';

export interface NeuroSyncCardResponse {
  id: string;
  query: string;
  intent: string;
  title: string;
  body: string;
  bullets?: { label: string; value: string }[];
  chips?: string[];
  action?: { label: string; href: string; external?: boolean };
  copyValue?: { label: string; value: string };
}

export interface ChatHistoryTurn {
  role: 'user' | 'model';
  text: string;
}

export interface NeuroSyncMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  source?: 'gemini' | 'byok' | 'local' | 'fallback';
  note?: string;
}
