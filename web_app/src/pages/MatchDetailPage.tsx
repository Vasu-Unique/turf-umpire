import { useMemo, useState } from 'react';
import { useNavigate, useParams } from '@tanstack/react-router';
import { toast } from 'react-toastify';
import {
  ArrowLeft,
  CheckCheck,
  FileSpreadsheet,
  FileText,
  Printer,
  Share2,
  Shield,
  Trash2,
  Trophy,
  ShieldCheck,
  Clock,
} from 'lucide-react';
import { AppShell } from '@/layouts/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge, DeliveryChip } from '@/components/ui/Badge';
import { ConfirmModal } from '@/components/ui/modals';
import { AuditTimeline } from '@/components/ui/AuditTimeline';
import {
  buildShareText,
  exportToCSV,
  exportToJSON,
  formatMatchDate,
  formatMatchTime,
  formatOvers,
  type Delivery,
  type MatchRecord,
} from '@/features/scoring/engine';
import {
  useDeleteMatchRecordMutation,
  useMatchDetailQuery,
} from '@/services/queries/matchQueries';

function chipLabel(d: Delivery): string {
  if (d.isWicket) return 'W';
  if (d.type === 'wide') return 'WD';
  if (d.type === 'no-ball') return 'NB';
  if (d.type === 'bye') return `B${d.runs}`;
  if (d.type === 'leg-bye') return `LB${d.runs}`;
  if (d.type === 'overthrow') return `OT${d.runs}`;
  return d.runs === 0 ? '0' : String(d.runs);
}

function chipVariant(d: Delivery): 'dot' | 'runs' | 'boundary' | 'extra' | 'wicket' {
  if (d.isWicket) return 'wicket';
  if (d.type === 'wide' || d.type === 'no-ball' || d.type === 'bye' || d.type === 'leg-bye' || d.type === 'overthrow') {
    return 'extra';
  }
  if (d.runs === 0) return 'dot';
  if (d.runs >= 4) return 'boundary';
  return 'runs';
}

