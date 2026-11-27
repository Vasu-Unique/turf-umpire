import type { MatchState } from '@/features/scoring/engine';
import { migrateActiveMatch } from '@/services/repository/migrations';

/**
 * Storage service for the active match. Kept behind a tiny interface so a
 * remote API can replace the implementation later without touching callers.
 */
export interface MatchStorage {
  getActiveMatch(): MatchState | null;
  setActiveMatch(state: MatchState): void;
  clearActiveMatch(): void;
}

const KEY = 'turf-cricket:active-match';

export const localStorageMatchStorage: MatchStorage = {
  getActiveMatch() {
    try {
      const raw = window.localStorage.getItem(KEY);
      if (!raw) return null;
      const parsed: unknown = JSON.parse(raw);
      return migrateActiveMatch(parsed);
    } catch {
      return null;
    }
  },
  setActiveMatch(state: MatchState) {
    try {
      window.localStorage.setItem(KEY, JSON.stringify(state));
    } catch {
      // Storage full or unavailable; scoring continues in memory.
    }
  },
  clearActiveMatch() {
    try {
      window.localStorage.removeItem(KEY);
    } catch {
      // Nothing to do.
    }
  },
};
