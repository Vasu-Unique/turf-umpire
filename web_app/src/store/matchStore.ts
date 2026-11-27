import { useReducer, useCallback, useEffect, useRef } from 'react';
import {
  addDelivery,
  adjustTotalOvers,
  canUndo,
  createNoBallDelivery,
  createRunsDelivery,
  createWicketDelivery,
  createWideDelivery,
  DEFAULT_RULES,
  editDelivery as editDeliveryEngine,
  endMatch as endMatchEngine,
  isEnded,
  removeDelivery as removeDeliveryEngine,
  startMatch,
  startSecondInnings as startSecondInningsEngine,
  endCurrentInnings as endCurrentInningsEngine,
  summarize,
  toMatchRecord,
  undoLast,
  type AuditEvent,
  type Delivery,
  type MatchRules,
  type MatchState,
  type MatchSummary,
  type SetupOptions,
} from '@/features/scoring/engine';
import { localStorageMatchStorage } from '@/services/storage/matchStorage';
import { localStorageHistoryStorage } from '@/services/storage/historyStorage';
import { defaultRepository } from '@/services/repository';

export type MatchStore = {
  state: MatchState | null;
  summary: MatchSummary | null;
  auditLog: AuditEvent[];
  isEnded: boolean;
  isInningsBreak: boolean;
  rules: MatchRules;
  startMatch: (
    totalOvers: number,
    rules?: MatchRules,
    matchName?: string,
    setupOptions?: SetupOptions,
  ) => void;
  startSecondInnings: () => void;
  endCurrentInnings: () => void;
  addRuns: (runs: number) => void;
  addWide: () => void;
  addNoBall: (runsOffBat?: number) => void;
  addWicket: (runsOffBat?: number) => void;
  editDelivery: (
    deliveryId: string,
    updates: Partial<Omit<Delivery, 'id' | 'auditTrail'>>,
    note?: string,
  ) => void;
  removeDelivery: (deliveryId: string) => void;
  undoLast: () => void;
  canUndo: boolean;
  adjustOvers: (totalOvers: number) => void;
  /** Mark the match ended; it stays available for the summary screen. */
  endMatch: () => void;
  /** Archive the ended match to history, then clear it (Start New Match). */
  archiveAndClear: () => void;
  /** Discard the ended match without archiving. */
  discardEndedMatch: () => void;
};

type Action =
  | {
      type: 'START';
      totalOvers: number;
      rules: MatchRules;
      matchName?: string;
      setupOptions?: SetupOptions;
    }
  | { type: 'START_SECOND_INNINGS' }
  | { type: 'END_CURRENT_INNINGS' }
  | { type: 'ADD_DELIVERY'; delivery: Delivery }
  | {
      type: 'EDIT_DELIVERY';
      deliveryId: string;
      updates: Partial<Omit<Delivery, 'id' | 'auditTrail'>>;
      note?: string;
    }
  | { type: 'REMOVE_DELIVERY'; deliveryId: string }
  | { type: 'UNDO' }
  | { type: 'ADJUST_OVERS'; totalOvers: number }
  | { type: 'END' }
  | { type: 'DISCARD' };

function reducer(state: MatchState | null, action: Action): MatchState | null {
  switch (action.type) {
    case 'START':
      return startMatch(action.totalOvers, action.rules, action.matchName, action.setupOptions);
    case 'START_SECOND_INNINGS':
      return state ? startSecondInningsEngine(state) : state;
    case 'END_CURRENT_INNINGS':
      return state ? endCurrentInningsEngine(state) : state;
    case 'ADD_DELIVERY':
      return state ? addDelivery(state, action.delivery) : state;
    case 'EDIT_DELIVERY':
      return state
        ? editDeliveryEngine(state, action.deliveryId, action.updates, action.note)
        : state;
    case 'REMOVE_DELIVERY':
      return state ? removeDeliveryEngine(state, action.deliveryId) : state;
    case 'UNDO':
      return state && canUndo(state) ? undoLast(state) : state;
    case 'ADJUST_OVERS':
      return state ? adjustTotalOvers(state, action.totalOvers) : state;
    case 'END':
      return state && !isEnded(state) ? endMatchEngine(state) : state;
    case 'DISCARD':
      return null;
    default:
      return state;
  }
}

/**
 * Centralized match state wrapping the pure engine. Persists every change to
 * the storage/repository service so a browser refresh never loses the match.
 */
