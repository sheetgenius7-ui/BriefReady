
import type { BriefAnalysis } from "../types/brief.ts";

export interface BriefVersion {
  id: string;
  versionNumber: number;
  briefText: string;
  createdAt: string;
}

export interface AnalysisHistoryItem {
  id: string;
  originalRequest: string;
  analysis: BriefAnalysis;
  versions: BriefVersion[];
  createdAt: string;
  updatedAt: string;
}

const STORAGE_KEY = "briefready_analysis_history";

export function getAnalysisHistory(): AnalysisHistoryItem[] {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);

    if (!saved) return [];

    const parsed = JSON.parse(saved);

    return Array.isArray(parsed) ? parsed : [];
  } catch (error) {
    console.error("Unable to read analysis history:", error);
    return [];
  }
}

export function saveAnalysisHistory(
  history: AnalysisHistoryItem[]
): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
  } catch (error) {
    console.error("Unable to save analysis history:", error);
  }
}

export function createHistoryItem(
  originalRequest: string,
  analysis: BriefAnalysis,
  briefText: string
): AnalysisHistoryItem {
  const now = new Date().toISOString();

  return {
    id: crypto.randomUUID(),
    originalRequest,
    analysis,
    versions: [
      {
        id: crypto.randomUUID(),
        versionNumber: 1,
        briefText,
        createdAt: now,
      },
    ],
    createdAt: now,
    updatedAt: now,
  };
}

export function addBriefVersion(
  item: AnalysisHistoryItem,
  briefText: string
): AnalysisHistoryItem {
  const latestVersion = item.versions[item.versions.length - 1];

  if (latestVersion?.briefText === briefText) {
    return item;
  }

  const now = new Date().toISOString();

  return {
    ...item,
    versions: [
      ...item.versions,
      {
        id: crypto.randomUUID(),
        versionNumber: item.versions.length + 1,
        briefText,
        createdAt: now,
      },
    ],
    updatedAt: now,
  };
}
