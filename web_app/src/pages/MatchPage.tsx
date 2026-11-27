import { useEffect, useRef, useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'react-toastify';
import {
  Ban,
  CircleDot,
  History as HistoryIcon,
  RotateCcw,
  Settings2,
  TrendingUp,
  Flame,
  ListOrdered,
  Clock,
  ArrowRightLeft,
  Sliders,
  Target,
  Trophy,
  X,
  Smartphone,
} from 'lucide-react';
import { AppShell } from '@/layouts/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { IconButton } from '@/components/ui/IconButton';
import { Modal } from '@/components/ui/Modal';
import { AdjustOversModal, ConfirmModal } from '@/components/ui/modals';
import { DeliveryReviewModal } from '@/components/ui/DeliveryReviewModal';
import { ChaseCard } from '@/components/ui/ChaseCard';
import { CurrentOverStrip } from '@/components/ui/CurrentOverStrip';
import { InningsBreakView } from '@/components/ui/InningsBreakView';
import { AuditTimeline } from '@/components/ui/AuditTimeline';
import { InstallAppModal } from '@/components/ui/InstallAppModal';
import { usePwaInstall } from '@/pwa/usePwaInstall';
import {
  minAllowedOvers,
  type Delivery,
  type DeliveryType,
} from '@/features/scoring/engine';
import { useMatchStore } from '@/store/matchStore';
import { cn } from '@/lib/utils/cn';

const UNDO_COOLDOWN_MS = 700;

function ScoreCountUp({ value }: { value: number }) {
  const [display, setDisplay] = useState(value);
  const prev = useRef(value);
  const raf = useRef<number | null>(null);

  useEffect(() => {
    if (prev.current === value) return;
    const from = prev.current;
    prev.current = value;
    const start = performance.now();
    const duration = Math.min(450, 150 + Math.abs(value - from) * 60);
    const tick = (t: number) => {
      const p = Math.min(1, (t - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      setDisplay(Math.round(from + (value - from) * eased));
      if (p < 1) raf.current = requestAnimationFrame(tick);
    };
    raf.current = requestAnimationFrame(tick);
    return () => {
      if (raf.current) cancelAnimationFrame(raf.current);
    };
  }, [value]);

  return <span>{display}</span>;
}

export function MatchPage() {
  const navigate = useNavigate();
  const {
    state,
    summary,
    auditLog,
    isEnded,
    isInningsBreak,
    rules,
    startSecondInnings,
    endCurrentInnings,
    addRuns,
    addWide,
    addNoBall,
    addWicket,
    editDelivery,
    removeDelivery,
    undoLast,
    canUndo,
    adjustOvers,
    endMatch,
  } = useMatchStore();

  const [undoLocked, setUndoLocked] = useState(false);
  const undoTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [extraLocked, setExtraLocked] = useState(false);
  const extraTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [adjustOpen, setAdjustOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [auditOpen, setAuditOpen] = useState(false);
  const [optionsOpen, setOptionsOpen] = useState(false);
  const [installOpen, setInstallOpen] = useState(false);
  const { isStandalone, isInstalled, canPromptNative, promptInstall } = usePwaInstall();

  // Over-change feedback toast
  const prevCompletedOvers = useRef(summary?.completedOvers ?? 0);
  useEffect(() => {
    if (!summary || !state) return;
    if (summary.completedOvers > prevCompletedOvers.current && summary.completedOvers < state.match.totalOvers && !summary.isComplete) {
      toast.info(`Over ${summary.completedOvers} complete · ${summary.runs} runs total`, { autoClose: 1800 });
    }
    prevCompletedOvers.current = summary.completedOvers;
  }, [summary?.completedOvers, summary?.runs, summary?.isComplete, state?.match?.totalOvers, summary, state]);

  // Innings break transition toast
  const prevStatus = useRef(state?.match?.status);
  useEffect(() => {
    if (!state || !summary) return;
    if (prevStatus.current === 'innings1' && state.match.status === 'innings_break') {
      toast.success(`1st Innings ended! Target is ${summary.innings1Summary.runs + 1} runs.`);
    }
    prevStatus.current = state.match.status;
  }, [state?.match?.status, summary?.innings1Summary?.runs, state, summary]);

  // Auto-navigate to summary when match is completed
  const completedRef = useRef(false);
  useEffect(() => {
    if (!state || !summary) return;
    if (summary.isMatchComplete && !completedRef.current) {
      completedRef.current = true;
      toast.success(summary.result?.summary || 'Match Finished!');
      const t = setTimeout(() => {
        navigate({ to: '/summary' });
      }, 1200);
      return () => clearTimeout(t);
    }
  }, [summary?.isMatchComplete, summary?.result, state, summary, navigate]);

  if (!state || !summary) {
    return (
      <AppShell title="Turf Umpire" subtitle="No Match in Progress">
        <div className="flex flex-1 flex-col items-center justify-center gap-4 text-center max-w-sm mx-auto">
          <p className="text-muted text-sm">Start a two-innings match to begin scoring.</p>
          <Button onClick={() => navigate({ to: '/' })}>Go to Setup</Button>
        </div>
      </AppShell>
    );
  }

  const { config, match } = state;
  const currentInningsNo = match.currentInnings;
  const currentInnings = match.innings[currentInningsNo - 1];
  const {
    runs,
    wickets,
    extras,
    oversDisplay,
    oversRemainingDisplay,
    legalBalls,
    ballsRemaining,
    currentOverDeliveries,
    ballsThisOver,
    target,
    runsRequired,
    requiredRunRate,
    currentRunRate,
    isNextBallFreeHit,
  } = summary;

  const minOvers = minAllowedOvers(state);

  useEffect(() => {
    return () => {
      if (undoTimer.current) clearTimeout(undoTimer.current);
      if (extraTimer.current) clearTimeout(extraTimer.current);
    };
  }, []);

  function handleUndo() {
    if (undoLocked || !canUndo) return;
    setUndoLocked(true);
    undoTimer.current = setTimeout(() => setUndoLocked(false), UNDO_COOLDOWN_MS);
    undoLast();

    toast.info(
      <div className="flex items-center justify-between gap-3">
        <span>Last ball undone</span>
        <button
          type="button"
          onClick={() => setAuditOpen(true)}
          className="font-extrabold text-forest underline text-xs"
        >
          View Audit
        </button>
      </div>,
      { autoClose: 2400 },
    );
  }

  function handleWide() {
    if (extraLocked || isEnded || !rules.wideEnabled) return;
    setExtraLocked(true);
    extraTimer.current = setTimeout(() => setExtraLocked(false), 300);
    addWide();
  }

  function handleNoBall() {
    if (extraLocked || isEnded || !rules.noBallEnabled) return;
    setExtraLocked(true);
    extraTimer.current = setTimeout(() => setExtraLocked(false), 300);
    addNoBall(0);
  }

  function handleDeliveryClick(delivery: Delivery) {
    setReviewOpen(true);
  }

  // If in innings break, display the Innings Summary screen
  if (isInningsBreak || match.status === 'innings_break') {
    const inn1Summary = summary.innings1Summary;
    const inn2Batting = match.innings[1].battingTeam;
    const inn2Bowling = match.innings[0].battingTeam;
    const computedTarget = target || inn1Summary.runs + 1;

    return (
      <AppShell
        title={
          <span className="flex items-center gap-1.5 font-black text-forest">
            <img
              src="/pwa-192x192.png"
              alt="Turf Umpire"
              className="h-6 w-6 rounded-md object-contain shadow-2xs shrink-0"
            />
            <span className="whitespace-nowrap font-black text-sm sm:text-base tracking-tight text-ink">
              Turf Umpire
            </span>
          </span>
        }
        subtitle="Innings Break"
      >
        <InningsBreakView
          innings1Summary={inn1Summary}
          teamA={match.teamA}
          teamB={match.teamB}
          totalOvers={match.totalOvers}
          target={computedTarget}
          nextBattingTeam={inn2Batting}
          nextBowlingTeam={inn2Bowling}
          wicketsEnabled={rules.wicketsEnabled}
          onStartSecondInnings={() => {
            startSecondInnings();
            toast.success(`2nd Innings started — ${inn2Batting} chasing ${computedTarget} runs`);
          }}
          onViewAudit={() => setAuditOpen(true)}
        />

        {/* Audit Modal */}
        <Modal
          open={auditOpen}
          onClose={() => setAuditOpen(false)}
          title="Match Audit History"
        >
          <AuditTimeline events={auditLog} />
        </Modal>
      </AppShell>
    );
  }

  return (
    <AppShell
      title={
        <span className="flex items-center gap-1.5 font-black text-forest">
          <img
            src="/pwa-192x192.png"
            alt="Turf Umpire"
            className="h-6 w-6 rounded-md object-contain shadow-2xs shrink-0"
          />
          <span className="whitespace-nowrap font-black text-sm sm:text-base tracking-tight text-ink">
            Turf Umpire
          </span>
        </span>
      }
      actions={
        <>
          {/* Innings Indicator */}
          <span className="whitespace-nowrap rounded-full bg-forest-50 px-2 py-0.5 text-[10px] sm:text-[11px] font-black uppercase tracking-wider text-forest border border-forest/20">
            {currentInningsNo === 1 ? '1st Innings' : '2nd Innings'}
          </span>

          {/* LIVE badge */}
          <span className="whitespace-nowrap flex items-center gap-1 rounded-full bg-red-50 px-2 py-0.5 text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-red-600 border border-red-200">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red-500 opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-red-600" />
            </span>
            Live
          </span>

          {/* Options button */}
          <IconButton
            icon={<Settings2 className="h-4 w-4" />}
            label="Match options"
            onClick={() => setOptionsOpen(true)}
            className="h-8 w-8 min-h-[32px] min-w-[32px]"
          />
        </>
      }
    >
      <div className="flex flex-1 flex-col gap-2 sm:gap-2.5 max-w-xl mx-auto w-full pb-2">
        {/* 1. Free Hit banner if applicable */}
        {isNextBallFreeHit && (
          <div className="flex items-center justify-center gap-2 rounded-xl bg-amber-500 py-1 px-3 text-white font-extrabold text-xs uppercase tracking-wider shadow-2xs animate-pulse">
            <Flame className="h-3.5 w-3.5 text-lime-300" />
            <span>FREE HIT NEXT BALL</span>
          </div>
        )}

        {/* 2. Team + Innings strip (full width) */}
        <div className="flex items-center justify-between rounded-xl border border-line bg-white px-3 py-1.5 shadow-2xs">
          <div className="flex items-center gap-1.5 truncate">
            <span className="text-xs font-black text-forest truncate">
              🏏 {currentInnings.battingTeam} <span className="text-muted font-bold">(Batting)</span>
            </span>
          </div>
          <span className="text-[11px] font-bold text-muted px-1.5">vs</span>
          <div className="flex items-center gap-1.5 truncate text-right">
            <span className="text-xs font-extrabold text-ink truncate">
              ⚾ {currentInnings.bowlingTeam} <span className="text-muted font-bold">(Bowling)</span>
            </span>
          </div>
        </div>

        {/* 3. Total Score Card (forest green #153D2D) */}
        <section
          className="rounded-2xl bg-forest p-3 sm:p-3.5 text-white shadow-sm relative overflow-hidden"
          aria-live="polite"
        >
          <div className="flex items-center justify-between">
            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-[0.15em] text-lime-400">
              {currentInnings.battingTeam} Score
            </span>
            <span className="text-[10px] sm:text-[11px] font-bold text-white/80 bg-white/10 px-2 py-0.5 rounded-md">
              CRR: {currentRunRate}
            </span>
          </div>

          <div className="mt-0.5 flex items-baseline gap-2">
            <p className="text-5xl sm:text-6xl font-black leading-none tabular-nums text-lime-400 tracking-tight">
              <ScoreCountUp value={runs} />
            </p>
            {rules.wicketsEnabled && (
              <p className="text-2xl sm:text-3xl font-extrabold text-white/80">
                /{wickets}
              </p>
            )}
          </div>

          <div className="mt-2 flex items-center justify-between border-t border-white/10 pt-2 text-xs font-semibold text-white/80">
            <span>
              {legalBalls} legal balls · {extras} extras
            </span>
            <button
              type="button"
              onClick={() => setReviewOpen(true)}
              className="text-lime-400 underline font-bold hover:text-lime-300"
            >
              Review balls
            </button>
          </div>
        </section>

        {/* 4. Two adjacent cards: Overs and Balls remaining */}
        <div className="grid grid-cols-2 gap-2">
          <Card className="p-2 sm:p-2.5 text-center">
            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-muted block">
              Overs Bowled
            </span>
            <span className="text-xl sm:text-2xl font-black text-forest mt-0.5 block tracking-tight">
              {oversDisplay}{' '}
              <span className="text-xs font-bold text-muted">/ {match.totalOvers}</span>
            </span>
          </Card>

          <Card className="p-2 sm:p-2.5 text-center">
            <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-muted block">
              Balls Left
            </span>
            <span className="text-xl sm:text-2xl font-black text-ink mt-0.5 block tracking-tight">
              {ballsRemaining}{' '}
              <span className="text-xs font-bold text-muted">
                ({oversRemainingDisplay} ov)
              </span>
            </span>
          </Card>
        </div>

        {/* 5. Chase card (2nd innings only) */}
        {currentInningsNo === 2 && target !== null && runsRequired !== null && (
          <ChaseCard
            target={target}
            runsRequired={runsRequired}
            ballsRemaining={ballsRemaining}
            requiredRunRate={requiredRunRate}
            currentRunRate={currentRunRate}
            currentRuns={runs}
          />
        )}

        {/* 6. Current over strip (full width) */}
        <CurrentOverStrip
          deliveries={currentOverDeliveries}
          ballsThisOver={ballsThisOver}
          onDeliveryClick={handleDeliveryClick}
        />

        {/* 7. Scoring buttons: full-width 3-column grid, min 48px height */}
        <section aria-label="Scoring Controls" className="mt-auto flex flex-col gap-2">
          {/* Layout: 0 1 2 / 3 4 6 */}
          <div className="grid grid-cols-3 gap-1.5 sm:gap-2">
            {[0, 1, 2].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => addRuns(r)}
                disabled={isEnded}
                className={cn(
                  'h-12 min-h-[48px] rounded-xl border-2 border-lime-400 bg-lime-400 text-ink font-black text-xl sm:text-2xl shadow-2xs transition-transform active:scale-95 hover:bg-lime-500 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest',
                )}
                aria-label={`Score ${r} runs`}
              >
                {r}
              </button>
            ))}

            {[3, 4, 6].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => addRuns(r)}
                disabled={isEnded}
                className={cn(
                  'h-12 min-h-[48px] rounded-xl border-2 border-lime-400 bg-lime-400 text-ink font-black text-xl sm:text-2xl shadow-2xs transition-transform active:scale-95 hover:bg-lime-500 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest',
                )}
                aria-label={`Score ${r} runs`}
              >
                {r}
              </button>
            ))}
          </div>

          {/* 8. Extras: Wide (+1) and No Ball (+1) only */}
          <div className="rounded-xl border border-line bg-white p-2 sm:p-2.5 shadow-2xs">
            <div className="flex items-center justify-between mb-1.5 px-0.5">
              <span className="text-[10px] font-black uppercase tracking-wider text-muted">
                Extras
              </span>
              <span className="text-[10px] font-bold text-forest bg-forest-50 border border-forest/20 px-1.5 py-0.5 rounded">
                Wide & No Ball (+1 run)
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              {/* Wide */}
              <button
                type="button"
                onClick={handleWide}
                disabled={isEnded || !rules.wideEnabled || extraLocked}
                className="h-12 min-h-[48px] rounded-xl border-2 border-forest bg-forest text-lime-400 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-xs transition-transform active:scale-95 hover:bg-forest/90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                aria-label={`Score Wide (+${rules.wideRunValue} extra)`}
              >
                <span>WIDE</span>
                <span className="rounded bg-forest-700/70 px-1.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-lime-300">
                  +{rules.wideRunValue}
                </span>
              </button>

              {/* No Ball */}
              <button
                type="button"
                onClick={handleNoBall}
                disabled={isEnded || !rules.noBallEnabled || extraLocked}
                className="h-12 min-h-[48px] rounded-xl border-2 border-forest bg-forest text-lime-400 text-xs sm:text-sm font-black flex items-center justify-center gap-1.5 shadow-xs transition-transform active:scale-95 hover:bg-forest/90 disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
                aria-label={`Score No Ball (+${rules.noBallRunValue} extra)`}
              >
                <span>NO BALL</span>
                <span className="rounded bg-forest-700/70 px-1.5 py-0.5 text-[10px] sm:text-[11px] font-extrabold text-lime-300">
                  +{rules.noBallRunValue}
                </span>
              </button>
            </div>
          </div>

          {/* 9. Bottom action section: Undo Last Ball, Audit History, Adjust Overs, End Innings / End Match */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 sm:gap-2 pt-0.5">
            {/* Undo button: thumb-reachable, min 48px, cooldown protected */}
            <Button
              size="md"
              variant="secondary"
              onClick={handleUndo}
              disabled={!canUndo || undoLocked}
              className="min-h-[48px] h-12 text-xs font-bold border-line active:scale-95 transition-all"
              aria-label="Undo last recorded delivery"
            >
              <RotateCcw className={cn('h-3.5 w-3.5 mr-1', undoLocked && 'animate-spin')} />
              <span>{undoLocked ? 'Undoing…' : 'Undo Last'}</span>
            </Button>

            {/* Audit History button */}
            <Button
              size="md"
              variant="secondary"
              onClick={() => setAuditOpen(true)}
              className="min-h-[48px] h-12 text-xs font-bold border-line active:scale-95 transition-all"
              aria-label="View permanent audit history"
            >
              <Clock className="h-3.5 w-3.5 mr-1 text-forest" />
              <span>Audit ({auditLog.length})</span>
            </Button>

            {/* Adjust Overs button */}
            <Button
              size="md"
              variant="secondary"
              onClick={() => setAdjustOpen(true)}
              className="min-h-[48px] h-12 text-xs font-bold border-line active:scale-95 transition-all"
              aria-label="Adjust total overs for match"
            >
              <Settings2 className="h-3.5 w-3.5 mr-1 text-forest" />
              <span>Adjust Overs</span>
            </Button>

            {/* End Innings / End Match */}
            {currentInningsNo === 1 ? (
              <Button
                size="md"
                variant="primary"
                onClick={() => setEndOpen(true)}
                className="min-h-[48px] h-12 text-xs font-black active:scale-95 transition-all"
                aria-label="End 1st Innings and proceed to 2nd Innings"
              >
                <span>End 1st Innings</span>
              </Button>
            ) : (
              <Button
                size="md"
                variant="primary"
                onClick={() => setEndOpen(true)}
                className="min-h-[48px] h-12 text-xs font-black active:scale-95 transition-all"
                aria-label="End match early"
              >
                <span>End Match</span>
              </Button>
            )}
          </div>
        </section>
      </div>

      {/* Adjust Overs Modal */}
      <AdjustOversModal
        open={adjustOpen}
        onClose={() => setAdjustOpen(false)}
        currentOvers={match.totalOvers}
        minOvers={minOvers}
        onConfirm={(overs) => {
          adjustOvers(overs);
          toast.success(`Match overs adjusted to ${overs}`);
        }}
      />

      {/* End Innings or End Match Modal */}
      <ConfirmModal
        open={endOpen}
        onClose={() => setEndOpen(false)}
        onConfirm={() => {
          if (currentInningsNo === 1) {
            endCurrentInnings();
          } else {
            endMatch();
            toast.info('Match ended');
          }
          setEndOpen(false);
        }}
        title={currentInningsNo === 1 ? 'End 1st Innings?' : 'End Match Early?'}
        message={
          currentInningsNo === 1
            ? `Are you sure you want to close ${currentInnings.battingTeam}'s innings at ${runs} runs? You will proceed to the 2nd innings.`
            : `Are you sure you want to conclude the match now? Scores will be recorded as final.`
        }
        confirmLabel={currentInningsNo === 1 ? 'Close Innings' : 'End Match'}
      />

      {/* Delivery Review & Correct Modal */}
      <DeliveryReviewModal
        open={reviewOpen}
        onClose={() => setReviewOpen(false)}
        deliveries={currentInnings.deliveries}
        onEditDelivery={(id: string, updates: any, note?: string) => {
          editDelivery(id, updates, note);
          toast.success('Ball corrected & logged in audit history');
        }}
        onRemoveDelivery={(id: string) => {
          removeDelivery(id);
          toast.success('Ball removed');
        }}
      />

      {/* Permanent Audit Trail Modal */}
      <Modal
        open={auditOpen}
        onClose={() => setAuditOpen(false)}
        title="Match Audit History"
      >
        <AuditTimeline events={auditLog} />
      </Modal>

      {/* Options Menu Modal */}
      <Modal
        open={optionsOpen}
        onClose={() => setOptionsOpen(false)}
        title="Match Options"
      >
        <div className="space-y-2 p-1">
          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              setOptionsOpen(false);
              setAdjustOpen(true);
            }}
            className="justify-start h-12 text-sm font-bold"
          >
            <Settings2 className="h-4 w-4 mr-2 text-forest" />
            Adjust Match Overs
          </Button>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              setOptionsOpen(false);
              setReviewOpen(true);
            }}
            className="justify-start h-12 text-sm font-bold"
          >
            <ListOrdered className="h-4 w-4 mr-2 text-forest" />
            Review & Correct Deliveries
          </Button>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              setOptionsOpen(false);
              setAuditOpen(true);
            }}
            className="justify-start h-12 text-sm font-bold"
          >
            <Clock className="h-4 w-4 mr-2 text-forest" />
            View Permanent Audit History ({auditLog.length})
          </Button>

          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              setOptionsOpen(false);
              navigate({ to: '/admin' });
            }}
            className="justify-start h-12 text-sm font-bold"
          >
            <Sliders className="h-4 w-4 mr-2 text-forest" />
            Ground Rules & Admin Settings
          </Button>

          {!isStandalone && !isInstalled && (
            <Button
              variant="secondary"
              fullWidth
              onClick={async () => {
                setOptionsOpen(false);
                if (canPromptNative) {
                  await promptInstall();
                } else {
                  setInstallOpen(true);
                }
              }}
              className="justify-start h-12 text-sm font-bold border-lime-400/40 bg-lime-50/50 hover:bg-lime-100/50 text-forest"
            >
              <Smartphone className="h-4 w-4 mr-2 text-forest" />
              Install Turf Umpire App
            </Button>
          )}
        </div>
      </Modal>

      {/* PWA Install Modal */}
      <InstallAppModal
        open={installOpen}
        onClose={() => setInstallOpen(false)}
      />
    </AppShell>
  );
}
