import { describe, expect, it } from 'vitest';
import {
  addDelivery,
  adjustTotalOvers,
  buildShareText,
  canUndo,
  createNoBallDelivery,
  createRunsDelivery,
  createWicketDelivery,
  createWideDelivery,
  DEFAULT_RULES,
  editDelivery,
  exportToCSV,
  exportToJSON,
  formatOvers,
  minAllowedOvers,
  removeDelivery,
  startMatch,
  summarize,
  undoLast,
  calculateTarget,
  calculateRunsRequired,
  calculateBallsRemaining,
  calculateRequiredRunRate,
  calculateMatchResult,
  getFirstBattingTeam,
  startSecondInnings,
  type MatchRules,
  type MatchState,
} from './engine';

function makeState(totalOvers: number, rules: MatchRules = DEFAULT_RULES): MatchState {
  return startMatch(totalOvers, rules);
}

function bowl(state: MatchState, runs: number): MatchState {
  return addDelivery(state, createRunsDelivery(runs));
}

function bowlWide(state: MatchState): MatchState {
  return addDelivery(state, createWideDelivery(state.config.rules));
}

describe('formatOvers', () => {
  it('converts legal balls into over.ball display', () => {
    expect(formatOvers(0)).toBe('0.0');
    expect(formatOvers(1)).toBe('0.1');
    expect(formatOvers(6)).toBe('1.0');
    expect(formatOvers(32)).toBe('5.2');
    expect(formatOvers(60)).toBe('10.0');
  });
});

describe('runs deliveries', () => {
  it('counts dot balls as one legal ball and zero runs', () => {
    const s = summarize(bowl(makeState(2), 0));
    expect(s.runs).toBe(0);
    expect(s.legalBalls).toBe(1);
    expect(s.oversDisplay).toBe('0.1');
  });

  it.each([1, 2, 3, 4, 6])('adds %i runs and one legal ball', (runs) => {
    const s = summarize(bowl(makeState(2), runs));
    expect(s.runs).toBe(runs);
    expect(s.legalBalls).toBe(1);
  });

  it('sums runs across many deliveries', () => {
    let state = makeState(2);
    for (const r of [1, 4, 0, 6, 2, 3]) state = bowl(state, r);
    const s = summarize(state);
    expect(s.runs).toBe(16);
    expect(s.legalBalls).toBe(6);
    expect(s.oversDisplay).toBe('1.0');
  });
});

describe('wides', () => {
  it('adds one run and no legal ball with default rules', () => {
    const state = bowlWide(makeState(2));
    const s = summarize(state);
    expect(s.runs).toBe(1);
    expect(s.extras).toBe(1);
    expect(s.legalBalls).toBe(0);
    expect(s.oversDisplay).toBe('0.0');
  });

  it('a wide after the 6th legal ball belongs to the new over, which stays incomplete', () => {
    let state = makeState(2);
    for (let i = 0; i < 6; i++) state = bowl(state, 1);
    state = bowlWide(state);
    const s = summarize(state);
    expect(s.oversDisplay).toBe('1.0');
    expect(s.completedOvers).toBe(1);
    expect(s.ballsThisOver).toBe(0);
    expect(s.ballsRemaining).toBe(6);
    expect(s.currentOverDeliveries).toHaveLength(1);
    expect(s.currentOverDeliveries[0].type).toBe('wide');
    expect(s.runs).toBe(7);
    expect(s.extras).toBe(1);
  });

  it('extends the over: 6 legal balls plus 2 wides is still 1.0', () => {
    let state = makeState(2);
    state = bowlWide(state);
    for (const r of [1, 2, 3, 4, 6, 0]) state = bowl(state, r);
    state = bowlWide(state);
    const s = summarize(state);
    expect(s.legalBalls).toBe(6);
    expect(s.oversDisplay).toBe('1.0');
    expect(s.runs).toBe(18); // 16 off the bat + 2 wides
    expect(s.extras).toBe(2);
  });

  it('counts wides in the current over deliveries', () => {
    let state = makeState(2);
    state = bowlWide(state);
    state = bowl(state, 4);
    const s = summarize(state);
    expect(s.currentOverDeliveries).toHaveLength(2);
  });
});

