import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from 'firebase/firestore';
import seedData from '../data/portfolioData.json';
import {
  OperationType,
  auth,
  db,
  handleFirestoreError,
} from '../lib/firebase';
import type { PortfolioData, ProjectItem } from '../types/portfolio';
import { sanitizePortfolioData, sanitizeProject } from '../utils/security';

const DEFAULT_DATA = seedData as PortfolioData;
const PORTFOLIO_DOC_REF = () => doc(db, 'portfolio', 'live');
const PROJECTS_COL_REF = () => collection(db, 'projects');

export function getDefaultPortfolioData(): PortfolioData {
  return structuredClone(DEFAULT_DATA);
}

/**
 * Loads the live public portfolio showcase from Firestore, falling back cleanly
 * to the bundled seed JSON if the database has not been seeded yet or is offline.
 */
export async function fetchLivePortfolioData(): Promise<PortfolioData> {
  const defaults = getDefaultPortfolioData();
  try {
    const [metaSnap, projSnap] = await Promise.all([
      getDoc(PORTFOLIO_DOC_REF()),
      getDocs(query(PROJECTS_COL_REF(), orderBy('sortOrder', 'asc'))),
    ]);

    const mergedRaw: Record<string, unknown> = metaSnap.exists()
      ? (metaSnap.data() as Record<string, unknown>)
      : { ...defaults };

    const projects: ProjectItem[] = projSnap.empty
      ? defaults.projects
      : projSnap.docs
          .map((d) => sanitizeProject({ ...d.data(), id: d.id }))
          .filter((p): p is ProjectItem => Boolean(p));

    return sanitizePortfolioData(
      {
        ...mergedRaw,
        projects,
      },
      defaults,
    );
  } catch {
    return defaults;
  }
}

/**
 * Persists owner edits to Firestore (requires verified owner sign-in via Google Auth).
 */
export async function savePortfolioToCloud(
  previous: PortfolioData,
  next: PortfolioData,
): Promise<PortfolioData> {
  const user = auth.currentUser;
  if (!user) {
    throw new Error('Sign in with Google as the owner before saving changes.');
  }

  const sanitized = sanitizePortfolioData(
    { ...next, updatedAt: new Date().toISOString() },
    getDefaultPortfolioData(),
  );

  // 1. Save singleton portfolio metadata document (/portfolio/live)
  const liveRef = PORTFOLIO_DOC_REF();
  let isInitialSeed = false;
  try {
    const existing = await getDoc(liveRef);
    isInitialSeed = !existing.exists();
    const payload = {
      schemaVersion: 1,
      updatedAt: serverTimestamp(),
      profile: sanitized.profile,
      skills: sanitized.skills,
      learningLog: sanitized.learningLog,
      milestones: sanitized.milestones,
      socialLinks: sanitized.socialLinks,
    };

    if (existing.exists()) {
      await updateDoc(liveRef, payload);
    } else {
      await setDoc(liveRef, {
        ...payload,
        ownerId: user.uid,
      });
    }
  } catch (err) {
    handleFirestoreError(err, OperationType.WRITE, 'portfolio/live');
  }

  // 2. Diff and sync /projects/{projectId}
  const prevById = new Map(previous.projects.map((p) => [p.id, p]));
  const nextById = new Map(sanitized.projects.map((p) => [p.id, p]));

  // Delete removed projects
  for (const prevProject of previous.projects) {
    if (!nextById.has(prevProject.id)) {
      const ref = doc(db, 'projects', prevProject.id);
      try {
        await deleteDoc(ref);
      } catch (err) {
        handleFirestoreError(err, OperationType.DELETE, `projects/${prevProject.id}`);
      }
    }
  }

  // Upsert added, modified, or initially seeded projects
  for (let i = 0; i < sanitized.projects.length; i += 1) {
    const project = sanitized.projects[i];
    const prevProject = prevById.get(project.id);
    const changed =
      isInitialSeed ||
      !prevProject ||
      JSON.stringify(prevProject) !== JSON.stringify(project) ||
      previous.projects.findIndex((p) => p.id === project.id) !== i;

    if (!changed) continue;

    const ref = doc(db, 'projects', project.id);
    try {
      const existingSnap = await getDoc(ref);
      const baseFields = {
        title: project.title,
        category: project.category,
        status: project.status,
        summary: project.summary,
        description: project.description,
        techStack: project.techStack,
        coverImage: project.coverImage,
        demoUrl: project.demoUrl,
        githubUrl: project.githubUrl,
        featured: project.featured,
        year: project.year,
        sortOrder: i,
        updatedAt: serverTimestamp(),
      };

      if (existingSnap.exists()) {
        await updateDoc(ref, baseFields);
      } else {
        await setDoc(ref, {
          ...baseFields,
          ownerId: user.uid,
          createdAt: serverTimestamp(),
        });
      }
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `projects/${project.id}`);
    }
  }

  return sanitized;
}

export async function resetCloudPortfolioToDefault(
  current: PortfolioData,
): Promise<PortfolioData> {
  return savePortfolioToCloud(current, getDefaultPortfolioData());
}

export function exportPortfolioJson(data: PortfolioData): void {
  const payload = sanitizePortfolioData(data, getDefaultPortfolioData());
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: 'application/json;charset=utf-8',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'portfolioData.json';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export async function parsePortfolioJsonFile(file: File): Promise<PortfolioData> {
  if (file.size > 4 * 1024 * 1024) {
    throw new Error('JSON file must be under 4 MB.');
  }
  const text = await file.text();
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error('Invalid JSON syntax. Please check the exported file.');
  }
  if (!parsed || typeof parsed !== 'object' || !('profile' in parsed)) {
    throw new Error('JSON file does not match the MARSHAL SAM portfolio schema.');
  }
  return sanitizePortfolioData(parsed, getDefaultPortfolioData());
}
