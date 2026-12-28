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
