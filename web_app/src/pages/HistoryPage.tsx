import { useMemo, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'react-toastify';
import {
  CalendarDays,
  Clock,
  Plus,
  Search,
  Sliders,
  Trash2,
} from 'lucide-react';
import { AppShell } from '@/layouts/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/modals';
import {
  formatMatchDate,
  formatMatchTime,
  formatOvers,
  type MatchRecord,
} from '@/features/scoring/engine';
import {
  useDeleteMatchRecordMutation,
  useHistoryMatchesQuery,
} from '@/services/queries/matchQueries';

export function HistoryPage() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState<'all' | 'completed' | 'ended-early'>('all');
  const [dateRange, setDateRange] = useState<'all' | 'today' | 'week'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [matchToDelete, setMatchToDelete] = useState<MatchRecord | null>(null);

  function handleDateFilterClick(range: 'today' | 'week') {
    setDateRange((prev) => (prev === range ? 'all' : range));
  }

  const filterParams = useMemo(
    () => ({
      status: statusFilter,
      dateRange,
      searchQuery,
    }),
    [statusFilter, dateRange, searchQuery],
  );

  const { data: records = [], isLoading } = useHistoryMatchesQuery(filterParams);
  const deleteMutation = useDeleteMatchRecordMutation();

  function handleDeleteConfirm() {
    if (!matchToDelete) return;
    deleteMutation.mutate(matchToDelete.id, {
      onSuccess: () => {
        toast.success('Match deleted');
        setMatchToDelete(null);
      },
      onError: () => {
        toast.error('Could not delete match');
      },
    });
  }

  return (
    <AppShell
      title="Match History"
      subtitle={`${records.length} recorded match${records.length === 1 ? '' : 'es'}`}
      actions={
        <button
          type="button"
          onClick={() => navigate({ to: '/admin' })}
          className="flex items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 py-1.5 text-xs font-bold text-forest hover:bg-offwhite active:scale-95 transition-transform"
        >
          <Sliders className="h-3.5 w-3.5" />
          <span>Admin</span>
        </button>
      }
    >
      <div className="flex flex-1 flex-col gap-3">
        {/* Search and Filters */}
        <div className="space-y-2">
          <div className="relative">
            <Search className="absolute left-3 top-3 h-4 w-4 text-muted" />
            <input
              type="text"
              placeholder="Search matches by name or score…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-10 w-full rounded-xl border border-line bg-white pl-9 pr-3 text-xs font-medium text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
            />
          </div>

          <div className="space-y-2.5 pt-1">
            {/* Match Status Group */}
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted mb-1 block">
                Match Status
              </span>
              <div className="flex items-center gap-1.5 w-full">
                {(
                  [
                    { key: 'all', label: 'All' },
                    { key: 'completed', label: 'Completed' },
                    { key: 'ended-early', label: 'Ended Early' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setStatusFilter(item.key)}
                    className={`h-9 flex-1 rounded-xl border flex items-center justify-center px-2 text-xs whitespace-nowrap transition-all active:scale-95 ${
                      statusFilter === item.key
                        ? 'bg-forest text-lime-400 border-forest font-extrabold shadow-2xs'
                        : 'border-line bg-white text-muted hover:text-ink font-bold'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Date Group */}
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-muted mb-1 block">
                Date
              </span>
              <div className="flex items-center gap-1.5 w-full">
                {(
                  [
                    { key: 'today', label: 'Today' },
                    { key: 'week', label: 'This Week' },
                  ] as const
                ).map((item) => (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => handleDateFilterClick(item.key)}
                    className={`h-9 flex-1 rounded-xl border flex items-center justify-center px-2 text-xs whitespace-nowrap transition-all active:scale-95 ${
                      dateRange === item.key
                        ? 'bg-forest text-lime-400 border-forest font-extrabold shadow-2xs'
                        : 'border-line bg-white text-muted hover:text-ink font-bold'
                    }`}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Matches list */}
        {isLoading ? (
          <div className="py-12 text-center text-sm text-muted">Loading matches…</div>
        ) : records.length === 0 ? (
          <Card className="my-auto">
            <div className="flex flex-col items-center justify-center gap-2 py-12 text-center">
              <CalendarDays className="h-10 w-10 text-muted/80" />
              <p className="text-sm font-extrabold text-ink">No matches found</p>
              <p className="max-w-64 text-xs text-muted">
                {searchQuery || statusFilter !== 'all' || dateRange !== 'all'
                  ? 'Try adjusting your search or filters.'
                  : 'Finish a match and it will appear here automatically.'}
              </p>
            </div>
          </Card>
        ) : (
          records.map((record) => (
            <HistoryCard
              key={record.id}
              record={record}
              onClick={() => navigate({ to: '/history/$matchId', params: { matchId: record.id } })}
              onDelete={(e) => {
                e.stopPropagation();
                setMatchToDelete(record);
              }}
            />
          ))
        )}

        <div className="mt-auto pt-3 pb-1">
          <Button size="lg" fullWidth onClick={() => navigate({ to: '/' })}>
            <Plus className="h-5 w-5 mr-1" />
            New Match
          </Button>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(matchToDelete)}
        title="Delete Match?"
        message="Are you sure you want to permanently delete this match record?"
        confirmLabel="Delete Match"
        onConfirm={handleDeleteConfirm}
        onClose={() => setMatchToDelete(null)}
      />
    </AppShell>
  );
}

function HistoryCard({
  record,
  onClick,
  onDelete,
}: {
  record: MatchRecord;
  onClick: () => void;
  onDelete: (e: React.MouseEvent) => void;
}) {
  const ended = new Date(record.finishedAt);
  const teamA = record.match?.teamA || record.summary?.teamA || 'Team A';
  const teamB = record.match?.teamB || record.summary?.teamB || 'Team B';
  const inn1Team = record.match?.innings?.[0]?.battingTeam || teamA;
  const inn2Team = record.match?.innings?.[1]?.battingTeam || (inn1Team === teamA ? teamB : teamA);

  const inn1Runs = record.summary?.innings1Runs ?? record.match?.innings?.[0]?.runs ?? record.summary.runs;
  const inn1Wickets = record.summary?.innings1Wickets ?? record.match?.innings?.[0]?.wickets ?? record.summary.wickets;
  const inn1Overs = record.summary?.innings1Overs ?? (record.match?.innings?.[0] ? formatOvers(record.match.innings[0].legalBalls) : record.summary.oversDisplay);

  const inn2Runs = record.summary?.innings2Runs ?? record.match?.innings?.[1]?.runs;
  const inn2Wickets = record.summary?.innings2Wickets ?? record.match?.innings?.[1]?.wickets;
  const inn2Overs = record.summary?.innings2Overs ?? (record.match?.innings?.[1] ? formatOvers(record.match.innings[1].legalBalls) : undefined);

  const result = record.summary?.resultSummary || record.match?.result?.summary || (record.status === 'completed' ? 'Match completed' : 'Ended early');
  const corrections = record.summary?.correctionsCount ?? (record.auditLog ? record.auditLog.filter((a) => a.action === 'CORRECT' || a.action === 'UNDO').length : 0);

  return (
    <Card
      onClick={onClick}
      className="cursor-pointer p-4 transition-all hover:border-forest/50 active:scale-[0.99] shadow-xs"
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          {/* Date & Time */}
          <div className="flex items-center gap-1.5 text-[11px] font-bold text-muted">
            <Clock className="h-3 w-3" />
            <span>{formatMatchDate(ended.getTime())} at {formatMatchTime(ended.getTime())}</span>
            <span>·</span>
            <span>{record.totalOvers} Overs</span>
          </div>

          {/* Teams Header: Team A vs Team B */}
          <h3 className="mt-1 truncate text-base font-black text-ink">
            {teamA} vs {teamB}
          </h3>

          {/* Both scores side-by-side matching batting order */}
          <div className="mt-2 grid grid-cols-2 gap-2 text-xs">
            <div className="rounded-lg bg-offwhite px-2.5 py-1.5 border border-line/60">
              <span className="font-bold text-muted block text-[10px] truncate">{inn1Team} (1st Inn)</span>
              <span className="font-extrabold text-forest text-sm">
                {inn1Runs}{record.rules.wicketsEnabled ? `/${inn1Wickets}` : ''}
                <span className="text-muted font-normal text-xs ml-1">({inn1Overs} ov)</span>
              </span>
            </div>

            <div className="rounded-lg bg-offwhite px-2.5 py-1.5 border border-line/60">
              <span className="font-bold text-muted block text-[10px] truncate">{inn2Team} (2nd Inn)</span>
              <span className="font-extrabold text-forest text-sm">
                {inn2Runs !== undefined ? (
                  <>
                    {inn2Runs}{record.rules.wicketsEnabled ? `/${inn2Wickets}` : ''}
                    <span className="text-muted font-normal text-xs ml-1">({inn2Overs} ov)</span>
                  </>
                ) : (
                  <span className="text-muted font-normal">Did not bat</span>
                )}
              </span>
            </div>
          </div>

          {/* Result & Corrections pill */}
          <div className="mt-3 flex items-center justify-between flex-wrap gap-1">
            <span className="text-xs font-black text-forest truncate">
              🏆 {result}
            </span>

            <div className="flex items-center gap-1.5">
              <span className="rounded-md bg-blue-50 border border-blue-200 px-1.5 py-0.5 text-[10px] font-extrabold text-blue-700">
                {corrections} correction{corrections === 1 ? '' : 's'}
              </span>

              <Badge variant={record.status === 'completed' ? 'forest' : 'warning'}>
                {record.status === 'completed' ? 'Complete' : 'Ended Early'}
              </Badge>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onDelete}
          title="Delete Match Record"
          aria-label={`Delete match between ${teamA} and ${teamB}`}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-white text-muted hover:border-red-400 hover:text-red-600 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </Card>
  );
}
