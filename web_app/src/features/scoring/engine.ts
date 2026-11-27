/**
 * Pure scoring engine for Turf Umpire. No React, no I/O — every function
 * here is pure, deterministic, and unit-testable.
 *
 * Supports two-innings matches, full-width Bento scoring state derivation,
 * and permanent append-only audit history.
 */

export type DeliveryType =
  | 'runs'
  | 'wide'
  | 'no-ball'
  | 'wicket'
  // Legacy types for backward compatibility loading of historical records:
  | 'bye'
  | 'leg-bye'
  | 'overthrow'
  | 'BYE'
  | 'LEG_BYE'
  | 'OVERTHROW';

export interface MatchRules {
  /** Number of runs awarded for a wide delivery. Default: 1 */
  wideRunValue: number;
  /** Whether a wide must be re-bowled (if true, does not count as a legal ball). Default: true */
  wideRebowled: boolean;
  /** Number of runs awarded for a no-ball delivery. Default: 1 */
  noBallRunValue: number;
  /** Whether a no-ball must be re-bowled (if true, does not count as a legal ball). Default: true */
  noBallRebowled: boolean;
  /** Whether the ball after a no-ball is a Free Hit. Default: false */
  noBallFreeHit: boolean;
  /** Whether wide deliveries are enabled in scoring extras. Default: true */
  wideEnabled: boolean;
  /** Whether no balls are enabled in scoring extras. Default: true */
  noBallEnabled: boolean;
  /** Whether wickets are tracked in the match. Default: false */
  wicketsEnabled: boolean;
  /** Maximum wickets before an innings is considered all out. Default: 10 */
  maxWickets: number;
  // Legacy optional properties for backward compatibility
  byesCountAsLegal?: boolean;
  legByesCountAsLegal?: boolean;
  byesEnabled?: boolean;
  legByesEnabled?: boolean;
  overthrowEnabled?: boolean;
}

export const DEFAULT_RULES: MatchRules = {
  wideRunValue: 1,
  wideRebowled: true,
  noBallRunValue: 1,
  noBallRebowled: true,
  noBallFreeHit: false,
  wideEnabled: true,
  noBallEnabled: true,
  wicketsEnabled: false,
  maxWickets: 10,
};

export interface DeliveryAuditEntry {
  timestamp: number;
  action: 'created' | 'edited' | 'recomputed';
  previousValues?: Partial<Delivery>;
  newValues?: Partial<Delivery>;
  note?: string;
}

export interface Delivery {
  id: string;
  type: DeliveryType;
  /** Total runs resulting from this delivery (runs off bat + extras) */
  runs: number;
  /** Runs recorded as extras (wides, no balls, byes, leg byes, overthrows) */
  extras: number;
  /** Runs scored directly off the bat (if applicable) */
  runsOffBat?: number;
  /** Extra flag if this delivery was a free hit */
  isFreeHit?: boolean;
  /** Whether this delivery counts toward the 6 legal balls of the over */
  isLegal: boolean;
  /** Whether a wicket fell on this delivery */
  isWicket?: boolean;
  timestamp: number;
  /** Whether this delivery was modified after initial recording */
  isCorrected?: boolean;
  /** Audit history of changes made to this delivery */
  auditTrail?: DeliveryAuditEntry[];
}

export type AuditAction = 'ADD' | 'UNDO' | 'CORRECT';

export interface AuditTotals {
  runs: number;
  legalBalls: number;
  wickets?: number;
}

export interface AuditEvent {
  id: string;
  timestamp: number;
  action: AuditAction;
  inningsNo: 1 | 2;
  overNumber?: number;
  ballRef: string;
  original?: Partial<Delivery>;
  replacement?: Partial<Delivery>;
  totalsBefore: AuditTotals;
  totalsAfter: AuditTotals;
  scorer?: string;
}

export type MatchStatus = 'setup' | 'innings1' | 'innings_break' | 'innings2' | 'completed';

export interface InningsState {
  inningsNo: 1 | 2;
  battingTeam: string;
  bowlingTeam: string;
  deliveries: Delivery[];
  runs: number;
  legalBalls: number;
  wickets: number;
  extras: number;
  status: 'not_started' | 'in_progress' | 'completed';
}

export interface MatchResult {
  winner: string;
  margin?: string;
  summary: string;
  isTie: boolean;
}

export interface MatchData {
  teamA: string;
  teamB: string;
  totalOvers: number;
  tossWinner: string;
  tossDecision: 'bat' | 'bowl';
  status: MatchStatus;
  currentInnings: 1 | 2;
  innings: [InningsState, InningsState];
  result?: MatchResult;
}

export interface MatchConfig {
  totalOvers: number;
  startedAt: number;
  endedAt?: number;
  rules: MatchRules;
  matchName?: string;
}

export interface MatchState {
  config: MatchConfig;
  match: MatchData;
  deliveries: Delivery[];
  auditLog: AuditEvent[];
}

export interface OverSummary {
  overNumber: number;
  deliveries: Delivery[];
  runs: number;
  wickets: number;
  extras: number;
  legalBalls: number;
}