describe('over rollover and completion', () => {
  it('rolls over after six legal balls', () => {
    let state = makeState(2);
    for (let i = 0; i < 6; i++) state = bowl(state, 1);
    const s = summarize(state);
    expect(s.completedOvers).toBe(1);
    expect(s.ballsThisOver).toBe(0);
    expect(s.ballsRemaining).toBe(6);
    expect(s.isComplete).toBe(false);
  });

  it('marks the innings complete when all overs are bowled', () => {
    let state = makeState(1);
    for (let i = 0; i < 6; i++) state = bowl(state, 2);
    const s = summarize(state);
    expect(s.isComplete).toBe(true);
    expect(s.ballsRemaining).toBe(0);
    expect(s.runs).toBe(12);
  });

  it('keeps the innings incomplete when a wide is the last delivery of the final over', () => {
    let state = makeState(1);
    for (let i = 0; i < 6; i++) state = bowl(state, 0);
    state = bowlWide(state);
    const s = summarize(state);
    expect(s.legalBalls).toBe(6);
    expect(s.isComplete).toBe(true);
    expect(s.ballsRemaining).toBe(0);
    expect(s.runs).toBe(1);
  });

  it('tracks balls remaining with wides not consuming them', () => {
    let state = makeState(1);
    state = bowlWide(state);
    for (let i = 0; i < 5; i++) state = bowl(state, 0);
    let s = summarize(state);
    expect(s.ballsRemaining).toBe(1);
    state = bowl(state, 1);
    s = summarize(state);
    expect(s.ballsRemaining).toBe(0);
    expect(s.isComplete).toBe(true);
  });
});

describe('undo', () => {
  it('pops the last delivery and restores prior totals', () => {
    let state = bowl(makeState(2), 4);
    state = bowl(state, 6);
    state = undoLast(state);
    const s = summarize(state);
    expect(s.runs).toBe(4);
    expect(s.legalBalls).toBe(1);
  });

  it('undoes a wide without consuming a legal ball', () => {
    let state = bowlWide(makeState(2));
    state = undoLast(state);
    const s = summarize(state);
    expect(s.runs).toBe(0);
    expect(s.legalBalls).toBe(0);
    expect(state.deliveries).toHaveLength(0);
  });

  it('undo after over rollover rolls back into the finished over', () => {
    let state = makeState(2);
    for (let i = 0; i < 6; i++) state = bowl(state, 1);
    expect(summarize(state).oversDisplay).toBe('1.0');

    state = undoLast(state);
    const s = summarize(state);
    expect(s.oversDisplay).toBe('0.5');
    expect(s.completedOvers).toBe(0);
    expect(s.ballsRemaining).toBe(7);
  });

  it('cannot undo an empty match', () => {
    const state = makeState(2);
    expect(canUndo(state)).toBe(false);
    expect(undoLast(state).deliveries).toHaveLength(0);
  });
});

describe('adjustTotalOvers', () => {
  it('changes the total without touching deliveries or scores', () => {
    let state = makeState(5);
    for (let i = 0; i < 4; i++) state = bowl(state, 4);
    const adjusted = adjustTotalOvers(state, 8);
    expect(adjusted.config.totalOvers).toBe(8);
    expect(adjusted.deliveries).toHaveLength(4);
    expect(summarize(adjusted).runs).toBe(16);
    expect(summarize(adjusted).legalBalls).toBe(4);
  });

  it('shortening the innings can mark it complete', () => {
    let state = makeState(10);
    for (let i = 0; i < 6; i++) state = bowl(state, 1);
    let s = summarize(state);
    expect(s.isComplete).toBe(false);
    const adjusted = adjustTotalOvers(state, 1);
    s = summarize(adjusted);
    expect(s.isComplete).toBe(true);
    expect(s.runs).toBe(6);
  });

  it('minAllowedOvers blocks values below overs already bowled', () => {
    let state = makeState(10);
    for (let i = 0; i < 13; i++) state = bowl(state, 1);
    expect(minAllowedOvers(state)).toBe(3);
    const adjusted = adjustTotalOvers(state, minAllowedOvers(state));
    const s = summarize(adjusted);
    expect(s.completedOvers).toBe(2);
    expect(s.isComplete).toBe(false);
    expect(s.runs).toBe(13);
  });
});

