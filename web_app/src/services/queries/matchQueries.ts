import {
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import type {
  MatchRecord,
  MatchRules,
  MatchState,
} from '@/features/scoring/engine';
import { defaultRepository } from '@/services/repository';
import type { MatchFilter } from '@/services/repository/types';

export const QUERY_KEYS = {
  activeMatch: ['match', 'active'] as const,
  history: (filters?: MatchFilter) => ['match', 'history', filters ?? {}] as const,
  matchDetail: (id: string) => ['match', 'detail', id] as const,
  rules: ['rules'] as const,
  events: (matchId?: string) => ['events', matchId ?? 'all'] as const,
};

/** Query hook to fetch the active match in progress */
export function useActiveMatchQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.activeMatch,
    queryFn: () => defaultRepository.getActiveMatch(),
    staleTime: 1000 * 30, // 30s
  });
}

/** Query hook to fetch match history with optional filtering */
export function useHistoryMatchesQuery(filters?: MatchFilter) {
  return useQuery({
    queryKey: QUERY_KEYS.history(filters),
    queryFn: () => defaultRepository.getHistory(filters),
  });
}

/** Query hook to fetch a specific match record by id */
export function useMatchDetailQuery(id: string) {
  return useQuery({
    queryKey: QUERY_KEYS.matchDetail(id),
    queryFn: () => defaultRepository.getMatchById(id),
    enabled: Boolean(id),
  });
}

/** Query hook to fetch currently active match rules */
export function useRulesQuery() {
  return useQuery({
    queryKey: QUERY_KEYS.rules,
    queryFn: () => defaultRepository.getRules(),
    staleTime: 1000 * 60 * 5,
  });
}

/** Mutation to persist the active match */
export function useSaveActiveMatchMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (state: MatchState) => defaultRepository.saveActiveMatch(state),
    onSuccess: (_, state) => {
      queryClient.setQueryData(QUERY_KEYS.activeMatch, state);
    },
  });
}

/** Mutation to clear the active match */
export function useClearActiveMatchMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => defaultRepository.clearActiveMatch(),
    onSuccess: () => {
      queryClient.setQueryData(QUERY_KEYS.activeMatch, null);
    },
  });
}

/** Mutation to archive a completed match */
export function useSaveMatchRecordMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (record: MatchRecord) => defaultRepository.saveMatchRecord(record),
    onSuccess: (_, record) => {
      queryClient.setQueryData(QUERY_KEYS.matchDetail(record.id), record);
      queryClient.invalidateQueries({ queryKey: ['match', 'history'] });
    },
  });
}

/** Mutation to update a match record (e.g. after delivery correction in history) */
export function useUpdateMatchRecordMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (record: MatchRecord) => defaultRepository.updateMatchRecord(record),
    onMutate: async (newRecord) => {
      await queryClient.cancelQueries({ queryKey: QUERY_KEYS.matchDetail(newRecord.id) });
      const previous = queryClient.getQueryData<MatchRecord>(QUERY_KEYS.matchDetail(newRecord.id));
      queryClient.setQueryData(QUERY_KEYS.matchDetail(newRecord.id), newRecord);
      return { previous };
    },
    onError: (_, newRecord, context) => {
      if (context?.previous) {
        queryClient.setQueryData(QUERY_KEYS.matchDetail(newRecord.id), context.previous);
      }
    },
    onSettled: (_, __, newRecord) => {
      queryClient.invalidateQueries({ queryKey: QUERY_KEYS.matchDetail(newRecord.id) });
      queryClient.invalidateQueries({ queryKey: ['match', 'history'] });
    },
  });
}

/** Mutation to delete a match record with optimistic removal */
export function useDeleteMatchRecordMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (id: string) => defaultRepository.deleteMatchRecord(id),
    onMutate: async (id) => {
      await queryClient.cancelQueries({ queryKey: ['match', 'history'] });
      // Optimistic update for all history queries
      queryClient.setQueriesData<MatchRecord[]>({ queryKey: ['match', 'history'] }, (old) => {
        return old ? old.filter((m) => m.id !== id) : [];
      });
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: ['match', 'history'] });
    },
  });
}

/** Mutation to update global match rules */
export function useUpdateRulesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (rules: MatchRules) => defaultRepository.saveRules(rules),
    onSuccess: (_, rules) => {
      queryClient.setQueryData(QUERY_KEYS.rules, rules);
    },
  });
}

/** Mutation to reset rules to turf defaults */
export function useResetRulesMutation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => defaultRepository.resetRules(),
    onSuccess: (rules) => {
      queryClient.setQueryData(QUERY_KEYS.rules, rules);
    },
  });
}