export interface InningsSummary {
  inningsNo: 1 | 2;
  battingTeam: string;
  bowlingTeam: string;
  runs: number;
  extras: number;
  wickets: number;
  legalBalls: number;
  oversDisplay: string;
  completedOvers: number;
  ballsThisOver: number;
  ballsRemaining: number;
  oversRemainingDisplay: string;
  isComplete: boolean;
  lastDelivery: Delivery | null;
  currentOverDeliveries: Delivery[];
  previousOvers: OverSummary[];
  isNextBallFreeHit: boolean;
  extrasBreakdown: {
    wides: number;
    noBalls: number;
    byes: number;
    legByes: number;
    overthrows: number;
  };
}

export interface MatchSummary extends InningsSummary {
  teamA: string;
  teamB: string;
  currentInnings: 1 | 2;
  matchStatus: MatchStatus;
  target: number | null;
  runsRequired: number | null;
  requiredRunRate: number | null;
  currentRunRate: number;
  result: MatchResult | null;
  isMatchComplete: boolean;
  isInningsBreak: boolean;
  innings1Summary: InningsSummary;
  innings2Summary: InningsSummary;
  auditCount: number;
}

export function createDeliveryId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

/** Pure factory for creating delivery instances with audit log initialized. */
export function createDelivery(
  type: DeliveryType,
  runs: number,
  extras: number,
  isLegal: boolean,
  options?: {
    runsOffBat?: number;
    isWicket?: boolean;
    isFreeHit?: boolean;
  },
): Delivery {
  const delivery: Delivery = {
    id: createDeliveryId(),
    type,
    runs,
    extras,
    runsOffBat: options?.runsOffBat ?? (type === 'runs' ? runs : 0),
    isLegal,
    isWicket: Boolean(options?.isWicket),
    isFreeHit: Boolean(options?.isFreeHit),
    timestamp: Date.now(),
    auditTrail: [
      {
        timestamp: Date.now(),
        action: 'created',
      },
    ],
  };
  return delivery;
}

export function createRunsDelivery(runs: number, isFreeHit = false): Delivery {
  return createDelivery('runs', runs, 0, true, {
    runsOffBat: runs,
    isFreeHit,
  });
}

export function createWideDelivery(rules: MatchRules = DEFAULT_RULES): Delivery {
  const extraVal = rules.wideRunValue;
  const isLegal = !rules.wideRebowled;
  return createDelivery('wide', extraVal, extraVal, isLegal);
}

export function createNoBallDelivery(
  rules: MatchRules = DEFAULT_RULES,
  runsOffBat = 0,
  isFreeHit = false,
): Delivery {
  const extraVal = rules.noBallRunValue;
  const isLegal = !rules.noBallRebowled;
  const totalRuns = extraVal + runsOffBat;
  return createDelivery('no-ball', totalRuns, extraVal, isLegal, {
    runsOffBat,
    isFreeHit,
  });
}

export function createWicketDelivery(
  runsOffBat = 0,
  isLegal = true,
  isFreeHit = false,
): Delivery {
  return createDelivery('wicket', runsOffBat, 0, isLegal, {
    isWicket: true,
    runsOffBat,
    isFreeHit,
  });
}

/** Convert a legal-ball count into an overs display string, e.g. 32 -> "5.2". */
export function formatOvers(legalBalls: number): string {
  const overs = Math.floor(legalBalls / 6);
  const balls = legalBalls % 6;
  return `${overs}.${balls}`;
}

/** Pure selector: toss winner & decision -> { battingTeam, bowlingTeam } */
export function getFirstBattingTeam(
  teamA: string,
  teamB: string,
  tossWinner: string,
  tossDecision: 'bat' | 'bowl',
): { battingTeam: string; bowlingTeam: string } {
  const winnerIsA =
    tossWinner.trim().toLowerCase() === teamA.trim().toLowerCase() ||
    tossWinner.trim().toLowerCase() === 'team a';
  const winner = winnerIsA ? teamA : teamB;
  const loser = winnerIsA ? teamB : teamA;

  if (tossDecision === 'bat') {
    return { battingTeam: winner, bowlingTeam: loser };
  } else {
    return { battingTeam: loser, bowlingTeam: winner };
  }
}

/** Pure selector: 2nd innings target calculation = 1st innings runs + 1 */
export function calculateTarget(innings1Runs: number): number {
  return Math.max(1, innings1Runs + 1);
}

/** Pure selector: runs required given target and current runs */
export function calculateRunsRequired(target: number, currentRuns: number): number {
  return Math.max(0, target - currentRuns);
}

/** Pure selector: balls remaining in an innings */
export function calculateBallsRemaining(totalOvers: number, legalBalls: number): number {
  return Math.max(0, totalOvers * 6 - legalBalls);
}

/** Pure selector: required run rate */
export function calculateRequiredRunRate(runsRequired: number, ballsRemaining: number): number | null {
  if (ballsRemaining <= 0) return null;
  return Number(((runsRequired / ballsRemaining) * 6).toFixed(2));
}

/** Pure selector: current run rate */
export function calculateCurrentRunRate(runs: number, legalBalls: number): number {
  if (legalBalls === 0) return 0;
  return Number(((runs / legalBalls) * 6).toFixed(2));
}

/** Format ball reference for audit logs, e.g. "Ball 3 (0.3)" */
export function formatBallRef(legalBallsBefore: number, isLegal: boolean, ballNumber: number): string {
  const over = Math.floor(legalBallsBefore / 6);
  const ballInOver = (legalBallsBefore % 6) + (isLegal ? 1 : 0);
  return `Ball ${ballNumber} (${over}.${ballInOver})`;
}

