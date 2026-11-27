import { describe, expect, it, beforeEach } from 'vitest';
import {
  migrateActiveMatch,
  migrateMatchRecord,
  migrateMatchRules,
} from './migrations';
import { LocalStorageRepository } from './LocalStorageRepository';
import { MockApiRepository } from './MockApiRepository';
import { DEFAULT_RULES } from '@/features/scoring/engine';

describe('migrations', () => {
  it('migrates legacy match rules with missing keys', () => {
    const legacy = { wideRunValue: 2 };
    const migrated = migrateMatchRules(legacy);
    expect(migrated.wideRunValue).toBe(2);
    expect(migrated.wideRebowled).toBe(true);
    expect(migrated.noBallRunValue).toBe(1);
    expect(migrated.wicketsEnabled).toBe(false);
  });

  it('migrates Phase 1/2 active match with missing rules', () => {
    const legacyMatch = {
      config: {
        totalOvers: 5,
        startedAt: 100000,
      },
      deliveries: [
        { id: 'b1', type: 'runs', runs: 4, extras: 0, isLegal: true, timestamp: 100010 },
      ],
    };
    const migrated = migrateActiveMatch(legacyMatch);
    expect(migrated).not.toBeNull();
    expect(migrated?.config.rules).toEqual(DEFAULT_RULES);
    expect(migrated?.deliveries[0].runsOffBat).toBe(4);
  });

  it('migrates Phase 1/2 match record without deliveries array', () => {
    const legacyRecord = {
      id: 'rec-1',
      totalOvers: 2,
      startedAt: 100000,
      finishedAt: 105000,
      status: 'completed',
      summary: {
        runs: 12,
        extras: 2,
        legalBalls: 12,
        oversDisplay: '2.0',
        deliveryCount: 14,
      },
    };
    const migrated = migrateMatchRecord(legacyRecord);
    expect(migrated).not.toBeNull();
    expect(migrated?.deliveries.length).toBeGreaterThan(0);
    expect(migrated?.rules).toEqual(DEFAULT_RULES);
  });

  it('migrates legacy records containing BYE, LEG_BYE, and OVERTHROW deliveries safely', () => {
    const legacyRecordWithOldTypes = {
      id: 'rec-legacy-extras',
      totalOvers: 1,
      startedAt: Date.now(),
      finishedAt: Date.now() + 60000,
      status: 'completed',
      deliveries: [
        { id: 'b1', type: 'BYE', runs: 2, extras: 2, isLegal: true, timestamp: Date.now() },
        { id: 'b2', type: 'LEG_BYE', runs: 1, extras: 1, isLegal: true, timestamp: Date.now() },
        { id: 'b3', type: 'OVERTHROW', runs: 4, extras: 4, isLegal: true, timestamp: Date.now() },
      ],
      summary: {
        runs: 7,
        extras: 7,
        legalBalls: 3,
        oversDisplay: '0.3',
        deliveryCount: 3,
      },
    };
    const migrated = migrateMatchRecord(legacyRecordWithOldTypes);
    expect(migrated).not.toBeNull();
    expect(migrated?.deliveries).toHaveLength(3);
    expect(migrated?.deliveries[0].type).toBe('BYE');
    expect(migrated?.deliveries[1].type).toBe('LEG_BYE');
    expect(migrated?.deliveries[2].type).toBe('OVERTHROW');
    expect(migrated?.deliveries[0].runs).toBe(2);
    expect(migrated?.deliveries[0].isLegal).toBe(true);
  });
});

