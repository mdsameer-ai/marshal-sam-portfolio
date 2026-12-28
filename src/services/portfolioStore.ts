import seedData from '../data/portfolioData.json';
import type { PortfolioData } from '../types/portfolio';
import { sanitizePortfolioData } from '../utils/security';

const STORAGE_KEY = 'marshal_sam_portfolio_v1';

const DEFAULT_DATA = seedData as PortfolioData;

export function getDefaultPortfolioData(): PortfolioData {
  return structuredClone(DEFAULT_DATA);
}

/**
 * Storage abstraction layer. Swap localStorage reads/writes here when connecting
 * Firebase Firestore or Supabase in future iterations.
 */
export function loadPortfolioData(): PortfolioData {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return getDefaultPortfolioData();
    const parsed: unknown = JSON.parse(raw);
    return sanitizePortfolioData(parsed, getDefaultPortfolioData());
  } catch {
    return getDefaultPortfolioData();
  }
}

export function savePortfolioData(data: PortfolioData): PortfolioData {
  const sanitized = sanitizePortfolioData(
    { ...data, updatedAt: new Date().toISOString() },
    getDefaultPortfolioData(),
  );
  localStorage.setItem(STORAGE_KEY, JSON.stringify(sanitized));
  return sanitized;
}

export function resetPortfolioData(): PortfolioData {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access failures.
  }
  return getDefaultPortfolioData();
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

export async function importPortfolioJson(file: File): Promise<PortfolioData> {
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
  return savePortfolioData(
    sanitizePortfolioData(parsed, getDefaultPortfolioData()),
  );
}