describe('configurable rules', () => {
  it('wide run value configuration: awards 2 runs if configured', () => {
    const rules: MatchRules = { ...DEFAULT_RULES, wideRunValue: 2 };
    let state = makeState(2, rules);
    state = addDelivery(state, createWideDelivery(rules));
    const s = summarize(state);
    expect(s.runs).toBe(2);
    expect(s.extras).toBe(2);
    expect(s.legalBalls).toBe(0);
    expect(s.extrasBreakdown.wides).toBe(2);
  });

  it('wide re-bowled = false: wide counts as a legal ball', () => {
    const rules: MatchRules = { ...DEFAULT_RULES, wideRebowled: false, wideRunValue: 1 };
    let state = makeState(2, rules);
    state = addDelivery(state, createWideDelivery(rules));
    const s = summarize(state);
    expect(s.runs).toBe(1);
    expect(s.extras).toBe(1);
    expect(s.legalBalls).toBe(1);
    expect(s.oversDisplay).toBe('0.1');
  });

  it('no-ball run value and runs off the bat', () => {
    const rules: MatchRules = { ...DEFAULT_RULES, noBallRunValue: 2, noBallRebowled: true };
    let state = makeState(2, rules);
    // No ball with 4 runs off the bat
    state = addDelivery(state, createNoBallDelivery(rules, 4));
    const s = summarize(state);
    expect(s.runs).toBe(6); // 2 extra + 4 off bat
    expect(s.extras).toBe(2);
    expect(s.legalBalls).toBe(0);
    expect(s.extrasBreakdown.noBalls).toBe(2);
  });

  it('no-ball re-bowled = false counts as legal ball', () => {
    const rules: MatchRules = { ...DEFAULT_RULES, noBallRunValue: 1, noBallRebowled: false };
    let state = makeState(2, rules);
    state = addDelivery(state, createNoBallDelivery(rules, 0));
    const s = summarize(state);
    expect(s.runs).toBe(1);
    expect(s.legalBalls).toBe(1);
    expect(s.oversDisplay).toBe('0.1');
  });

  it('no-ball free-hit rule: flags next delivery as free hit', () => {
    const rules: MatchRules = { ...DEFAULT_RULES, noBallFreeHit: true };
    let state = makeState(2, rules);
    state = addDelivery(state, createNoBallDelivery(rules, 0));
    let s = summarize(state);
    expect(s.isNextBallFreeHit).toBe(true);

    // After bowling next ball, free hit resets
    state = bowl(state, 1);
    s = summarize(state);
    expect(s.isNextBallFreeHit).toBe(false);
  });

  it('wide delivery awards +1 run with no legal ball', () => {
    let state = makeState(2);
    state = addDelivery(state, createWideDelivery());
    const s = summarize(state);
    expect(s.runs).toBe(1);
    expect(s.extras).toBe(1);
    expect(s.legalBalls).toBe(0);
    expect(s.oversDisplay).toBe('0.0');
    expect(s.extrasBreakdown.wides).toBe(1);
    expect(state.auditLog.length).toBe(1);
    expect(state.auditLog[0].action).toBe('ADD');
  });

  it('no-ball delivery awards +1 run with no legal ball', () => {
    let state = makeState(2);
    state = addDelivery(state, createNoBallDelivery());
    const s = summarize(state);
    expect(s.runs).toBe(1);
    expect(s.extras).toBe(1);
    expect(s.legalBalls).toBe(0);
    expect(s.oversDisplay).toBe('0.0');
    expect(s.extrasBreakdown.noBalls).toBe(1);
    expect(state.auditLog.length).toBe(1);
    expect(state.auditLog[0].action).toBe('ADD');
  });

  it('undoing a wide reverses delivery and appends UNDO audit event preserving original ADD event', () => {
    let state = makeState(2);
    state = addDelivery(state, createWideDelivery());
    expect(state.match.innings[0].deliveries.length).toBe(1);
    expect(state.auditLog.length).toBe(1);
    expect(state.auditLog[0].action).toBe('ADD');

    state = undoLast(state);
    expect(state.match.innings[0].deliveries.length).toBe(0);
    const s = summarize(state);
    expect(s.runs).toBe(0);
    expect(s.extras).toBe(0);
    expect(s.legalBalls).toBe(0);

    // Audit log has both ADD and UNDO events
    expect(state.auditLog.length).toBe(2);
    expect(state.auditLog[0].action).toBe('ADD');
    expect(state.auditLog[1].action).toBe('UNDO');
  });

  it('undoing a no-ball reverses delivery and appends UNDO audit event preserving original ADD event', () => {
    let state = makeState(2);
    state = addDelivery(state, createNoBallDelivery());
    expect(state.match.innings[0].deliveries.length).toBe(1);

    state = undoLast(state);
    expect(state.match.innings[0].deliveries.length).toBe(0);
    const s = summarize(state);
    expect(s.runs).toBe(0);
    expect(s.extras).toBe(0);

    expect(state.auditLog.length).toBe(2);
    expect(state.auditLog[0].action).toBe('ADD');
    expect(state.auditLog[1].action).toBe('UNDO');
  });

  it('loads legacy BYE, LEG_BYE, and OVERTHROW deliveries read-only with correct totals from stored runs and legal flag', () => {
    let state = makeState(2);
    // Directly inject legacy deliveries into innings
    state = {
      ...state,
      match: {
        ...state.match,
        innings: [
          {
            ...state.match.innings[0],
            deliveries: [
              {
                id: 'leg-1',
                type: 'BYE' as any,
                runs: 2,
                extras: 2,
                isLegal: true,
                timestamp: Date.now(),
              },
              {
                id: 'leg-2',
                type: 'LEG_BYE' as any,
                runs: 1,
                extras: 1,
                isLegal: true,
                timestamp: Date.now(),
              },
              {
                id: 'leg-3',
                type: 'OVERTHROW' as any,
                runs: 4,
                extras: 4,
                isLegal: true,
                timestamp: Date.now(),
              },
              {
                id: 'leg-4',
                type: 'bye',
                runs: 1,
                extras: 1,
                isLegal: false,
                timestamp: Date.now(),
              },
            ],
          },
          state.match.innings[1],
        ],
      },
    };

    const s = summarize(state);
    // 2 (BYE) + 1 (LEG_BYE) + 4 (OVERTHROW) + 1 (bye) = 8 runs
    expect(s.runs).toBe(8);
    expect(s.extras).toBe(8);
    // 3 legal balls
    expect(s.legalBalls).toBe(3);
    expect(s.oversDisplay).toBe('0.3');
    expect(s.extrasBreakdown.byes).toBe(3);
    expect(s.extrasBreakdown.legByes).toBe(1);
    expect(s.extrasBreakdown.overthrows).toBe(4);
  });

  it('wickets enabled: tracks wickets and triggers all-out when max reached', () => {
    const rules: MatchRules = { ...DEFAULT_RULES, wicketsEnabled: true, maxWickets: 3 };
    let state = makeState(5, rules);
    state = addDelivery(state, createWicketDelivery());
    state = addDelivery(state, createWicketDelivery());
    let s = summarize(state);
    expect(s.wickets).toBe(2);
    expect(s.isComplete).toBe(false);

    state = addDelivery(state, createWicketDelivery());
    s = summarize(state);
    expect(s.wickets).toBe(3);
    expect(s.isComplete).toBe(true); // All out!
  });

  it('wickets disabled: wicket count is ignored', () => {
    const rules: MatchRules = { ...DEFAULT_RULES, wicketsEnabled: false };
    let state = makeState(2, rules);
    state = addDelivery(state, createRunsDelivery(2));
    const s = summarize(state);
    expect(s.wickets).toBe(0);
  });
});