/** Pure selector: derive match result */
export function calculateMatchResult(match: MatchData, rules: MatchRules = DEFAULT_RULES): MatchResult | null {
  const inn1 = match.innings[0];
  const inn2 = match.innings[1];
  const totalBalls = match.totalOvers * 6;
  const target = calculateTarget(inn1.runs);

  // If match is still in 1st innings or break without 2nd innings starting, not completed
  if (match.status === 'setup' || match.status === 'innings1' || match.status === 'innings_break') {
    return null;
  }

  const chasingTeam = inn2.battingTeam;
  const defendingTeam = inn1.battingTeam;
  const ballsRemaining = Math.max(0, totalBalls - inn2.legalBalls);
  const isChasingAllOut = Boolean(rules.wicketsEnabled && rules.maxWickets && inn2.wickets >= rules.maxWickets);
  const isChasingOversComplete = inn2.legalBalls >= totalBalls;

  // Case 1: Chasing team achieved target -> WIN immediately
  if (inn2.runs >= target) {
    let margin = '';
    if (rules.wicketsEnabled && rules.maxWickets) {
      const wicketsLeft = Math.max(0, rules.maxWickets - inn2.wickets);
      margin = `${wicketsLeft} wicket${wicketsLeft === 1 ? '' : 's'}`;
    } else {
      margin = `${ballsRemaining} ball${ballsRemaining === 1 ? '' : 's'} remaining`;
    }
    return {
      winner: chasingTeam,
      margin,
      summary: `${chasingTeam} won by ${margin}`,
      isTie: false,
    };
  }

  // Case 2: 2nd innings ended (overs complete, all out, or match status completed)
  if (isChasingOversComplete || isChasingAllOut || inn2.status === 'completed' || match.status === 'completed') {
    if (inn2.runs === inn1.runs) {
      return {
        winner: 'Tie',
        margin: 'Scores level',
        summary: 'Match tied',
        isTie: true,
      };
    } else if (inn2.runs < inn1.runs) {
      const marginRuns = inn1.runs - inn2.runs;
      const margin = `${marginRuns} run${marginRuns === 1 ? '' : 's'}`;
      return {
        winner: defendingTeam,
        margin,
        summary: `${defendingTeam} won by ${margin}`,
        isTie: false,
      };
    } else {
      // Reached or surpassed target
      const ballsLeft = Math.max(0, totalBalls - inn2.legalBalls);
      const margin = `${ballsLeft} balls remaining`;
      return {
        winner: chasingTeam,
        margin,
        summary: `${chasingTeam} won by ${margin}`,
        isTie: false,
      };
    }
  }

  return null;
}

export function summarizeInnings(
  innings: InningsState,
  totalOvers: number,
  rules: MatchRules = DEFAULT_RULES,
): InningsSummary {
  const totalOversBalls = totalOvers * 6;
  let legalBalls = 0;
  let runs = 0;
  let extras = 0;
  let wickets = 0;

  const extrasBreakdown = {
    wides: 0,
    noBalls: 0,
    byes: 0,
    legByes: 0,
    overthrows: 0,
  };

  for (const d of innings.deliveries) {
    if (d.isLegal) legalBalls++;
    runs += d.runs;
    extras += d.extras;
    if (d.isWicket) wickets++;

    const dType = (d.type as string).toLowerCase().replace('_', '-');
    if (dType === 'wide') extrasBreakdown.wides += d.extras;
    else if (dType === 'no-ball' || dType === 'noball') extrasBreakdown.noBalls += d.extras;
    else if (dType === 'bye') extrasBreakdown.byes += d.extras;
    else if (dType === 'leg-bye') extrasBreakdown.legByes += d.extras;
    else if (dType === 'overthrow') extrasBreakdown.overthrows += d.extras;
  }

  const completedOvers = Math.floor(legalBalls / 6);
  const ballsThisOver = legalBalls % 6;
  const ballsRemaining = Math.max(0, totalOversBalls - legalBalls);

  // Group deliveries into overs
  const oversList: Delivery[][] = [[]];
  let legalCount = 0;
  for (const d of innings.deliveries) {
    oversList[oversList.length - 1].push(d);
    if (d.isLegal) {
      legalCount++;
      if (legalCount % 6 === 0) {
        oversList.push([]);
      }
    }
  }

  const hasTrailingEmpty = oversList.length > 1 && oversList[oversList.length - 1].length === 0;
  const currentOverDeliveries = hasTrailingEmpty ? [] : oversList[oversList.length - 1];

  const fullOvers = hasTrailingEmpty
    ? oversList.slice(0, -1)
    : oversList.slice(0, -1);

  const previousOvers: OverSummary[] = fullOvers.map((deliveries, i) => ({
    overNumber: i + 1,
    deliveries,
    runs: deliveries.reduce((n, d) => n + d.runs, 0),
    wickets: deliveries.reduce((n, d) => n + (d.isWicket ? 1 : 0), 0),
    extras: deliveries.reduce((n, d) => n + d.extras, 0),
    legalBalls: deliveries.reduce((n, d) => n + (d.isLegal ? 1 : 0), 0),
  }));

  const lastDelivery = innings.deliveries.length
    ? innings.deliveries[innings.deliveries.length - 1]
    : null;

  const isNextBallFreeHit = Boolean(
    rules.noBallFreeHit && lastDelivery && lastDelivery.type === 'no-ball'
  );

  const isAllOut = Boolean(
    rules.wicketsEnabled && rules.maxWickets && wickets >= rules.maxWickets
  );

  const isComplete = innings.status === 'completed' || (ballsRemaining === 0 && totalOversBalls > 0) || isAllOut;

  return {
    inningsNo: innings.inningsNo,
    battingTeam: innings.battingTeam,
    bowlingTeam: innings.bowlingTeam,
    runs,
    extras,
    wickets,
    legalBalls,
    oversDisplay: formatOvers(legalBalls),
    completedOvers,
    ballsThisOver,
    ballsRemaining,
    oversRemainingDisplay: formatOvers(ballsRemaining),
    isComplete,
    lastDelivery,
    currentOverDeliveries,
    previousOvers,
    isNextBallFreeHit,
    extrasBreakdown,
  };
}