describe('repository layer', () => {
  const memoryStore: Record<string, string> = {};

  beforeEach(() => {
    for (const key of Object.keys(memoryStore)) {
      delete memoryStore[key];
    }
    // Polyfill window.localStorage for node environment
    (globalThis as unknown as { window: unknown }).window = {
      localStorage: {
        getItem: (key: string) => memoryStore[key] ?? null,
        setItem: (key: string, value: string) => {
          memoryStore[key] = value;
        },
        removeItem: (key: string) => {
          delete memoryStore[key];
        },
        clear: () => {
          for (const key of Object.keys(memoryStore)) delete memoryStore[key];
        },
      },
    };
  });

  it('LocalStorageRepository persists and retrieves rules', async () => {
    const repo = new LocalStorageRepository();
    const rules = await repo.getRules();
    expect(rules).toEqual(DEFAULT_RULES);

    await repo.saveRules({ ...DEFAULT_RULES, wideRunValue: 3 });
    const updated = await repo.getRules();
    expect(updated.wideRunValue).toBe(3);

    await repo.resetRules();
    const reset = await repo.getRules();
    expect(reset.wideRunValue).toBe(1);
  });

  it('LocalStorageRepository emits and queries events', async () => {
    const repo = new LocalStorageRepository();
    await repo.emitEvent({
      matchId: 'm1',
      type: 'delivery_added',
      payload: { runs: 4 },
    });

    const events = await repo.getRecentEvents('m1');
    expect(events).toHaveLength(1);
    expect(events[0].type).toBe('delivery_added');
    expect(events[0].matchId).toBe('m1');
  });

  it('LocalStorageRepository filters by match status and date range combinations', async () => {
    const repo = new LocalStorageRepository();
    window.localStorage.setItem('turf-cricket:match-history', JSON.stringify([]));
    const now = Date.now();
    const dayMs = 24 * 60 * 60 * 1000;

    const match1: any = {
      id: 'm-today-completed',
      startedAt: now - 10000,
      finishedAt: now,
      status: 'completed',
      totalOvers: 5,
      rules: DEFAULT_RULES,
      summary: { runs: 50, wickets: 2, oversDisplay: '5.0', legalBalls: 30, extras: 2, deliveryCount: 32 },
    };
    const match2: any = {
      id: 'm-today-ended-early',
      startedAt: now - 20000,
      finishedAt: now - 5000,
      status: 'ended-early',
      totalOvers: 5,
      rules: DEFAULT_RULES,
      summary: { runs: 20, wickets: 1, oversDisplay: '2.0', legalBalls: 12, extras: 0, deliveryCount: 12 },
    };
    const match3: any = {
      id: 'm-week-completed',
      startedAt: now - 3 * dayMs,
      finishedAt: now - 3 * dayMs + 3600000,
      status: 'completed',
      totalOvers: 5,
      rules: DEFAULT_RULES,
      summary: { runs: 45, wickets: 0, oversDisplay: '5.0', legalBalls: 30, extras: 1, deliveryCount: 31 },
    };
    const match4: any = {
      id: 'm-old-completed',
      startedAt: now - 15 * dayMs,
      finishedAt: now - 15 * dayMs + 3600000,
      status: 'completed',
      totalOvers: 5,
      rules: DEFAULT_RULES,
      summary: { runs: 60, wickets: 5, oversDisplay: '5.0', legalBalls: 30, extras: 3, deliveryCount: 33 },
    };

    await repo.saveMatchRecord(match1);
    await repo.saveMatchRecord(match2);
    await repo.saveMatchRecord(match3);
    await repo.saveMatchRecord(match4);

    // 1. All matches
    const all = await repo.getHistory({ status: 'all', dateRange: 'all' });
    expect(all).toHaveLength(4);

    // 2. Status: completed only
    const completed = await repo.getHistory({ status: 'completed', dateRange: 'all' });
    expect(completed.map((m) => m.id)).toEqual(
      expect.arrayContaining(['m-today-completed', 'm-week-completed', 'm-old-completed']),
    );
    expect(completed).toHaveLength(3);

    // 3. Status: ended-early only
    const endedEarly = await repo.getHistory({ status: 'ended-early', dateRange: 'all' });
    expect(endedEarly).toHaveLength(1);
    expect(endedEarly[0].id).toBe('m-today-ended-early');

    // 4. Date: today only
    const today = await repo.getHistory({ status: 'all', dateRange: 'today' });
    expect(today).toHaveLength(2);
    expect(today.map((m) => m.id)).toEqual(
      expect.arrayContaining(['m-today-completed', 'm-today-ended-early']),
    );

    // 5. Date: week only
    const week = await repo.getHistory({ status: 'all', dateRange: 'week' });
    expect(week).toHaveLength(3);
    expect(week.map((m) => m.id)).not.toContain('m-old-completed');

    // 6. Combination: completed AND today
    const completedToday = await repo.getHistory({ status: 'completed', dateRange: 'today' });
    expect(completedToday).toHaveLength(1);
    expect(completedToday[0].id).toBe('m-today-completed');

    // 7. Combination: ended-early AND week
    const endedEarlyWeek = await repo.getHistory({ status: 'ended-early', dateRange: 'week' });
    expect(endedEarlyWeek).toHaveLength(1);
    expect(endedEarlyWeek[0].id).toBe('m-today-ended-early');
  });

  it('MockApiRepository simulates async network operations', async () => {
    const repo = new MockApiRepository(10);
    const rules = await repo.getRules();
    expect(rules.wideRunValue).toBe(1);
  });
});