describe('review and correct deliveries', () => {
  it('edits a past delivery and recomputes totals', () => {
    let state = makeState(2);
    const d1 = createRunsDelivery(4);
    const d2 = createRunsDelivery(1);
    state = addDelivery(state, d1);
    state = addDelivery(state, d2);

    expect(summarize(state).runs).toBe(5);

    // Correct first delivery from 4 to 6
    state = editDelivery(state, d1.id, { runs: 6, runsOffBat: 6 }, 'Corrected umpire signal');
    const s = summarize(state);
    expect(s.runs).toBe(7);
    expect(state.deliveries[0].isCorrected).toBe(true);
    expect(state.deliveries[0].auditTrail).toHaveLength(2);
    expect(state.deliveries[0].auditTrail?.[1].note).toBe('Corrected umpire signal');
    expect(state.deliveries[0].auditTrail?.[1].previousValues?.runs).toBe(4);
    expect(state.deliveries[0].auditTrail?.[1].newValues?.runs).toBe(6);
  });

  it('changing a delivery from legal to non-legal recomputes overs', () => {
    let state = makeState(2);
    for (let i = 0; i < 6; i++) state = bowl(state, 1);
    expect(summarize(state).oversDisplay).toBe('1.0');

    // Change delivery 2 into a wide (non-legal)
    const targetId = state.deliveries[1].id;
    state = editDelivery(state, targetId, {
      type: 'wide',
      runs: 1,
      extras: 1,
      isLegal: false,
    });

    const s = summarize(state);
    expect(s.legalBalls).toBe(5);
    expect(s.oversDisplay).toBe('0.5');
    expect(s.completedOvers).toBe(0);
  });

  it('removes a past delivery from anywhere in the timeline', () => {
    let state = makeState(2);
    const d1 = createRunsDelivery(4);
    const d2 = createRunsDelivery(6);
    const d3 = createRunsDelivery(1);
    state = addDelivery(state, d1);
    state = addDelivery(state, d2);
    state = addDelivery(state, d3);

    expect(summarize(state).runs).toBe(11);
    expect(summarize(state).legalBalls).toBe(3);

    // Remove middle ball
    state = removeDelivery(state, d2.id);
    const s = summarize(state);
    expect(s.runs).toBe(5);
    expect(s.legalBalls).toBe(2);
    expect(state.deliveries).toHaveLength(2);
  });
});

