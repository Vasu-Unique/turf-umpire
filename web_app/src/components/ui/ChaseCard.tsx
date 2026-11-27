import { Target, TrendingUp } from 'lucide-react';
import { Card } from './Card';

interface ChaseCardProps {
  target: number;
  runsRequired: number;
  ballsRemaining: number;
  requiredRunRate: number | null;
  currentRunRate: number;
  currentRuns: number;
}

export function ChaseCard({
  target,
  runsRequired,
  ballsRemaining,
  requiredRunRate,
  currentRunRate,
  currentRuns,
}: ChaseCardProps) {
  const percentChased = Math.min(100, Math.round((currentRuns / target) * 100));

  return (
    <Card className="border-forest/30 bg-forest-50/80 p-3 sm:p-3.5 relative overflow-hidden shadow-xs">
      {/* Background progress fill subtle highlight */}
      <div
        className="absolute inset-y-0 left-0 bg-lime-400/15 transition-all duration-300"
        style={{ width: `${percentChased}%` }}
      />

      <div className="relative z-10">
        {/* Main Banner Line: TARGET 66 | 24 required from 16 balls */}
        <div className="flex items-center justify-between gap-2 flex-wrap">
          <div className="flex items-center gap-1.5 flex-wrap">
            <span className="inline-flex items-center gap-1 bg-forest text-lime-400 text-xs font-black uppercase tracking-wider px-2 py-0.5 rounded-md">
              <Target className="h-3.5 w-3.5" />
              TARGET {target}
            </span>
            <span className="text-sm font-black text-ink tracking-tight">
              | <span className="text-forest">{runsRequired}</span> required from{' '}
              <span className="text-forest">{ballsRemaining}</span> ball{ballsRemaining === 1 ? '' : 's'}
            </span>
          </div>

          {/* Subtly highlighted RRR without overcrowding */}
          <div className="flex items-center gap-2 text-[11px] font-bold text-muted ml-auto">
            {requiredRunRate !== null && (
              <span className="flex items-center gap-1 bg-white/90 border border-line px-2 py-0.5 rounded-md text-ink">
                <TrendingUp className="h-3 w-3 text-forest" />
                <span>RRR: <strong className="text-forest">{requiredRunRate}</strong></span>
              </span>
            )}
            <span className="text-muted/80">CRR: {currentRunRate}</span>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mt-2.5 flex items-center gap-2">
          <div className="h-2 flex-1 bg-line/80 rounded-full overflow-hidden">
            <div
              className="h-full bg-forest rounded-full transition-all duration-300"
              style={{ width: `${percentChased}%` }}
            />
          </div>
          <span className="text-[10px] font-bold text-muted shrink-0 tabular-nums">
            {percentChased}%
          </span>
        </div>
      </div>
    </Card>
  );
}