export function useMatchStore(): MatchStore {
  const [state, dispatch] = useReducer(reducer, null, () =>
    localStorageMatchStorage.getActiveMatch(),
  );
  const hasHydrated = useRef(false);

  useEffect(() => {
    hasHydrated.current = true;
  }, []);

  useEffect(() => {
    if (!hasHydrated.current) return;
    if (state) {
      localStorageMatchStorage.setActiveMatch(state);
    } else {
      localStorageMatchStorage.clearActiveMatch();
    }
  }, [state]);

  const activeRules = state?.config.rules ?? DEFAULT_RULES;

  const start = useCallback(
    (
      totalOvers: number,
      customRules?: MatchRules,
      matchName?: string,
      setupOptions?: SetupOptions,
    ) => {
      const rulesToUse = customRules ?? DEFAULT_RULES;
      dispatch({ type: 'START', totalOvers, rules: rulesToUse, matchName, setupOptions });
    },
    [],
  );

  const startSecondInnings = useCallback(() => {
    dispatch({ type: 'START_SECOND_INNINGS' });
  }, []);

  const endCurrentInnings = useCallback(() => {
    dispatch({ type: 'END_CURRENT_INNINGS' });
  }, []);

  const addRuns = useCallback(
    (runs: number) => {
      if (!state) return;
      const isFreeHit = summarize(state).isNextBallFreeHit;
      dispatch({ type: 'ADD_DELIVERY', delivery: createRunsDelivery(runs, isFreeHit) });
    },
    [state],
  );

  const addWide = useCallback(() => {
    dispatch({ type: 'ADD_DELIVERY', delivery: createWideDelivery(activeRules) });
  }, [activeRules]);

  const addNoBall = useCallback(
    (runsOffBat = 0) => {
      if (!state) return;
      const isFreeHit = summarize(state).isNextBallFreeHit;
      dispatch({
        type: 'ADD_DELIVERY',
        delivery: createNoBallDelivery(activeRules, runsOffBat, isFreeHit),
      });
    },
    [activeRules, state],
  );

  const addWicket = useCallback(
    (runsOffBat = 0) => {
      if (!state) return;
      const isFreeHit = summarize(state).isNextBallFreeHit;
      dispatch({
        type: 'ADD_DELIVERY',
        delivery: createWicketDelivery(runsOffBat, true, isFreeHit),
      });
    },
    [state],
  );

  const editDelivery = useCallback(
    (
      deliveryId: string,
      updates: Partial<Omit<Delivery, 'id' | 'auditTrail'>>,
      note?: string,
    ) => {
      dispatch({ type: 'EDIT_DELIVERY', deliveryId, updates, note });
    },
    [],
  );

  const removeDelivery = useCallback((deliveryId: string) => {
    dispatch({ type: 'REMOVE_DELIVERY', deliveryId });
  }, []);

  const undo = useCallback(() => {
    dispatch({ type: 'UNDO' });
  }, []);

  const adjustOvers = useCallback((totalOvers: number) => {
    dispatch({ type: 'ADJUST_OVERS', totalOvers });
  }, []);

  const endMatch = useCallback(() => {
    dispatch({ type: 'END' });
  }, []);

  const archiveAndClear = useCallback(() => {
    const current = localStorageMatchStorage.getActiveMatch();
    if (current && isEnded(current) && current.deliveries.length > 0) {
      const record = toMatchRecord(current);
      localStorageHistoryStorage.saveRecord(record);
      defaultRepository.saveMatchRecord(record).catch(console.error);
    }
    dispatch({ type: 'DISCARD' });
  }, []);

  const discardEndedMatch = useCallback(() => {
    dispatch({ type: 'DISCARD' });
  }, []);

  return {
    state,
    summary: state ? summarize(state) : null,
    auditLog: state?.auditLog ?? [],
    isEnded: state ? isEnded(state) : false,
    isInningsBreak: state?.match?.status === 'innings_break',
    rules: activeRules,
    startMatch: start,
    startSecondInnings,
    endCurrentInnings,
    addRuns,
    addWide,
    addNoBall,
    addWicket,
    editDelivery,
    removeDelivery,
    undoLast: undo,
    canUndo: state ? canUndo(state) && !isEnded(state) : false,
    adjustOvers,
    endMatch,
    archiveAndClear,
    discardEndedMatch,
  };
}

export type { MatchState, MatchSummary };
