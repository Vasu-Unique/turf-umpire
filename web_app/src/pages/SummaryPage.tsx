import { useEffect, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'react-toastify';
import {
  CheckCheck,
  Clock,
  FileSpreadsheet,
  FileText,
  History as HistoryIcon,
  Plus,
  Printer,
  Share2,
  Trophy,
  ArrowRightLeft,
  ShieldCheck,
} from 'lucide-react';
import { AppShell } from '@/layouts/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Badge, DeliveryChip } from '@/components/ui/Badge';
import { Modal } from '@/components/ui/Modal';
import { AuditTimeline } from '@/components/ui/AuditTimeline';
import {
  buildShareText,
  exportToCSV,
  exportToJSON,
  formatMatchDate,
  formatMatchTime,
  formatOvers,
  toMatchRecord,
  type Delivery,
} from '@/features/scoring/engine';
import { useMatchStore } from '@/store/matchStore';
import { localStorageHistoryStorage } from '@/services/storage/historyStorage';
import { defaultRepository } from '@/services/repository';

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

export function SummaryPage() {
  const navigate = useNavigate();
  const {
    state,
    summary,
    auditLog,
    rules,
    archiveAndClear,
  } = useMatchStore();

  const [copied, setCopied] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<'deliveries' | 'audit'>('deliveries');
  const [inningsTab, setInningsTab] = useState<1 | 2>(1);
  const archivedRef = useRef(false);

  // Archive the finished match to history on load without clearing state
  useEffect(() => {
    if (state && !archivedRef.current) {
      archivedRef.current = true;
      const record = toMatchRecord(state);
      localStorageHistoryStorage.saveRecord(record);
      defaultRepository.saveMatchRecord(record).catch(console.error);
    }
  }, [state]);

  if (!state || !summary) {
    return (
      <AppShell title="Match Summary">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center max-w-sm mx-auto">
          <p className="text-muted text-sm">No finished match to show yet.</p>
          <Button onClick={() => navigate({ to: '/' })}>Start a Match</Button>
        </div>
      </AppShell>
    );
  }

  const { match, config } = state;
  const inn1 = match.innings[0];
  const inn2 = match.innings[1];
  const result = summary.result;
  const startedAt = config.startedAt;

  function shareText(): string {
    if (!state) return 'Turf Umpire match';
    return buildShareText(state);
  }

  async function handleShare() {
    const text = shareText();
    try {
      if (navigator.share) {
        await navigator.share({ title: 'Turf Umpire — Match Summary', text });
        return;
      }
      throw new Error('no-share');
    } catch (err) {
      if ((err as Error).name === 'AbortError') return;
      await fallbackCopy(text);
    }
  }

  async function fallbackCopy(text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      toast.success('Summary copied to clipboard');
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error('Could not share or copy the summary');
    }
  }

  function handleDownloadCSV() {
    if (!state) return;
    const csv = exportToCSV(state);
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `turf-umpire-match-summary-${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('CSV downloaded');
  }

  function handleDownloadJSON() {
    if (!state) return;
    const jsonStr = exportToJSON(state);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `turf-umpire-match-summary-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('JSON downloaded');
  }

  function handlePrint() {
    window.print();
  }

  function handleStartNewMatch() {
    archiveAndClear();
    navigate({ to: '/' });
  }

  const displayedDeliveries = inningsTab === 1 ? inn1.deliveries : inn2.deliveries;

  return (
    <AppShell
      title="Match Result"
      subtitle={config.matchName || `${match.teamA} vs ${match.teamB}`}
      actions={
        <Button
          variant="secondary"
          size="sm"
          onClick={() => navigate({ to: '/history' })}
          className="text-xs font-bold"
        >
          <HistoryIcon className="h-3.5 w-3.5 mr-1" />
          History
        </Button>
      }
    >
      <div className="flex flex-1 flex-col gap-4 max-w-xl mx-auto w-full pb-6">
        {/* Winner Banner */}
        <div className="rounded-2xl bg-forest p-5 text-white shadow-md text-center">
          <div className="inline-flex items-center gap-1.5 rounded-full bg-lime-400 px-3.5 py-1 text-xs font-black uppercase tracking-wider text-ink mb-2">
            <Trophy className="h-4 w-4" />
            <span>{result?.isTie ? 'Match Tied' : 'Match Winner'}</span>
          </div>

          <h2 className="text-2xl sm:text-3xl font-black tracking-tight text-white mt-1">
            {result?.summary || 'Match Complete'}
          </h2>

          <p className="mt-1.5 text-xs font-semibold text-white/70">
            {formatMatchDate(startedAt)} at {formatMatchTime(startedAt)} · {match.totalOvers} Overs Match
          </p>
        </div>

        {/* Both Innings Scores Side-by-Side */}
        <Card className="p-4">
          <div className="flex items-center justify-between pb-3 border-b border-line">
            <span className="text-xs font-extrabold uppercase tracking-wider text-muted">
              Scorecard Comparison
            </span>
            <span className="text-xs font-bold text-forest">
              {match.totalOvers} Overs per side
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 mt-3">
            {/* Innings 1 Card */}
            <div className="rounded-xl border border-line bg-offwhite/50 p-3 text-center">
              <span className="text-[11px] font-black uppercase text-muted block">
                1st Inn · {inn1.battingTeam}
              </span>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="text-3xl font-black text-forest">
                  {inn1.runs}
                </span>
                {rules.wicketsEnabled && (
                  <span className="text-lg font-bold text-muted">
                    /{inn1.wickets}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-muted block mt-0.5">
                {formatOvers(inn1.legalBalls)} overs
              </span>
              <span className="text-[11px] text-muted block mt-1">
                Extras: {inn1.extras}
              </span>
            </div>

            {/* Innings 2 Card */}
            <div className="rounded-xl border border-line bg-offwhite/50 p-3 text-center">
              <span className="text-[11px] font-black uppercase text-muted block">
                2nd Inn · {inn2.battingTeam}
              </span>
              <div className="mt-1 flex items-baseline justify-center gap-1">
                <span className="text-3xl font-black text-forest">
                  {inn2.runs}
                </span>
                {rules.wicketsEnabled && (
                  <span className="text-lg font-bold text-muted">
                    /{inn2.wickets}
                  </span>
                )}
              </div>
              <span className="text-xs font-bold text-muted block mt-0.5">
                {formatOvers(inn2.legalBalls)} overs
              </span>
              <span className="text-[11px] text-muted block mt-1">
                Extras: {inn2.extras}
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
            Ball-by-Ball History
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
            <span>Audit Trail ({auditLog.length})</span>
          </button>
        </div>

        {/* Deliveries Tab */}
        {activeTab === 'deliveries' && (
          <Card className="p-4">
            {/* Innings selection for deliveries */}
            <div className="flex items-center justify-between pb-3 border-b border-line flex-wrap gap-2">
              <div className="flex items-center gap-1 flex-wrap">
                <button
                  type="button"
                  onClick={() => setInningsTab(1)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-all ${
                    inningsTab === 1
                      ? 'border-forest bg-forest text-lime-400'
                      : 'border-line bg-white text-muted hover:text-ink'
                  }`}
                >
                  1st Inn: {inn1.battingTeam}
                </button>
                <button
                  type="button"
                  onClick={() => setInningsTab(2)}
                  className={`px-2.5 py-1 text-xs font-bold rounded-lg border transition-all ${
                    inningsTab === 2
                      ? 'border-forest bg-forest text-lime-400'
                      : 'border-line bg-white text-muted hover:text-ink'
                  }`}
                >
                  2nd Inn: {inn2.battingTeam}
                </button>
              </div>

              <span className="text-xs font-bold text-muted ml-auto">
                {displayedDeliveries.length} balls
              </span>
            </div>

            <ol className="mt-3 space-y-1.5 max-h-64 overflow-y-auto pr-1">
              {displayedDeliveries.length === 0 ? (
                <li className="py-4 text-center text-xs text-muted">No deliveries recorded</li>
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

        {/* Audit Tab */}
        {activeTab === 'audit' && (
          <AuditTimeline events={auditLog} />
        )}

        {/* Export & Sharing Strip */}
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

        {/* Primary Action Buttons */}
        <div className="mt-2 space-y-2 pt-2">
          <Button
            size="lg"
            fullWidth
            onClick={handleStartNewMatch}
            className="h-14 text-base font-black active:scale-95 transition-all shadow-md"
          >
            <Plus className="h-5 w-5 mr-1" />
            Start New Match
          </Button>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => navigate({ to: '/history' })}
            className="h-12 text-sm font-bold active:scale-95 transition-all"
          >
            <HistoryIcon className="h-4 w-4 mr-1" />
            View Match History
          </Button>
        </div>
      </div>
    </AppShell>
  );
}
