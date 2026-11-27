import type {
  MatchRecord,
  MatchRules,
  MatchState,
} from '@/features/scoring/engine';

export type MatchEventType =
  | 'match_started'
  | 'delivery_added'
  | 'delivery_undone'
  | 'delivery_edited'
  | 'delivery_removed'
  | 'overs_adjusted'
  | 'rules_updated'
  | 'match_ended'
  | 'match_deleted';

export interface MatchEvent<T = unknown> {
  id: string;
  matchId: string;
  type: MatchEventType;
  timestamp: number;
  payload: T;
  version: number;
}

export interface MatchFilter {
  status?: 'all' | 'completed' | 'ended-early';
  dateRange?: 'all' | 'today' | 'week' | 'month';
  searchQuery?: string;
}

export interface MatchRepository {
  // Active match
  getActiveMatch(): Promise<MatchState | null>;
  saveActiveMatch(state: MatchState): Promise<void>;
  clearActiveMatch(): Promise<void>;

  // History / recorded matches
  getHistory(filters?: MatchFilter): Promise<MatchRecord[]>;
  getMatchById(id: string): Promise<MatchRecord | null>;
  saveMatchRecord(record: MatchRecord): Promise<void>;
  updateMatchRecord(record: MatchRecord): Promise<void>;
  deleteMatchRecord(id: string): Promise<boolean>;
  clearHistory(): Promise<void>;

  // Rules management
  getRules(): Promise<MatchRules>;
  saveRules(rules: MatchRules): Promise<void>;
  resetRules(): Promise<MatchRules>;

  // Event stream simulation (for real-time readiness)
  emitEvent(event: Omit<MatchEvent, 'id' | 'timestamp' | 'version'>): Promise<void>;
  getRecentEvents(matchId?: string): Promise<MatchEvent[]>;
}
