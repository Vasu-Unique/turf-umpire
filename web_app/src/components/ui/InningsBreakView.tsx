import { Play, ArrowRightLeft, Target, Trophy, Clock, Shield } from 'lucide-react';
import { Card } from './Card';
import { Button } from './Button';
import type { InningsSummary } from '@/features/scoring/engine';

interface InningsBreakViewProps {
  innings1Summary: InningsSummary;
  teamA: string;
  teamB: string;
  totalOvers: number;
  target: number;
  nextBattingTeam: string;
  nextBowlingTeam: string;
  wicketsEnabled: boolean;
  onStartSecondInnings: () => void;
  onViewAudit?: () => void;
}

export function InningsBreakView({
  innings1Summary,
  teamA,
  teamB,
  totalOvers,
  target,
  nextBattingTeam,
  nextBowlingTeam,
  wicketsEnabled,
  onStartSecondInnings,
  onViewAudit,
}: InningsBreakViewProps) {
  return (
    <div className="flex flex-1 flex-col gap-4 max-w-xl mx-auto w-full py-2 animate-in fade-in duration-200">
      {/* Banner */}
      <div className="rounded-2xl bg-forest p-5 text-white shadow-md text-center">
        <div className="inline-flex items-center gap-1.5 rounded-full bg-lime-400 px-3 py-1 text-xs font-black uppercase tracking-wider text-ink mb-3">
          <Trophy className="h-3.5 w-3.5" />
          <span>Innings 1 Complete</span>
        </div>

        <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
          {innings1Summary.battingTeam} Innings Closed
        </h2>

        {/* Score Display */}
        <div className="mt-3 flex items-baseline justify-center gap-2">
          <span className="text-5xl sm:text-6xl font-black tracking-tight text-lime-400">
            {innings1Summary.runs}
          </span>
          {wicketsEnabled && (
            <span className="text-3xl sm:text-4xl font-extrabold text-white/80">
              /{innings1Summary.wickets}
            </span>
          )}
        </div>

        <p className="mt-1 text-sm font-semibold text-white/80">
          in {innings1Summary.oversDisplay} overs ({innings1Summary.legalBalls} legal balls bowled)
        </p>
      </div>

      {/* Target & Chase Announcement */}
      <Card className="border-forest/40 bg-lime-400/10 p-5 text-center">
        <div className="flex items-center justify-center gap-2 text-forest text-xs font-black uppercase tracking-wider mb-1">
          <Target className="h-4 w-4" />
          <span>Target for 2nd Innings</span>
        </div>

        <div className="text-4xl sm:text-5xl font-black text-ink tracking-tight my-1">
          Target: {target}
        </div>

        <p className="text-sm font-bold text-forest">
          {nextBattingTeam} needs {target} runs to win ({totalOvers} overs)
        </p>

        {/* Swap visual */}
        <div className="mt-4 pt-4 border-t border-line flex items-center justify-center gap-3 text-xs font-extrabold text-ink">
          <span className="bg-white px-3 py-1.5 rounded-xl border border-line shadow-xs">
            🏏 {nextBattingTeam} (Batting)
          </span>
          <ArrowRightLeft className="h-4 w-4 text-forest" />
          <span className="bg-white px-3 py-1.5 rounded-xl border border-line shadow-xs">
            ⚾ {nextBowlingTeam} (Bowling)
          </span>
        </div>
      </Card>

      {/* Breakdown Details */}
      <Card className="p-4">
        <p className="text-xs font-extrabold uppercase tracking-wide text-muted mb-3">
          1st Innings Breakdown
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-center text-xs">
          <div className="bg-offwhite p-2.5 rounded-xl border border-line">
            <span className="text-muted block text-[11px] font-semibold">Total Runs</span>
            <span className="text-base font-black text-ink">{innings1Summary.runs}</span>
          </div>

          <div className="bg-offwhite p-2.5 rounded-xl border border-line">
            <span className="text-muted block text-[11px] font-semibold">Overs</span>
            <span className="text-base font-black text-ink">{innings1Summary.oversDisplay}</span>
          </div>

          <div className="bg-offwhite p-2.5 rounded-xl border border-line">
            <span className="text-muted block text-[11px] font-semibold">Legal Balls</span>
            <span className="text-base font-black text-ink">{innings1Summary.legalBalls}</span>
          </div>

          <div className="bg-offwhite p-2.5 rounded-xl border border-line">
            <span className="text-muted block text-[11px] font-semibold">Total Extras</span>
            <span className="text-base font-black text-ink">{innings1Summary.extras}</span>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between text-xs text-muted border-t border-line pt-2">
          <span>Wides: {innings1Summary.extrasBreakdown.wides}</span>
          <span>No Balls: {innings1Summary.extrasBreakdown.noBalls}</span>
          <span>Byes: {innings1Summary.extrasBreakdown.byes}</span>
          <span>Leg Byes: {innings1Summary.extrasBreakdown.legByes}</span>
        </div>
      </Card>

      {/* CTAs */}
      <div className="mt-auto pt-2 space-y-2">
        <Button
          size="lg"
          fullWidth
          onClick={onStartSecondInnings}
          className="h-14 text-base font-black shadow-md active:scale-95 transition-all"
        >
          <Play className="h-5 w-5 mr-1" fill="currentColor" />
          Start 2nd Innings
        </Button>

        {onViewAudit && (
          <Button
            variant="secondary"
            fullWidth
            onClick={onViewAudit}
            className="h-12 text-xs font-bold"
          >
            <Clock className="h-4 w-4 mr-1 text-muted" />
            View 1st Innings Audit Trail
          </Button>
        )}
      </div>
    </div>
  );
}
