import type { MatchRecord } from '@/features/scoring/engine';
import { migrateMatchRecord } from '@/services/repository/migrations';

/**
 * Storage service for finished match records. Kept behind an interface so a
 * remote API can replace the implementation later without touching callers.
 */
export interface HistoryStorage {
  getHistory(): MatchRecord[];
  saveRecord(record: MatchRecord): void;
  clearHistory(): void;
  hasHistory(): boolean;
}

const KEY = 'turf-cricket:match-history';

export const localStorageHistoryStorage: HistoryStorage = {
  getHistory() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed)
        ? (parsed.map(migrateMatchRecord).filter((r): r is MatchRecord => r !== null))
        : [];
    } catch {
      return [];
    }
  },
  saveRecord(record: MatchRecord) {
    try {
      const current = this.getHistory();
      const next = [record, ...current.filter((r) => r.id !== record.id)];
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage full or unavailable; the match still finishes in memory.
    }
  },
  clearHistory() {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // Nothing to do.
    }
  },
  hasHistory() {
    try {
      return window.localStorage.getItem(KEY) !== null;
    } catch {
      return false;
    }
  },
};
