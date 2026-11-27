import {
  DEFAULT_RULES,
  summarize,
  type Delivery,
  type MatchRecord,
  type MatchRules,
  type MatchState,
} from '@/features/scoring/engine';

/**
 * Migration schema versions:
 * 1: Phase 1/2 initial format (no rules, no deliveries array in MatchRecord, no auditTrail)
 * 2: Phase 3 format (MatchRules attached to config, deliveries array in MatchRecord, auditTrail)
 */
export const CURRENT_SCHEMA_VERSION = 2;

export function migrateMatchRules(rawRules: unknown): MatchRules {
  if (!rawRules || typeof rawRules !== 'object') {
    return { ...DEFAULT_RULES };
  }
  const r = rawRules as Record<string, unknown>;
  return {
    wideRunValue: typeof r.wideRunValue === 'number' ? r.wideRunValue : DEFAULT_RULES.wideRunValue,
    wideRebowled: typeof r.wideRebowled === 'boolean' ? r.wideRebowled : DEFAULT_RULES.wideRebowled,
    noBallRunValue: typeof r.noBallRunValue === 'number' ? r.noBallRunValue : DEFAULT_RULES.noBallRunValue,
    noBallRebowled: typeof r.noBallRebowled === 'boolean' ? r.noBallRebowled : DEFAULT_RULES.noBallRebowled,
    noBallFreeHit: typeof r.noBallFreeHit === 'boolean' ? r.noBallFreeHit : DEFAULT_RULES.noBallFreeHit,
    byesCountAsLegal: typeof r.byesCountAsLegal === 'boolean' ? r.byesCountAsLegal : DEFAULT_RULES.byesCountAsLegal,
    legByesCountAsLegal: typeof r.legByesCountAsLegal === 'boolean' ? r.legByesCountAsLegal : DEFAULT_RULES.legByesCountAsLegal,
    byesEnabled: typeof r.byesEnabled === 'boolean' ? r.byesEnabled : DEFAULT_RULES.byesEnabled,
    legByesEnabled: typeof r.legByesEnabled === 'boolean' ? r.legByesEnabled : DEFAULT_RULES.legByesEnabled,
    noBallEnabled: typeof r.noBallEnabled === 'boolean' ? r.noBallEnabled : DEFAULT_RULES.noBallEnabled,
    wideEnabled: typeof r.wideEnabled === 'boolean' ? r.wideEnabled : DEFAULT_RULES.wideEnabled,
    overthrowEnabled: typeof r.overthrowEnabled === 'boolean' ? r.overthrowEnabled : DEFAULT_RULES.overthrowEnabled,
    wicketsEnabled: typeof r.wicketsEnabled === 'boolean' ? r.wicketsEnabled : DEFAULT_RULES.wicketsEnabled,
    maxWickets: typeof r.maxWickets === 'number' ? r.maxWickets : DEFAULT_RULES.maxWickets,
  };
}

