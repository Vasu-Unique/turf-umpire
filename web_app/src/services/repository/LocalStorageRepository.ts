import {
  DEFAULT_RULES,
  type MatchRecord,
  type MatchRules,
  type MatchState,
} from '@/features/scoring/engine';
import {
  migrateActiveMatch,
  migrateMatchRecord,
  migrateMatchRules,
} from './migrations';
import type {
  MatchEvent,
  MatchFilter,
  MatchRepository,
} from './types';

const ACTIVE_MATCH_KEY = 'turf-cricket:active-match';
const HISTORY_KEY = 'turf-cricket:match-history';
const RULES_KEY = 'turf-cricket:rules';
const EVENTS_KEY = 'turf-cricket:event-stream';

function seedRecords(): MatchRecord[] {
  const now = Date.now();
  const day = 24 * 60 * 60 * 1000;

  // Realistic sample data as requested:
  // Team A 65/4 in 8 overs, Team B 42/2 in 5.2 overs, target 66, 24 required from 16 balls
  const match1Date = now - 1 * day;
  const match1Rules = { ...DEFAULT_RULES, wicketsEnabled: true, maxWickets: 10 };

  const inn1Deliveries = [
    { id: 'm1-i1-1', type: 'runs' as const, runs: 1, extras: 0, runsOffBat: 1, isLegal: true, timestamp: match1Date + 10000 },
    { id: 'm1-i1-2', type: 'runs' as const, runs: 4, extras: 0, runsOffBat: 4, isLegal: true, timestamp: match1Date + 20000 },
    { id: 'm1-i1-3', type: 'wicket' as const, runs: 0, extras: 0, runsOffBat: 0, isLegal: true, isWicket: true, timestamp: match1Date + 30000 },
    { id: 'm1-i1-4', type: 'runs' as const, runs: 2, extras: 0, runsOffBat: 2, isLegal: true, timestamp: match1Date + 40000 },
    { id: 'm1-i1-5', type: 'runs' as const, runs: 6, extras: 0, runsOffBat: 6, isLegal: true, timestamp: match1Date + 50000 },
    { id: 'm1-i1-6', type: 'runs' as const, runs: 1, extras: 0, runsOffBat: 1, isLegal: true, timestamp: match1Date + 60000 },
    { id: 'm1-i1-7', type: 'wide' as const, runs: 1, extras: 1, runsOffBat: 0, isLegal: false, timestamp: match1Date + 70000 },
    { id: 'm1-i1-8', type: 'wicket' as const, runs: 0, extras: 0, runsOffBat: 0, isLegal: true, isWicket: true, timestamp: match1Date + 80000 },
    { id: 'm1-i1-9', type: 'runs' as const, runs: 4, extras: 0, runsOffBat: 4, isLegal: true, timestamp: match1Date + 90000 },
    { id: 'm1-i1-10', type: 'wicket' as const, runs: 0, extras: 0, runsOffBat: 0, isLegal: true, isWicket: true, timestamp: match1Date + 100000 },
    { id: 'm1-i1-11', type: 'runs' as const, runs: 1, extras: 0, runsOffBat: 1, isLegal: true, timestamp: match1Date + 110000 },
    { id: 'm1-i1-12', type: 'wicket' as const, runs: 0, extras: 0, runsOffBat: 0, isLegal: true, isWicket: true, timestamp: match1Date + 120000 },
    { id: 'm1-i1-13', type: 'runs' as const, runs: 45, extras: 0, runsOffBat: 45, isLegal: true, timestamp: match1Date + 130000 },
  ];

  const inn2Deliveries = [
    { id: 'm1-i2-1', type: 'runs' as const, runs: 4, extras: 0, runsOffBat: 4, isLegal: true, timestamp: match1Date + 150000 },
    { id: 'm1-i2-2', type: 'wicket' as const, runs: 0, extras: 0, runsOffBat: 0, isLegal: true, isWicket: true, timestamp: match1Date + 160000 },
    { id: 'm1-i2-3', type: 'runs' as const, runs: 6, extras: 0, runsOffBat: 6, isLegal: true, timestamp: match1Date + 170000 },
    { id: 'm1-i2-4', type: 'wide' as const, runs: 1, extras: 1, runsOffBat: 0, isLegal: false, timestamp: match1Date + 180000 },
    { id: 'm1-i2-5', type: 'wicket' as const, runs: 0, extras: 0, runsOffBat: 0, isLegal: true, isWicket: true, timestamp: match1Date + 190000 },
    { id: 'm1-i2-6', type: 'runs' as const, runs: 31, extras: 0, runsOffBat: 31, isLegal: true, timestamp: match1Date + 200000 },
  ];

  const match1: MatchRecord = {
    id: 'match-seed-1',
    totalOvers: 8,
    startedAt: match1Date,
    finishedAt: match1Date + 50 * 60 * 1000,
    status: 'completed',
    matchName: 'Turf Super League - Final',
    rules: match1Rules,
    match: {
      teamA: 'Team A',
      teamB: 'Team B',
      totalOvers: 8,
      tossWinner: 'Team A',
      tossDecision: 'bat',
      status: 'completed',
      currentInnings: 2,
      innings: [
        {
          inningsNo: 1,
          battingTeam: 'Team A',
          bowlingTeam: 'Team B',
          deliveries: inn1Deliveries,
          runs: 65,
          legalBalls: 48,
          wickets: 4,
          extras: 1,
          status: 'completed',
        },
        {
          inningsNo: 2,
          battingTeam: 'Team B',
          bowlingTeam: 'Team A',
          deliveries: inn2Deliveries,
          runs: 66,
          legalBalls: 38,
          wickets: 2,
          extras: 1,
          status: 'completed',
        },
      ],
      result: {
        winner: 'Team B',
        margin: '8 wickets',
        summary: 'Team B won by 8 wickets',
        isTie: false,
      },
    },
    deliveries: inn2Deliveries,
    auditLog: [
      {
        id: 'aud-1',
        timestamp: match1Date + 10000,
        action: 'ADD',
        inningsNo: 1,
        ballRef: 'Ball 1 (0.1)',
        totalsBefore: { runs: 0, legalBalls: 0, wickets: 0 },
        totalsAfter: { runs: 1, legalBalls: 1, wickets: 0 },
        scorer: 'Scorer',
      },
      {
        id: 'aud-2',
        timestamp: match1Date + 20000,
        action: 'ADD',
        inningsNo: 1,
        ballRef: 'Ball 2 (0.2)',
        totalsBefore: { runs: 1, legalBalls: 1, wickets: 0 },
        totalsAfter: { runs: 5, legalBalls: 2, wickets: 0 },
        scorer: 'Scorer',
      },
    ],
    summary: {
      runs: 66,
      extras: 1,
      wickets: 2,
      legalBalls: 38,
      oversDisplay: '6.2',
      deliveryCount: inn1Deliveries.length + inn2Deliveries.length,
      teamA: 'Team A',
      teamB: 'Team B',
      innings1Runs: 65,
      innings1Wickets: 4,
      innings1Overs: '8.0',
      innings2Runs: 66,
      innings2Wickets: 2,
      innings2Overs: '6.2',
      resultSummary: 'Team B won by 8 wickets',
      correctionsCount: 0,
    },
  };

  const match2Date = now - 3 * day;
  const match2: MatchRecord = {
    id: 'match-seed-2',
    totalOvers: 6,
    startedAt: match2Date,
    finishedAt: match2Date + 40 * 60 * 1000,
    status: 'completed',
    matchName: 'Evening Turf Friendly',
    rules: { ...DEFAULT_RULES },
    match: {
      teamA: 'Thunderbolts',
      teamB: 'Strikers',
      totalOvers: 6,
      tossWinner: 'Thunderbolts',
      tossDecision: 'bat',
      status: 'completed',
      currentInnings: 2,
      innings: [
        {
          inningsNo: 1,
          battingTeam: 'Thunderbolts',
          bowlingTeam: 'Strikers',
          deliveries: [],
          runs: 54,
          legalBalls: 36,
          wickets: 0,
          extras: 2,
          status: 'completed',
        },
        {
          inningsNo: 2,
          battingTeam: 'Strikers',
          bowlingTeam: 'Thunderbolts',
          deliveries: [],
          runs: 46,
          legalBalls: 36,
          wickets: 0,
          extras: 1,
          status: 'completed',
        },
      ],
      result: {
        winner: 'Thunderbolts',
        margin: '8 runs',
        summary: 'Thunderbolts won by 8 runs',
        isTie: false,
      },
    },
    deliveries: [],
    auditLog: [],
    summary: {
      runs: 46,
      extras: 1,
      wickets: 0,
      legalBalls: 36,
      oversDisplay: '6.0',
      deliveryCount: 72,
      teamA: 'Thunderbolts',
      teamB: 'Strikers',
      innings1Runs: 54,
      innings1Wickets: 0,
      innings1Overs: '6.0',
      innings2Runs: 46,
      innings2Wickets: 0,
      innings2Overs: '6.0',
      resultSummary: 'Thunderbolts won by 8 runs',
      correctionsCount: 0,
    },
  };

  return [match1, match2];
}