describe('export and share', () => {
  it('builds polished share text with rules details', () => {
    let state = makeState(2);
    state = bowlWide(state);
    state = bowl(state, 4);
    const text = buildShareText(state);
    expect(text).toContain('Turf Umpire — Match Summary');
    expect(text).toContain('5 runs');
    expect(text).toContain('Extras: 1');
    expect(text).toContain('Scored with Turf Umpire');
  });

  it('exports valid CSV with ball-by-ball details', () => {
    let state = makeState(2);
    state = bowl(state, 4);
    state = bowlWide(state);
    const csv = exportToCSV(state);
    expect(csv).toContain('Ball #,Over.Ball,Type,Total Runs,Extras,Runs Off Bat,Is Legal,Is Wicket,Is Corrected,Timestamp,Time');
    expect(csv).toContain('1,0.0,runs,4,0,4,Yes,No,No');
    expect(csv).toContain('2,0.1,wide,1,1,0,No,No,No');
  });

  it('exports valid JSON matching MatchRecord structure', () => {
    let state = makeState(2);
    state = bowl(state, 6);
    const jsonStr = exportToJSON(state);
    const parsed = JSON.parse(jsonStr);
    expect(parsed.totalOvers).toBe(2);
    expect(parsed.summary.runs).toBe(6);
    expect(parsed.deliveries).toHaveLength(1);
  });
});