export function summarize(state: MatchState): MatchSummary {
  const rules = state.config.rules ?? DEFAULT_RULES;

  // Defensive fallback for legacy objects without match property
  const match: MatchData = state.match || {
    teamA: 'Team A',
    teamB: 'Team B',
    totalOvers: state.config.totalOvers,
    tossWinner: 'Team A',
    tossDecision: 'bat',
    status: 'innings1',
    currentInnings: 1,
    innings: [
      {
        inningsNo: 1,
        battingTeam: 'Team A',
        bowlingTeam: 'Team B',
        deliveries: state.deliveries || [],
        runs: (state.deliveries || []).reduce((n, d) => n + d.runs, 0),
        legalBalls: (state.deliveries || []).reduce((n, d) => n + (d.isLegal ? 1 : 0), 0),
        wickets: (state.deliveries || []).reduce((n, d) => n + (d.isWicket ? 1 : 0), 0),
        extras: (state.deliveries || []).reduce((n, d) => n + d.extras, 0),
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

  const currentInningsNo = match.currentInnings;
  const inn1Summary = summarizeInnings(match.innings[0], match.totalOvers, rules);
  const inn2Summary = summarizeInnings(match.innings[1], match.totalOvers, rules);
  const activeSummary = currentInningsNo === 1 ? inn1Summary : inn2Summary;

  const target = currentInningsNo === 2 ? calculateTarget(inn1Summary.runs) : null;
  const runsRequired = target !== null ? calculateRunsRequired(target, activeSummary.runs) : null;
  const requiredRunRate =
    runsRequired !== null && activeSummary.ballsRemaining > 0
      ? calculateRequiredRunRate(runsRequired, activeSummary.ballsRemaining)
      : null;

  const currentRunRate = calculateCurrentRunRate(activeSummary.runs, activeSummary.legalBalls);
  const result = calculateMatchResult(match, rules);

  const isInningsBreak = match.status === 'innings_break';
  const isMatchComplete = match.status === 'completed' || Boolean(result);

  return {
    ...activeSummary,
    teamA: match.teamA,
    teamB: match.teamB,
    currentInnings: currentInningsNo,
    matchStatus: match.status,
    target,
    runsRequired,
    requiredRunRate,
    currentRunRate,
    result,
    isMatchComplete,
    isInningsBreak,
    innings1Summary: inn1Summary,
    innings2Summary: inn2Summary,
    auditCount: state.auditLog ? state.auditLog.length : 0,
  };
}

export function adjustTotalOvers(state: MatchState, totalOvers: number): MatchState {
  return {
    ...state,
    config: { ...state.config, totalOvers },
    match: {
      ...state.match,
      totalOvers,
    },
  };
}

/** Minimum total overs that keeps every ball already bowled valid. */
export function minAllowedOvers(state: MatchState): number {
  const inn1Balls = state.match.innings[0].legalBalls;
  const inn2Balls = state.match.innings[1].legalBalls;
  const maxLegalBalls = Math.max(inn1Balls, inn2Balls);
  return Math.max(1, Math.ceil(maxLegalBalls / 6));
}

export interface SetupOptions {
  teamA?: string;
  teamB?: string;
  tossWinner?: string;
  tossDecision?: 'bat' | 'bowl';
}

export function startMatch(
  totalOvers: number,
  rules: MatchRules = DEFAULT_RULES,
  matchName?: string,
  setupOptions?: SetupOptions,
): MatchState {
  const teamA = setupOptions?.teamA?.trim() || 'Team A';
  const teamB = setupOptions?.teamB?.trim() || 'Team B';
  const tossWinner = setupOptions?.tossWinner || teamA;
  const tossDecision = setupOptions?.tossDecision || 'bat';

  const { battingTeam: inn1Batting, bowlingTeam: inn1Bowling } = getFirstBattingTeam(
    teamA,
    teamB,
    tossWinner,
    tossDecision,
  );

  const inn1: InningsState = {
    inningsNo: 1,
    battingTeam: inn1Batting,
    bowlingTeam: inn1Bowling,
    deliveries: [],
    runs: 0,
    legalBalls: 0,
    wickets: 0,
    extras: 0,
    status: 'in_progress',
  };

  const inn2: InningsState = {
    inningsNo: 2,
    battingTeam: inn1Bowling,
    bowlingTeam: inn1Batting,
    deliveries: [],
    runs: 0,
    legalBalls: 0,
    wickets: 0,
    extras: 0,
    status: 'not_started',
  };

  const matchData: MatchData = {
    teamA,
    teamB,
    totalOvers,
    tossWinner,
    tossDecision,
    status: 'innings1',
    currentInnings: 1,
    innings: [inn1, inn2],
  };

  return {
    config: {
      totalOvers,
      startedAt: Date.now(),
      rules,
      matchName: matchName?.trim() || undefined,
    },
    match: matchData,
    deliveries: [],
    auditLog: [],
  };
}

export function startSecondInnings(state: MatchState): MatchState {
  if (state.match.currentInnings === 2) return state;

  const inn1: InningsState = {
    ...state.match.innings[0],
    status: 'completed',
  };

  const inn2: InningsState = {
    ...state.match.innings[1],
    status: 'in_progress',
  };

  const nextMatch: MatchData = {
    ...state.match,
    currentInnings: 2,
    status: 'innings2',
    innings: [inn1, inn2],
  };

  return {
    ...state,
    match: nextMatch,
    deliveries: inn2.deliveries,
  };
}

export function endCurrentInnings(state: MatchState): MatchState {
  const currentInningsNo = state.match.currentInnings;
  const rules = state.config.rules ?? DEFAULT_RULES;

  if (currentInningsNo === 1) {
    const inn1: InningsState = {
      ...state.match.innings[0],
      status: 'completed',
    };
    return {
      ...state,
      match: {
        ...state.match,
        status: 'innings_break',
        innings: [inn1, state.match.innings[1]],
      },
    };
  } else {
    const inn2: InningsState = {
      ...state.match.innings[1],
      status: 'completed',
    };
    const nextMatch: MatchData = {
      ...state.match,
      status: 'completed',
      innings: [state.match.innings[0], inn2],
    };
    const result = calculateMatchResult(nextMatch, rules) ?? undefined;
    return {
      ...state,
      config: {
        ...state.config,
        endedAt: state.config.endedAt || Date.now(),
      },
      match: {
        ...nextMatch,
        result,
      },
    };
  }
}

export function addDelivery(state: MatchState, delivery: Delivery, scorer = 'Scorer'): MatchState {
  const currentInningsNo = state.match.currentInnings;
  const innIndex = currentInningsNo - 1;
  const currentInnings = state.match.innings[innIndex];
  const rules = state.config.rules ?? DEFAULT_RULES;

  const totalsBefore: AuditTotals = {
    runs: currentInnings.runs,
    legalBalls: currentInnings.legalBalls,
    wickets: currentInnings.wickets,
  };

  const nextDeliveries = [...currentInnings.deliveries, delivery];

  let runs = 0;
  let extras = 0;
  let legalBalls = 0;
  let wickets = 0;

  for (const d of nextDeliveries) {
    runs += d.runs;
    extras += d.extras;
    if (d.isLegal) legalBalls++;
    if (d.isWicket) wickets++;
  }

  const totalsAfter: AuditTotals = {
    runs,
    legalBalls,
    wickets,
  };

  const ballRef = `Ball ${nextDeliveries.length}`;
  const overNumber = Math.floor(totalsBefore.legalBalls / 6) + 1;
  const auditEvent: AuditEvent = {
    id: createDeliveryId(),
    timestamp: delivery.timestamp || Date.now(),
    action: 'ADD',
    inningsNo: currentInningsNo,
    overNumber,
    ballRef,
    replacement: {
      type: delivery.type,
      runs: delivery.runs,
      extras: delivery.extras,
      isLegal: delivery.isLegal,
      isWicket: delivery.isWicket,
      runsOffBat: delivery.runsOffBat,
    },
    totalsBefore,
    totalsAfter,
    scorer,
  };

  let updatedInnings: InningsState = {
    ...currentInnings,
    deliveries: nextDeliveries,
    runs,
    legalBalls,
    wickets,
    extras,
    status: 'in_progress',
  };

  const totalBalls = state.match.totalOvers * 6;
  const isAllOut = Boolean(rules.wicketsEnabled && rules.maxWickets && wickets >= rules.maxWickets);
  const isOversFinished = legalBalls >= totalBalls;

  let nextStatus: MatchStatus = currentInningsNo === 1 ? 'innings1' : 'innings2';

  if (currentInningsNo === 1) {
    if (isOversFinished || isAllOut) {
      updatedInnings = { ...updatedInnings, status: 'completed' };
      nextStatus = 'innings_break';
    }
  } else {
    const target = calculateTarget(state.match.innings[0].runs);
    if (runs >= target || isOversFinished || isAllOut) {
      updatedInnings = { ...updatedInnings, status: 'completed' };
      nextStatus = 'completed';
    }
  }

  const nextInnings: [InningsState, InningsState] =
    currentInningsNo === 1
      ? [updatedInnings, state.match.innings[1]]
      : [state.match.innings[0], updatedInnings];

  const matchCandidate: MatchData = {
    ...state.match,
    status: nextStatus,
    innings: nextInnings,
  };

  const result = nextStatus === 'completed'
    ? (calculateMatchResult(matchCandidate, rules) ?? undefined)
    : undefined;

  const nextMatch: MatchData = {
    ...matchCandidate,
    result: result || state.match.result,
  };

  return {
    ...state,
    config: {
      ...state.config,
      endedAt: nextStatus === 'completed' ? (state.config.endedAt || Date.now()) : state.config.endedAt,
    },
    match: nextMatch,
    deliveries: nextDeliveries,
    auditLog: [...state.auditLog, auditEvent],
  };
}

/** Undo last delivery in the active innings. Never deletes audit history. */
export function undoLast(state: MatchState, scorer = 'Scorer'): MatchState {
  const currentInningsNo = state.match.currentInnings;
  const innIndex = currentInningsNo - 1;
  const currentInnings = state.match.innings[innIndex];
  if (currentInnings.deliveries.length === 0) return state;

  const removed = currentInnings.deliveries[currentInnings.deliveries.length - 1];
  const nextDeliveries = currentInnings.deliveries.slice(0, -1);

  const totalsBefore: AuditTotals = {
    runs: currentInnings.runs,
    legalBalls: currentInnings.legalBalls,
    wickets: currentInnings.wickets,
  };

  let runs = 0;
  let extras = 0;
  let legalBalls = 0;
  let wickets = 0;

  for (const d of nextDeliveries) {
    runs += d.runs;
    extras += d.extras;
    if (d.isLegal) legalBalls++;
    if (d.isWicket) wickets++;
  }

  const totalsAfter: AuditTotals = {
    runs,
    legalBalls,
    wickets,
  };

  const ballRef = `Ball ${currentInnings.deliveries.length}`;
  const overNumber = Math.floor((removed.isLegal ? currentInnings.legalBalls - 1 : currentInnings.legalBalls) / 6) + 1;
  const auditEvent: AuditEvent = {
    id: createDeliveryId(),
    timestamp: Date.now(),
    action: 'UNDO',
    inningsNo: currentInningsNo,
    overNumber,
    ballRef,
    original: {
      type: removed.type,
      runs: removed.runs,
      extras: removed.extras,
      isLegal: removed.isLegal,
      isWicket: removed.isWicket,
      runsOffBat: removed.runsOffBat,
    },
    totalsBefore,
    totalsAfter,
    scorer,
  };

  const revertedInnings: InningsState = {
    ...currentInnings,
    deliveries: nextDeliveries,
    runs,
    legalBalls,
    wickets,
    extras,
    status: 'in_progress',
  };

  const nextStatus: MatchStatus = currentInningsNo === 1 ? 'innings1' : 'innings2';

  const nextInnings: [InningsState, InningsState] =
    currentInningsNo === 1
      ? [revertedInnings, state.match.innings[1]]
      : [state.match.innings[0], revertedInnings];

  const nextMatch: MatchData = {
    ...state.match,
    status: nextStatus,
    innings: nextInnings,
    result: undefined,
  };

  return {
    ...state,
    config: {
      ...state.config,
      endedAt: undefined,
    },
    match: nextMatch,
    deliveries: nextDeliveries,
    auditLog: [...state.auditLog, auditEvent],
  };
}

/** Edit any past delivery, recording append-only audit event and marking as corrected. */
export function editDelivery(
  state: MatchState,
  deliveryId: string,
  updates: Partial<Omit<Delivery, 'id' | 'auditTrail'>>,
  note?: string,
  scorer = 'Scorer',
): MatchState {
  let targetInningsNo: 1 | 2 = state.match.currentInnings;
  let targetIndex = state.match.innings[targetInningsNo - 1].deliveries.findIndex((d) => d.id === deliveryId);

  if (targetIndex === -1) {
    targetInningsNo = targetInningsNo === 1 ? 2 : 1;
    targetIndex = state.match.innings[targetInningsNo - 1].deliveries.findIndex((d) => d.id === deliveryId);
    if (targetIndex === -1) return state;
  }

  const innIndex = targetInningsNo - 1;
  const targetInnings = state.match.innings[innIndex];
  const current = targetInnings.deliveries[targetIndex];

  const totalsBefore: AuditTotals = {
    runs: targetInnings.runs,
    legalBalls: targetInnings.legalBalls,
    wickets: targetInnings.wickets,
  };

  const auditEntry: DeliveryAuditEntry = {
    timestamp: Date.now(),
    action: 'edited',
    previousValues: {
      type: current.type,
      runs: current.runs,
      extras: current.extras,
      isLegal: current.isLegal,
      isWicket: current.isWicket,
      runsOffBat: current.runsOffBat,
    },
    newValues: { ...updates },
    note: note?.trim() || undefined,
  };

  const updatedDelivery: Delivery = {
    ...current,
    ...updates,
    isCorrected: true,
    auditTrail: [...(current.auditTrail ?? []), auditEntry],
  };

  const nextDeliveries = [...targetInnings.deliveries];
  nextDeliveries[targetIndex] = updatedDelivery;

  let runs = 0;
  let extras = 0;
  let legalBalls = 0;
  let wickets = 0;
  for (const d of nextDeliveries) {
    runs += d.runs;
    extras += d.extras;
    if (d.isLegal) legalBalls++;
    if (d.isWicket) wickets++;
  }

  const totalsAfter: AuditTotals = {
    runs,
    legalBalls,
    wickets,
  };

  const legalBallsBefore = targetInnings.deliveries.slice(0, targetIndex).filter((d) => d.isLegal).length;
  const overNumber = Math.floor(legalBallsBefore / 6) + 1;

  const auditEvent: AuditEvent = {
    id: createDeliveryId(),
    timestamp: Date.now(),
    action: 'CORRECT',
    inningsNo: targetInningsNo,
    overNumber,
    ballRef: `Ball ${targetIndex + 1}`,
    original: {
      type: current.type,
      runs: current.runs,
      extras: current.extras,
      isLegal: current.isLegal,
      isWicket: current.isWicket,
    },
    replacement: { ...updates },
    totalsBefore,
    totalsAfter,
    scorer,
  };

  const updatedInnings: InningsState = {
    ...targetInnings,
    deliveries: nextDeliveries,
    runs,
    legalBalls,
    wickets,
    extras,
  };

  const nextInnings: [InningsState, InningsState] =
    targetInningsNo === 1
      ? [updatedInnings, state.match.innings[1]]
      : [state.match.innings[0], updatedInnings];

  const rules = state.config.rules ?? DEFAULT_RULES;
  const matchCandidate: MatchData = {
    ...state.match,
    innings: nextInnings,
  };

  const result = matchCandidate.status === 'completed'
    ? (calculateMatchResult(matchCandidate, rules) ?? undefined)
    : matchCandidate.result;

  return {
    ...state,
    match: {
      ...matchCandidate,
      result,
    },
    deliveries: targetInningsNo === state.match.currentInnings ? nextDeliveries : state.deliveries,
    auditLog: [...state.auditLog, auditEvent],
  };
}

/** Remove any past delivery by id, recording an append-only UNDO event in the audit log. */
export function removeDelivery(state: MatchState, deliveryId: string, scorer = 'Scorer'): MatchState {
  let targetInningsNo: 1 | 2 = state.match.currentInnings;
  let targetIndex = state.match.innings[targetInningsNo - 1].deliveries.findIndex((d) => d.id === deliveryId);

  if (targetIndex === -1) {
    targetInningsNo = targetInningsNo === 1 ? 2 : 1;
    targetIndex = state.match.innings[targetInningsNo - 1].deliveries.findIndex((d) => d.id === deliveryId);
    if (targetIndex === -1) return state;
  }

  const innIndex = targetInningsNo - 1;
  const targetInnings = state.match.innings[innIndex];
  const removed = targetInnings.deliveries[targetIndex];
  const filtered = targetInnings.deliveries.filter((d) => d.id !== deliveryId);

  const totalsBefore: AuditTotals = {
    runs: targetInnings.runs,
    legalBalls: targetInnings.legalBalls,
    wickets: targetInnings.wickets,
  };

  let runs = 0;
  let extras = 0;
  let legalBalls = 0;
  let wickets = 0;
  for (const d of filtered) {
    runs += d.runs;
    extras += d.extras;
    if (d.isLegal) legalBalls++;
    if (d.isWicket) wickets++;
  }

  const totalsAfter: AuditTotals = {
    runs,
    legalBalls,
    wickets,
  };

  const legalBallsBefore = targetInnings.deliveries.slice(0, targetIndex).filter((d) => d.isLegal).length;
  const overNumber = Math.floor(legalBallsBefore / 6) + 1;

  const auditEvent: AuditEvent = {
    id: createDeliveryId(),
    timestamp: Date.now(),
    action: 'UNDO',
    inningsNo: targetInningsNo,
    overNumber,
    ballRef: `Ball ${targetIndex + 1}`,
    original: {
      type: removed.type,
      runs: removed.runs,
      extras: removed.extras,
      isLegal: removed.isLegal,
      isWicket: removed.isWicket,
      runsOffBat: removed.runsOffBat,
    },
    totalsBefore,
    totalsAfter,
    scorer,
  };

  const updatedInnings: InningsState = {
    ...targetInnings,
    deliveries: filtered,
    runs,
    extras,
    legalBalls,
    wickets,
  };

  const nextInnings: [InningsState, InningsState] =
    targetInningsNo === 1
      ? [updatedInnings, state.match.innings[1]]
      : [state.match.innings[0], updatedInnings];

  return {
    ...state,
    match: {
      ...state.match,
      innings: nextInnings,
    },
    deliveries: targetInningsNo === state.match.currentInnings ? filtered : state.deliveries,
    auditLog: [...state.auditLog, auditEvent],
  };
}

export function canUndo(state: MatchState): boolean {
  const currentInningsNo = state.match.currentInnings;
  return state.match.innings[currentInningsNo - 1].deliveries.length > 0;
}

export function isEnded(state: MatchState): boolean {
  return state.match.status === 'completed' || state.config.endedAt !== undefined;
}

export function endMatch(state: MatchState): MatchState {
  const rules = state.config.rules ?? DEFAULT_RULES;
  const inn1: InningsState = { ...state.match.innings[0], status: 'completed' };
  const inn2: InningsState = { ...state.match.innings[1], status: 'completed' };

  const finishedMatch: MatchData = {
    ...state.match,
    status: 'completed',
    innings: [inn1, inn2],
  };

  const result = calculateMatchResult(finishedMatch, rules) ?? undefined;

  return {
    ...state,
    config: { ...state.config, endedAt: state.config.endedAt || Date.now() },
    match: { ...finishedMatch, result },
  };
}

/** Immutable snapshot of a finished match, for history. */
export interface MatchRecord {
  id: string;
  totalOvers: number;
  startedAt: number;
  finishedAt: number;
  status: 'completed' | 'ended-early';
  matchName?: string;
  rules: MatchRules;
  match: MatchData;
  deliveries: Delivery[];
  auditLog: AuditEvent[];
  summary: {
    runs: number;
    extras: number;
    wickets: number;
    legalBalls: number;
    oversDisplay: string;
    deliveryCount: number;
    teamA?: string;
    teamB?: string;
    innings1Runs?: number;
    innings1Wickets?: number;
    innings1Overs?: string;
    innings2Runs?: number;
    innings2Wickets?: number;
    innings2Overs?: string;
    resultSummary?: string;
    correctionsCount?: number;
  };
}

export function toMatchRecord(state: MatchState, customId?: string): MatchRecord {
  const s = summarize(state);
  const inn1 = s.innings1Summary;
  const inn2 = s.innings2Summary;
  const correctionsCount = state.auditLog.filter((e) => e.action === 'CORRECT' || e.action === 'UNDO').length;

  return {
    id: customId ?? createDeliveryId(),
    totalOvers: state.match.totalOvers,
    startedAt: state.config.startedAt,
    finishedAt: state.config.endedAt ?? Date.now(),
    status: s.isMatchComplete ? 'completed' : 'ended-early',
    matchName: state.config.matchName,
    rules: state.config.rules ?? DEFAULT_RULES,
    match: state.match,
    deliveries: [...state.deliveries],
    auditLog: [...state.auditLog],
    summary: {
      runs: s.runs,
      extras: s.extras,
      wickets: s.wickets,
      legalBalls: s.legalBalls,
      oversDisplay: s.oversDisplay,
      deliveryCount: state.match.innings[0].deliveries.length + state.match.innings[1].deliveries.length,
      teamA: state.match.teamA,
      teamB: state.match.teamB,
      innings1Runs: inn1.runs,
      innings1Wickets: inn1.wickets,
      innings1Overs: inn1.oversDisplay,
      innings2Runs: inn2.runs,
      innings2Wickets: inn2.wickets,
      innings2Overs: inn2.oversDisplay,
      resultSummary: s.result?.summary || (s.isMatchComplete ? 'Match finished' : 'In progress'),
      correctionsCount,
    },
  };
}

export function formatMatchDate(ts: number): string {
  return new Date(ts).toLocaleDateString(undefined, {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });
}

export function formatMatchTime(ts: number): string {
  return new Date(ts).toLocaleTimeString(undefined, {
    hour: 'numeric',
    minute: '2-digit',
  });
}

/** Plain-text summary for Web Share API / clipboard. */
export function buildShareText(stateOrRecord: MatchState | MatchRecord): string {
  const isState = 'config' in stateOrRecord;
  const config = isState ? stateOrRecord.config : stateOrRecord;
  const summary = isState ? summarize(stateOrRecord) : stateOrRecord.summary;
  const rules = (isState ? stateOrRecord.config.rules : stateOrRecord.rules) ?? DEFAULT_RULES;

  const date = formatMatchDate(config.startedAt);
  const time = formatMatchTime(config.startedAt);
  const title = config.matchName ? `Turf Umpire — ${config.matchName}` : 'Turf Umpire — Match Summary';

  const scoreLine = rules.wicketsEnabled
    ? `Total: ${summary.runs}/${summary.wickets} (${summary.oversDisplay} overs, ${summary.legalBalls} legal balls)`
    : `Total: ${summary.runs} runs (${summary.oversDisplay} overs, ${summary.legalBalls} legal balls)`;

  const status = 'isComplete' in summary && summary.isComplete
    ? `Innings complete after ${summary.oversDisplay} overs`
    : `${summary.oversDisplay} of ${config.totalOvers} overs bowled`;

  const lines = [
    title,
    `${date} at ${time}`,
    '-------------------------',
    scoreLine,
    `Extras: ${summary.extras}`,
    `Status: ${status}`,
    '-------------------------',
    'Scored with Turf Umpire',
    'Smart scoring. Fair play. Every ball counts.',
  ];

  return lines.join('\n');
}

/** Export delivery timeline to CSV format. */
export function exportToCSV(stateOrRecord: MatchState | MatchRecord): string {
  const match = 'match' in stateOrRecord ? stateOrRecord.match : undefined;
  const allDeliveries = match
    ? [...match.innings[0].deliveries, ...match.innings[1].deliveries]
    : stateOrRecord.deliveries;

  const headers = [
    'Innings',
    'Ball #',
    'Over.Ball',
    'Type',
    'Total Runs',
    'Extras',
    'Runs Off Bat',
    'Is Legal',
    'Is Wicket',
    'Is Corrected',
    'Timestamp',
    'Time',
  ];

  let legalCount = 0;
  const rows = allDeliveries.map((d, index) => {
    if (d.isLegal) legalCount++;
    const overNum = Math.floor((legalCount - (d.isLegal ? 1 : 0)) / 6);
    const ballInOver = (legalCount - (d.isLegal ? 1 : 0)) % 6;
    const overDisplay = `${overNum}.${ballInOver}`;
    const timeStr = new Date(d.timestamp).toISOString();

    return [
      '1',
      index + 1,
      overDisplay,
      d.type,
      d.runs,
      d.extras,
      d.runsOffBat ?? 0,
      d.isLegal ? 'Yes' : 'No',
      d.isWicket ? 'Yes' : 'No',
      d.isCorrected ? 'Yes' : 'No',
      d.timestamp,
      `"${timeStr}"`,
    ].join(',');
  });

  return [headers.join(','), ...rows].join('\n');
}

export function exportToJSON(stateOrRecord: MatchState | MatchRecord): string {
  const isState = 'config' in stateOrRecord;
  const data = isState ? toMatchRecord(stateOrRecord) : stateOrRecord;
  return JSON.stringify(data, null, 2);
}