export class LocalStorageRepository implements MatchRepository {
  private getStorageItem<T>(key: string): T | null {
    if (typeof window === 'undefined') return null;
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? (JSON.parse(raw) as T) : null;
    } catch {
      return null;
    }
  }

  private setStorageItem(key: string, value: unknown): void {
    if (typeof window === 'undefined') return;
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      console.warn(`[LocalStorageRepository] failed to persist ${key}`, e);
    }
  }

  // Active match
  async getActiveMatch(): Promise<MatchState | null> {
    const raw = this.getStorageItem<unknown>(ACTIVE_MATCH_KEY);
    return migrateActiveMatch(raw);
  }

  async saveActiveMatch(state: MatchState): Promise<void> {
    this.setStorageItem(ACTIVE_MATCH_KEY, state);
  }

  async clearActiveMatch(): Promise<void> {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(ACTIVE_MATCH_KEY);
    }
  }

  // History / recorded matches
  async getHistory(filters?: MatchFilter): Promise<MatchRecord[]> {
    const raw = this.getStorageItem<unknown[]>(HISTORY_KEY);
    let records: MatchRecord[];

    if (!raw) {
      records = seedRecords();
      this.setStorageItem(HISTORY_KEY, records);
    } else {
      records = (raw as unknown[])
        .map(migrateMatchRecord)
        .filter((r): r is MatchRecord => r !== null);
    }

    if (!filters) return records;

    return records.filter((r) => {
      if (filters.status && filters.status !== 'all' && r.status !== filters.status) {
        return false;
      }
      if (filters.dateRange && filters.dateRange !== 'all') {
        const now = Date.now();
        const diffDays = (now - r.startedAt) / (1000 * 60 * 60 * 24);
        if (filters.dateRange === 'today' && diffDays > 1) return false;
        if (filters.dateRange === 'week' && diffDays > 7) return false;
        if (filters.dateRange === 'month' && diffDays > 30) return false;
      }
      if (filters.searchQuery && filters.searchQuery.trim()) {
        const q = filters.searchQuery.toLowerCase().trim();
        const name = (r.matchName || '').toLowerCase();
        const score = `${r.summary.runs} runs`;
        if (!name.includes(q) && !score.includes(q) && !r.id.toLowerCase().includes(q)) {
          return false;
        }
      }
      return true;
    });
  }

  async getMatchById(id: string): Promise<MatchRecord | null> {
    const history = await this.getHistory();
    const match = history.find((m) => m.id === id);
    return match || null;
  }

  async saveMatchRecord(record: MatchRecord): Promise<void> {
    const history = await this.getHistory();
    // Prepend new record, avoid duplicates
    const filtered = history.filter((r) => r.id !== record.id);
    this.setStorageItem(HISTORY_KEY, [record, ...filtered]);
    await this.emitEvent({
      matchId: record.id,
      type: 'match_ended',
      payload: { matchId: record.id, summary: record.summary },
    });
  }

  async updateMatchRecord(record: MatchRecord): Promise<void> {
    const history = await this.getHistory();
    const next = history.map((r) => (r.id === record.id ? record : r));
    this.setStorageItem(HISTORY_KEY, next);
  }

  async deleteMatchRecord(id: string): Promise<boolean> {
    const history = await this.getHistory();
    const initialLen = history.length;
    const next = history.filter((r) => r.id !== id);
    if (next.length !== initialLen) {
      this.setStorageItem(HISTORY_KEY, next);
      await this.emitEvent({
        matchId: id,
        type: 'match_deleted',
        payload: { matchId: id },
      });
      return true;
    }
    return false;
  }

  async clearHistory(): Promise<void> {
    if (typeof window !== 'undefined') {
      window.localStorage.removeItem(HISTORY_KEY);
    }
  }

  // Rules management
  async getRules(): Promise<MatchRules> {
    const raw = this.getStorageItem<unknown>(RULES_KEY);
    return migrateMatchRules(raw);
  }

  async saveRules(rules: MatchRules): Promise<void> {
    this.setStorageItem(RULES_KEY, rules);
    await this.emitEvent({
      matchId: 'global',
      type: 'rules_updated',
      payload: rules,
    });
  }

  async resetRules(): Promise<MatchRules> {
    const defaults = { ...DEFAULT_RULES };
    await this.saveRules(defaults);
    return defaults;
  }

  // Event stream simulation
  async emitEvent(event: Omit<MatchEvent, 'id' | 'timestamp' | 'version'>): Promise<void> {
    const events = (this.getStorageItem<MatchEvent[]>(EVENTS_KEY) || []).slice(-50);
    const newEvent: MatchEvent = {
      ...event,
      id: `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      timestamp: Date.now(),
      version: events.length + 1,
    };
    events.push(newEvent);
    this.setStorageItem(EVENTS_KEY, events);
  }

  async getRecentEvents(matchId?: string): Promise<MatchEvent[]> {
    const events = this.getStorageItem<MatchEvent[]>(EVENTS_KEY) || [];
    if (!matchId) return events;
    return events.filter((e) => e.matchId === matchId || e.matchId === 'global');
  }
}