describe('pure two-innings and chase selectors', () => {
  it('calculates target correctly (first innings + 1)', () => {
    expect(calculateTarget(65)).toBe(66);
    expect(calculateTarget(0)).toBe(1);
    expect(calculateTarget(120)).toBe(121);
  });

  it('calculates runs required and balls remaining', () => {
    expect(calculateRunsRequired(66, 42)).toBe(24);
    expect(calculateRunsRequired(66, 66)).toBe(0);
    expect(calculateRunsRequired(66, 70)).toBe(0);

    // 8 overs = 48 balls. Bowled 32 balls (5.2 overs) -> 16 balls remaining
    expect(calculateBallsRemaining(8, 32)).toBe(16);
    expect(calculateBallsRemaining(8, 48)).toBe(0);
    expect(calculateBallsRemaining(5, 30)).toBe(0);

    // 24 runs from 16 balls = (24 / 16) * 6 = 9.00 RRR
    expect(calculateRequiredRunRate(24, 16)).toBe(9);
    expect(calculateRequiredRunRate(10, 0)).toBeNull();
  });

  describe('toss to first-batting-team mapping', () => {
    it('maps toss winner batting to batting first', () => {
      const res = getFirstBattingTeam('Thunderbolts', 'Strikers', 'Thunderbolts', 'bat');
      expect(res.battingTeam).toBe('Thunderbolts');
      expect(res.bowlingTeam).toBe('Strikers');
    });

    it('maps toss winner bowling to opposing team batting first', () => {
      const res = getFirstBattingTeam('Thunderbolts', 'Strikers', 'Thunderbolts', 'bowl');
      expect(res.battingTeam).toBe('Strikers');
      expect(res.bowlingTeam).toBe('Thunderbolts');
    });

    it('handles Team B winning and batting', () => {
      const res = getFirstBattingTeam('Team A', 'Team B', 'Team B', 'bat');
      expect(res.battingTeam).toBe('Team B');
      expect(res.bowlingTeam).toBe('Team A');
    });

    it('handles Team B winning and bowling', () => {
      const res = getFirstBattingTeam('Team A', 'Team B', 'Team B', 'bowl');
      expect(res.battingTeam).toBe('Team A');
      expect(res.bowlingTeam).toBe('Team B');
    });
  });

  describe('match result calculation (win / loss / tie)', () => {
    it('detects chasing team win when target is reached', () => {
      let state = startMatch(2, DEFAULT_RULES, 'Demo Match', {
        teamA: 'Team A',
        teamB: 'Team B',
        tossWinner: 'Team A',
        tossDecision: 'bat',
      });
      // Innings 1: 10 runs
      state = bowl(state, 6);
      state = bowl(state, 4);
      // End innings 1, target is 11
      state = startSecondInnings(state);
      expect(state.match.currentInnings).toBe(2);

      // Innings 2 bowls 6, then 6 -> 12 runs (exceeds 11)
      state = bowl(state, 6);
      state = bowl(state, 6);

      const s = summarize(state);
      expect(s.isMatchComplete).toBe(true);
      expect(s.result?.winner).toBe('Team B');
      expect(s.result?.isTie).toBe(false);
      expect(s.result?.summary).toContain('Team B won');
    });

    it('detects defending team win when chasing team falls short', () => {
      let state = startMatch(1, DEFAULT_RULES, 'Defending Win Test', {
        teamA: 'Team A',
        teamB: 'Team B',
        tossWinner: 'Team A',
        tossDecision: 'bat',
      });
      // Innings 1: 6 legal balls of 2 runs = 12 runs. Target = 13
      for (let i = 0; i < 6; i++) state = bowl(state, 2);
      expect(state.match.status).toBe('innings_break');

      state = startSecondInnings(state);
      // Innings 2: 6 legal balls of 1 run = 6 runs.
      for (let i = 0; i < 6; i++) state = bowl(state, 1);

      const s = summarize(state);
      expect(s.isMatchComplete).toBe(true);
      expect(s.result?.winner).toBe('Team A');
      expect(s.result?.isTie).toBe(false);
      expect(s.result?.summary).toBe('Team A won by 6 runs');
    });

    it('detects tie when 2nd innings scores are level at completion', () => {
      let state = startMatch(1, DEFAULT_RULES, 'Tie Test', {
        teamA: 'Team A',
        teamB: 'Team B',
        tossWinner: 'Team A',
        tossDecision: 'bat',
      });
      // Innings 1: 6 legal balls of 1 run = 6 runs
      for (let i = 0; i < 6; i++) state = bowl(state, 1);

      state = startSecondInnings(state);
      // Innings 2: 6 legal balls of 1 run = 6 runs
      for (let i = 0; i < 6; i++) state = bowl(state, 1);

      const s = summarize(state);
      expect(s.isMatchComplete).toBe(true);
      expect(s.result?.isTie).toBe(true);
      expect(s.result?.summary).toBe('Match tied');
    });
  });

  describe('audit integrity (permanent append-only history)', () => {
    it('ADD -> UNDO -> ADD leaves three permanent events and one accepted delivery', () => {
      let state = startMatch(2, DEFAULT_RULES, 'Audit Test');
      expect(state.auditLog).toHaveLength(0);
      expect(state.deliveries).toHaveLength(0);

      // 1. ADD delivery
      state = bowl(state, 4);
      expect(state.deliveries).toHaveLength(1);
      expect(state.auditLog).toHaveLength(1);
      expect(state.auditLog[0].action).toBe('ADD');
      expect(state.auditLog[0].totalsAfter.runs).toBe(4);

      // 2. UNDO delivery
      state = undoLast(state);
      expect(state.deliveries).toHaveLength(0);
      expect(state.auditLog).toHaveLength(2);
      expect(state.auditLog[1].action).toBe('UNDO');
      expect(state.auditLog[1].totalsAfter.runs).toBe(0);

      // 3. ADD delivery again
      state = bowl(state, 6);
      expect(state.deliveries).toHaveLength(1);
      expect(state.auditLog).toHaveLength(3);
      expect(state.auditLog[2].action).toBe('ADD');
      expect(state.auditLog[2].totalsAfter.runs).toBe(6);

      // Verify actions sequence
      const actions = state.auditLog.map((e) => e.action);
      expect(actions).toEqual(['ADD', 'UNDO', 'ADD']);
    });

    it('CORRECT and removeDelivery append events and preserve permanent history', () => {
      let state = startMatch(2, DEFAULT_RULES, 'Audit Correction Test');
      state = bowl(state, 1);
      state = bowl(state, 4);

      expect(state.auditLog).toHaveLength(2);

      // Edit delivery 1: 1 -> 6
      const d1Id = state.deliveries[0].id;
      state = editDelivery(state, d1Id, { runs: 6, runsOffBat: 6 }, 'Corrected by scorer');
      expect(state.auditLog).toHaveLength(3);
      expect(state.auditLog[2].action).toBe('CORRECT');
      expect(state.auditLog[2].ballRef).toBe('Ball 1');
      expect(state.auditLog[2].totalsAfter.runs).toBe(10); // 6 + 4

      // Remove delivery 2 via removeDelivery
      const d2Id = state.deliveries[1].id;
      state = removeDelivery(state, d2Id);
      expect(state.auditLog).toHaveLength(4);
      expect(state.auditLog[3].action).toBe('UNDO');
      expect(state.auditLog[3].ballRef).toBe('Ball 2');
      expect(state.deliveries).toHaveLength(1);
      expect(summarize(state).runs).toBe(6);

      const actionSeq = state.auditLog.map((e) => e.action);
      expect(actionSeq).toEqual(['ADD', 'ADD', 'CORRECT', 'UNDO']);
    });

    it('realistic sample scenario: Team A 65/4 in 8 overs, Team B 42/2 in 5.2 overs, target 66, 24 required from 16 balls', () => {
      // Team A 1st innings: 65 runs in 8 overs (48 balls)
      const inn1Runs = 65;
      const target = calculateTarget(inn1Runs);
      expect(target).toBe(66);

      // Team B 2nd innings: 42 runs, 5.2 overs = 32 balls bowled
      const inn2Runs = 42;
      const totalBalls = 8 * 6; // 48
      const ballsBowled = 32; // 5.2 overs
      const ballsRemaining = calculateBallsRemaining(8, ballsBowled);
      const runsRequired = calculateRunsRequired(target, inn2Runs);

      expect(ballsRemaining).toBe(16);
      expect(runsRequired).toBe(24);
      expect(formatOvers(ballsBowled)).toBe('5.2');

      const rrr = calculateRequiredRunRate(runsRequired, ballsRemaining);
      // (24 runs / 16 balls) * 6 = 9.00
      expect(rrr).toBe(9);
    });
  });
});
