import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'react-toastify';
import {
  CalendarDays,
  Clock,
  Eye,
  FileSpreadsheet,
  FileText,
  Play,
  Trash2,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/modals';
import {
  exportToCSV,
  exportToJSON,
  formatMatchDate,
  formatMatchTime,
  type MatchRecord,
} from '@/features/scoring/engine';
import {
  useActiveMatchQuery,
  useDeleteMatchRecordMutation,
  useHistoryMatchesQuery,
} from '@/services/queries/matchQueries';

export function AdminMatchesTab() {
  const navigate = useNavigate();
  const { data: activeMatch } = useActiveMatchQuery();
  const { data: history = [], isLoading } = useHistoryMatchesQuery();
  const deleteMutation = useDeleteMatchRecordMutation();

  const [matchToDelete, setMatchToDelete] = useState<MatchRecord | null>(null);

  function handleDownloadCSV(record: MatchRecord) {
    const csv = exportToCSV(record);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `turf-umpire-match-${record.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV downloaded');
  }

  function handleDownloadJSON(record: MatchRecord) {
    const jsonStr = exportToJSON(record);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `turf-umpire-match-${record.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('JSON downloaded');
  }

  function confirmDelete() {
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
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-extrabold text-ink">Match Records Management</h2>
        <p className="text-xs text-muted">
          Review past matches, inspect ball-by-ball delivery timelines, and export or delete match data.
        </p>
      </div>

      {/* Active match banner if exists */}
      {activeMatch && (
        <div className="flex items-center justify-between rounded-2xl border-2 border-forest/30 bg-forest p-4 text-white">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-lime-400/20 px-2.5 py-0.5 text-[10px] font-extrabold uppercase text-lime-400">
              <span className="h-1.5 w-1.5 rounded-full bg-lime-400 animate-ping" />
              Live Match in Progress
            </span>
            <p className="mt-1 text-base font-extrabold text-white">
              {activeMatch.config.matchName || 'Active Innings'} — {activeMatch.config.totalOvers} Overs
            </p>
            <p className="text-xs text-white/70">
              {activeMatch.deliveries.length} deliveries bowled · Started {formatMatchTime(activeMatch.config.startedAt)}
            </p>
          </div>
          <Button
            size="sm"
            onClick={() => navigate({ to: '/match' })}
            className="border-0 bg-lime-400 text-ink hover:bg-lime-500"
          >
            <Play className="h-4 w-4 fill-current" />
            Resume Scoring
          </Button>
        </div>
      )}

      {/* History list */}
      <div className="space-y-3">
        {isLoading ? (
          <div className="py-12 text-center text-sm text-muted">Loading matches…</div>
        ) : history.length === 0 ? (
          <Card>
            <div className="flex flex-col items-center gap-2 py-8 text-center">
              <CalendarDays className="h-8 w-8 text-muted" />
              <p className="text-sm font-bold text-ink">No matches found in storage</p>
            </div>
          </Card>
        ) : (
          history.map((record) => (
            <Card key={record.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-extrabold text-ink">
                    {record.matchName || `Match ${record.id.slice(0, 8)}`}
                  </h4>
                  <Badge variant={record.status === 'completed' ? 'forest' : 'warning'}>
                    {record.status === 'completed' ? 'Completed' : 'Ended Early'}
                  </Badge>
                </div>
                <p className="mt-1 flex items-center gap-1.5 text-xs text-muted">
                  <Clock className="h-3.5 w-3.5" />
                  {formatMatchDate(record.startedAt)} at {formatMatchTime(record.startedAt)}
                </p>
                <p className="mt-1 text-xs text-muted">
                  <span className="font-bold text-forest">
                    {record.summary.runs}
                    {record.rules.wicketsEnabled ? `/${record.summary.wickets}` : ''} runs
                  </span>{' '}
                  in {record.summary.oversDisplay} overs ({record.summary.legalBalls} legal balls, {record.summary.extras} extras)
                </p>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={() => navigate({ to: '/history/$matchId', params: { matchId: record.id } })}
                  className="text-xs"
                >
                  <Eye className="h-3.5 w-3.5" />
                  View Details
                </Button>
                <button
                  type="button"
                  title="Download CSV"
                  onClick={() => handleDownloadCSV(record)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-muted hover:border-forest hover:text-forest transition-colors"
                >
                  <FileSpreadsheet className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Download JSON"
                  onClick={() => handleDownloadJSON(record)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-muted hover:border-forest hover:text-forest transition-colors"
                >
                  <FileText className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  title="Delete Match"
                  onClick={() => setMatchToDelete(record)}
                  className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-red-500 hover:border-red-500 hover:bg-red-50 transition-colors"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </Card>
          ))
        )}
      </div>

      <ConfirmModal
        open={Boolean(matchToDelete)}
        title="Delete Match Record?"
        message={`This will permanently remove match "${matchToDelete?.matchName || matchToDelete?.id}" from storage.`}
        confirmLabel="Delete Match"
        onConfirm={confirmDelete}
        onClose={() => setMatchToDelete(null)}
      />
    </div>
  );
}