export function MatchDetailPage() {
  const params = useParams({ strict: false }) as { matchId?: string };
  const matchId = params.matchId || '';
  const navigate = useNavigate();

  const { data: match, isLoading } = useMatchDetailQuery(matchId);
  const deleteMutation = useDeleteMatchRecordMutation();

  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [activeTab, setActiveTab] = useState<'deliveries' | 'audit'>('deliveries');
  const [inningsTab, setInningsTab] = useState<1 | 2>(1);

  if (isLoading) {
    return (
      <AppShell title="Match Details">
        <div className="py-12 text-center text-sm text-muted">Loading match record…</div>
      </AppShell>
    );
  }

  if (!match) {
    return (
      <AppShell title="Match Not Found">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center max-w-sm mx-auto">
          <p className="text-muted text-sm">Could not find the requested match.</p>
          <Button onClick={() => navigate({ to: '/history' })}>Back to History</Button>
        </div>
      </AppShell>
    );
  }

  const teamA = match.match?.teamA || match.summary?.teamA || 'Team A';
  const teamB = match.match?.teamB || match.summary?.teamB || 'Team B';
  const inn1 = match.match?.innings?.[0];
  const inn2 = match.match?.innings?.[1];

  const inn1Team = inn1?.battingTeam || teamA;
  const inn2Team = inn2?.battingTeam || (inn1Team === teamA ? teamB : teamA);

  const inn1Runs = match.summary?.innings1Runs ?? inn1?.runs ?? match.summary.runs;
  const inn1Wickets = match.summary?.innings1Wickets ?? inn1?.wickets ?? match.summary.wickets;
  const inn1Overs = match.summary?.innings1Overs ?? (inn1 ? formatOvers(inn1.legalBalls) : match.summary.oversDisplay);

  const inn2Runs = match.summary?.innings2Runs ?? inn2?.runs;
  const inn2Wickets = match.summary?.innings2Wickets ?? inn2?.wickets;
  const inn2Overs = match.summary?.innings2Overs ?? (inn2 ? formatOvers(inn2.legalBalls) : undefined);

  const result = match.summary?.resultSummary || match.match?.result?.summary || 'Completed';
  const auditEvents = match.auditLog || [];

  async function handleShare() {
    if (!match) return;
    const text = buildShareText(match);
    try {
      if (navigator.share) {
        await navigator.share({ title: `Turf Umpire — ${teamA} vs ${teamB}`, text });
        return;
      }
      throw new Error('no-share');
    } catch {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Match summary copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    }
  }

  function handleDownloadCSV() {
    if (!match) return;
    const csv = exportToCSV(match);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `turf-umpire-match-${match.id}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV downloaded');
  }

  function handleDownloadJSON() {
    if (!match) return;
    const jsonStr = exportToJSON(match);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `turf-umpire-match-${match.id}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('JSON downloaded');
  }

  function handlePrint() {
    window.print();
  }

  function handleDelete() {
    if (!match) return;
    deleteMutation.mutate(match.id, {
      onSuccess: () => {
        toast.success('Match deleted from history');
        navigate({ to: '/history' });
      },
    });
  }

  const displayedDeliveries = inningsTab === 1
    ? (inn1?.deliveries || match.deliveries)
    : (inn2?.deliveries || []);

  return (
    <AppShell
      title={
        <span className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => navigate({ to: '/history' })}
            className="flex h-7 w-7 items-center justify-center rounded-lg border border-line bg-white text-forest hover:bg-offwhite transition-colors"
            aria-label="Back to match history"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>
          <span className="truncate">{teamA} vs {teamB}</span>
        </span>
      }
      actions={
        <button
          type="button"
          onClick={() => setDeleteModalOpen(true)}
          className="flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-white text-red-500 hover:bg-red-50 transition-colors"
          title="Delete Match from History"
          aria-label="Delete match"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      }
    >
      <div className="flex flex-1 flex-col gap-4 max-w-xl mx-auto w-full pb-6">
        {/* Winner Banner */}
        <div className="rounded-2xl bg-forest p-5 text-white shadow-md text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-lime-400 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-ink mb-2">
            <Trophy className="h-4 w-4" />
            <span>Match Result</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
            {result}
          </h2>

          <p className="mt-1.5 text-xs font-semibold text-white/70">
            {formatMatchDate(match.startedAt)} · {match.totalOvers} Overs · Scored with Permanent Audit Trail
          </p>
        </div>

        {/* Scorecard Side-by-Side */}
        <Card className="p-4">
          <div className="flex items-center justify-between pb-3 border-b border-line">
            <span className="text-xs font-extrabold uppercase tracking-wider text-muted">
              Innings Comparison
            </span>
            <span className="text-xs font-bold text-forest">
              {match.totalOvers} Overs Match
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            <div className="rounded-xl border border-line bg-offwhite/50 p-3 text-center">
              <span className="text-[11px] font-black uppercase text-muted block truncate">
                1st Inn · {inn1Team}
              </span>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="text-3xl font-black text-forest">
                  {inn1Runs}
                </span>
                {match.rules.wicketsEnabled && (
                  <span className="text-lg font-bold text-muted">
                    /{inn1Wickets}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-muted block mt-0.5">
                {inn1Overs} overs
              </span>
            </div>

            <div className="rounded-xl border border-line bg-offwhite/50 p-3 text-center">
              <span className="text-[11px] font-black uppercase text-muted block truncate">
                2nd Inn · {inn2Team}
              </span>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="text-3xl font-black text-forest">
                  {inn2Runs !== undefined ? inn2Runs : '—'}
                </span>
                {match.rules.wicketsEnabled && inn2Runs !== undefined && (
                  <span className="text-lg font-bold text-muted">
                    /{inn2Wickets}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-muted block mt-0.5">
                {inn2Overs ? `${inn2Overs} overs` : 'Did not bat'}
              </span>
            </div>
          </div>
        </Card>

        {/* View Switcher: Deliveries vs Permanent Audit Trail */}
        <div className="flex items-center gap-1 bg-offwhite p-1 rounded-xl border border-line">
          <button
            type="button"
            onClick={() => setActiveTab('deliveries')}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all ${
              activeTab === 'deliveries'
                ? 'bg-forest text-lime-400 shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            Ball-by-Ball Timeline
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('audit')}
            className={`flex-1 py-2 text-xs font-extrabold rounded-lg transition-all flex items-center justify-center gap-1 ${
              activeTab === 'audit'
                ? 'bg-forest text-lime-400 shadow-xs'
                : 'text-muted hover:text-ink'
            }`}
          >
            <ShieldCheck className="h-3.5 w-3.5" />
            <span>Audit History ({auditEvents.length})</span>
          </button>
        </div>

        {/* Tab 1: Ball-by-ball deliveries */}
        {activeTab === 'deliveries' && (
          <Card className="p-4">
            <div className="flex items-center justify-between pb-3 border-b border-line">
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => setInningsTab(1)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all ${
                    inningsTab === 1
                      ? 'border-forest bg-forest text-lime-400'
                      : 'border-line bg-white text-muted hover:text-ink'
                  }`}
                >
                  1st Inn: {inn1Team}
                </button>
                <button
                  type="button"
                  onClick={() => setInningsTab(2)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg border transition-all ${
                    inningsTab === 2
                      ? 'border-forest bg-forest text-lime-400'
                      : 'border-line bg-white text-muted hover:text-ink'
                  }`}
                >
                  2nd Inn: {inn2Team}
                </button>
              </div>

              <span className="text-xs font-bold text-muted ml-auto">
                {displayedDeliveries.length} balls
              </span>
            </div>

            <ol className="mt-3 space-y-1.5 max-h-72 overflow-y-auto pr-1">
              {displayedDeliveries.length === 0 ? (
                <li className="py-6 text-center text-xs text-muted">No balls recorded for this innings</li>
              ) : (
                displayedDeliveries.map((d, i) => {
                  const legalBefore = displayedDeliveries.slice(0, i).filter((x) => x.isLegal).length;
                  const over = d.isLegal
                    ? `Over ${Math.floor(legalBefore / 6)}.${(legalBefore % 6) + 1}`
                    : `Over ${Math.floor(legalBefore / 6)}.${legalBefore % 6} (Extra)`;
                  return (
                    <li
                      key={d.id}
                      className="flex items-center justify-between rounded-lg px-2.5 py-1.5 transition-colors odd:bg-offwhite"
                    >
                      <span className="flex items-center gap-2.5">
                        <DeliveryChip label={chipLabel(d)} variant={chipVariant(d)} />
                        <span className="text-xs font-bold text-ink">
                          {d.type === 'wide'
                            ? 'Wide'
                            : d.type === 'no-ball'
                            ? 'No Ball'
                            : d.type === 'wicket'
                            ? 'Wicket'
                            : `${d.runs} run${d.runs === 1 ? '' : 's'}`}
                          {d.isCorrected && (
                            <span className="ml-2 inline-flex items-center rounded bg-blue-100 px-1 py-0.2 text-[9px] font-extrabold uppercase text-blue-800">
                              Corrected
                            </span>
                          )}
                        </span>
                      </span>
                      <span className="text-xs font-semibold text-muted">
                        {over}
                      </span>
                    </li>
                  );
                })
              )}
            </ol>
          </Card>
        )}

        {/* Tab 2: Permanent Read-Only Audit History Timeline */}
        {activeTab === 'audit' && (
          <AuditTimeline events={auditEvents} />
        )}

        {/* Export & Actions Strip */}
        <div className="grid grid-cols-4 gap-2">
          <Button variant="secondary" size="sm" onClick={handleShare} className="text-xs h-11 font-bold">
            {copied ? <CheckCheck className="h-4 w-4 mr-1 text-forest" /> : <Share2 className="h-4 w-4 mr-1 text-forest" />}
            <span>Share</span>
          </Button>

          <Button variant="secondary" size="sm" onClick={handleDownloadCSV} className="text-xs h-11 font-bold">
            <FileSpreadsheet className="h-4 w-4 mr-1 text-forest" />
            <span>CSV</span>
          </Button>

          <Button variant="secondary" size="sm" onClick={handleDownloadJSON} className="text-xs h-11 font-bold">
            <FileText className="h-4 w-4 mr-1 text-forest" />
            <span>JSON</span>
          </Button>

          <Button variant="secondary" size="sm" onClick={handlePrint} className="text-xs h-11 font-bold">
            <Printer className="h-4 w-4 mr-1 text-forest" />
            <span>Print</span>
          </Button>
        </div>
      </div>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        open={deleteModalOpen}
        title="Delete Match Record?"
        message="Are you sure you want to delete this match record from history?"
        confirmLabel="Delete Match"
        onConfirm={handleDelete}
        onClose={() => setDeleteModalOpen(false)}
      />
    </AppShell>
  );
}