export function migrateDelivery(d: unknown): Delivery {
  const item = d as Record<string, unknown>;
  const type = (item.type as Delivery['type']) || 'runs';
  const runs = typeof item.runs === 'number' ? item.runs : 0;
  const extras = typeof item.extras === 'number' ? item.extras : (type === 'wide' ? runs : 0);
  const isLegal = typeof item.isLegal === 'boolean' ? item.isLegal : type !== 'wide';

  return {
    id: typeof item.id === 'string' ? item.id : `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    type,
    runs,
    extras,
    runsOffBat: typeof item.runsOffBat === 'number' ? item.runsOffBat : (type === 'runs' ? runs : 0),
    isLegal,
    isWicket: Boolean(item.isWicket),
    isFreeHit: Boolean(item.isFreeHit),
    isCorrected: Boolean(item.isCorrected),
    timestamp: typeof item.timestamp === 'number' ? item.timestamp : Date.now(),
    auditTrail: Array.isArray(item.auditTrail) ? (item.auditTrail as Delivery['auditTrail']) : [],
  };
}

export function migrateActiveMatch(raw: unknown): MatchState | null {
  if (!raw || typeof raw !== 'object') return null;
  const v = raw as Record<string, unknown>;
  if (!v.config || typeof v.config !== 'object') return null;

  const cfg = v.config as Record<string, unknown>;
  const totalOvers = typeof cfg.totalOvers === 'number' ? cfg.totalOvers : 5;
  const startedAt = typeof cfg.startedAt === 'number' ? cfg.startedAt : Date.now();
  const endedAt = typeof cfg.endedAt === 'number' ? cfg.endedAt : undefined;
  const rules = migrateMatchRules(cfg.rules);
  const matchName = typeof cfg.matchName === 'string' ? cfg.matchName : undefined;

  const rawDeliveries = Array.isArray(v.deliveries) ? v.deliveries : [];
  const deliveries = rawDeliveries.map(migrateDelivery);

  const rawAudit = Array.isArray(v.auditLog) ? v.auditLog : [];
  const auditLog = rawAudit as MatchState['auditLog'];

  let match: MatchState['match'];
  if (v.match && typeof v.match === 'object') {
    match = v.match as MatchState['match'];
  } else {
    const runs = deliveries.reduce((n, d) => n + d.runs, 0);
    const extras = deliveries.reduce((n, d) => n + d.extras, 0);
    const legalBalls = deliveries.reduce((n, d) => n + (d.isLegal ? 1 : 0), 0);
    const wickets = deliveries.reduce((n, d) => n + (d.isWicket ? 1 : 0), 0);

    match = {
      teamA: 'Team A',
      teamB: 'Team B',
      totalOvers,
      tossWinner: 'Team A',
      tossDecision: 'bat',
      status: 'innings1',
      currentInnings: 1,
      innings: [
        {
          inningsNo: 1,
          battingTeam: 'Team A',
          bowlingTeam: 'Team B',
          deliveries,
          runs,
          legalBalls,
          wickets,
          extras,
          status: 'in_progress',
        },
        {
          inningsNo: 2,
          battingTeam: 'Team B',
          bowlingTeam: 'Team A',
          deliveries: [],
          runs: 0,
          legalBalls: 0,
          wickets: 0,
          extras: 0,
          status: 'not_started',
        },
      ],
    };
  }

  return {
    config: {
      totalOvers,
      startedAt,
      endedAt,
      rules,
      matchName,
    },
    match,
    deliveries,
    auditLog,
  };
}

export function migrateMatchRecord(raw: unknown): MatchRecord | null {
  if (!raw || typeof raw !== 'object') return null;
  const item = raw as Record<string, unknown>;
  if (typeof item.id !== 'string' || typeof item.totalOvers !== 'number') return null;

  const totalOvers = item.totalOvers;
  const startedAt = typeof item.startedAt === 'number' ? item.startedAt : Date.now();
  const finishedAt = typeof item.finishedAt === 'number' ? item.finishedAt : startedAt;
  const status = item.status === 'completed' || item.status === 'ended-early' ? item.status : 'completed';
  const rules = migrateMatchRules(item.rules);
  const matchName = typeof item.matchName === 'string' ? item.matchName : undefined;

  // If deliveries array was missing in Phase 1/2 seed records, reconstruct reasonable deliveries or empty array
  let deliveries: Delivery[] = [];
  if (Array.isArray(item.deliveries) && item.deliveries.length > 0) {
    deliveries = item.deliveries.map(migrateDelivery);
  } else if (item.summary && typeof item.summary === 'object') {
    // Legacy seed item: backfill realistic synthetic delivery sequence so timeline works!
    const summary = item.summary as Record<string, unknown>;
    const legalBalls = typeof summary.legalBalls === 'number' ? summary.legalBalls : totalOvers * 6;
    const runs = typeof summary.runs === 'number' ? summary.runs : 60;
    const extras = typeof summary.extras === 'number' ? summary.extras : 0;
    
    // Construct realistic delivery list matching legalBalls and runs
    let remainingRuns = runs - extras;
    deliveries = [];
    for (let i = 0; i < legalBalls; i++) {
      const isLast = i === legalBalls - 1;
      const ballRuns = isLast ? Math.max(0, remainingRuns) : Math.min(remainingRuns, Math.floor(Math.random() * 3));
      remainingRuns -= ballRuns;
      deliveries.push({
        id: `synth-${item.id}-${i}`,
        type: 'runs',
        runs: ballRuns,
        extras: 0,
        runsOffBat: ballRuns,
        isLegal: true,
        timestamp: startedAt + i * 45000,
      });
    }
    // Add extras
    for (let j = 0; j < extras; j++) {
      deliveries.push({
        id: `synth-extra-${item.id}-${j}`,
        type: 'wide',
        runs: 1,
        extras: 1,
        runsOffBat: 0,
        isLegal: false,
        timestamp: startedAt + j * 30000,
      });
    }
  }

  const rawAudit = Array.isArray(item.auditLog) ? item.auditLog : [];
  const auditLog = rawAudit as MatchRecord['auditLog'];

  let match: MatchRecord['match'];
  if (item.match && typeof item.match === 'object') {
    match = item.match as MatchRecord['match'];
  } else {
    const runs = deliveries.reduce((n, d) => n + d.runs, 0);
    const extras = deliveries.reduce((n, d) => n + d.extras, 0);
    const legalBalls = deliveries.reduce((n, d) => n + (d.isLegal ? 1 : 0), 0);
    const wickets = deliveries.reduce((n, d) => n + (d.isWicket ? 1 : 0), 0);

    match = {
      teamA: 'Team A',
      teamB: 'Team B',
      totalOvers,
      tossWinner: 'Team A',
      tossDecision: 'bat',
      status: status === 'completed' ? 'completed' : 'innings1',
      currentInnings: 1,
      innings: [
        {
          inningsNo: 1,
          battingTeam: 'Team A',
          bowlingTeam: 'Team B',
          deliveries,
          runs,
          legalBalls,
          wickets,
          extras,
          status: 'completed',
        },
        {
          inningsNo: 2,
          battingTeam: 'Team B',
          bowlingTeam: 'Team A',
          deliveries: [],
          runs: 0,
          legalBalls: 0,
          wickets: 0,
          extras: 0,
          status: 'not_started',
        },
      ],
    };
  }

  // Recalculate summary from deliveries if available, or keep existing
  let summary = item.summary as MatchRecord['summary'];
  if (deliveries.length > 0) {
    const s = summarize({
      config: { totalOvers, startedAt, endedAt: finishedAt, rules },
      match,
      deliveries,
      auditLog,
    });
    const existingSummary = item.summary as MatchRecord['summary'] | undefined;
    summary = {
      runs: s.runs,
      extras: s.extras,
      wickets: s.wickets,
      legalBalls: s.legalBalls,
      oversDisplay: s.oversDisplay,
      deliveryCount: deliveries.length,
      teamA: match.teamA,
      teamB: match.teamB,
      innings1Runs: s.innings1Summary.runs,
      innings1Wickets: s.innings1Summary.wickets,
      innings1Overs: s.innings1Summary.oversDisplay,
      innings2Runs: s.innings2Summary.runs,
      innings2Wickets: s.innings2Summary.wickets,
      innings2Overs: s.innings2Summary.oversDisplay,
      resultSummary: match.result?.summary || s.result?.summary || 'Completed',
      correctionsCount: auditLog.filter((a) => a.action === 'CORRECT' || a.action === 'UNDO').length || (existingSummary?.correctionsCount ?? 0),
    };
  }

  return {
    id: item.id,
    totalOvers,
    startedAt,
    finishedAt,
    status,
    matchName,
    rules,
    match,
    deliveries,
    auditLog,
    summary,
  };
}
