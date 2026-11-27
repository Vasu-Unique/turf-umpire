import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { toast } from 'react-toastify';
import { Play, Sliders, Trophy, ArrowRight, Smartphone } from 'lucide-react';
import { AppShell } from '@/layouts/AppShell';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { InstallAppModal } from '@/components/ui/InstallAppModal';
import { usePwaInstall } from '@/pwa/usePwaInstall';
import { cn } from '@/lib/utils/cn';
import { useMatchStore } from '@/store/matchStore';
import { useRulesQuery } from '@/services/queries/matchQueries';
import { DEFAULT_RULES, getFirstBattingTeam } from '@/features/scoring/engine';

const OVER_OPTIONS = [5, 6, 8, 10, 12, 15, 20];

export function SetupPage() {
  const navigate = useNavigate();
  const { startMatch } = useMatchStore();
  const { data: rules = DEFAULT_RULES } = useRulesQuery();
  const { isStandalone, isInstalled, canPromptNative, promptInstall } = usePwaInstall();
  const [installOpen, setInstallOpen] = useState(false);

  const [teamA, setTeamA] = useState('Team A');
  const [teamB, setTeamB] = useState('Team B');
  const [selectedOvers, setSelectedOvers] = useState<number | null>(8);
  const [customOvers, setCustomOvers] = useState('');
  const [tossWinnerChoice, setTossWinnerChoice] = useState<'A' | 'B'>('A');
  const [tossDecision, setTossDecision] = useState<'bat' | 'bowl'>('bat');
  const [matchName, setMatchName] = useState('');
  const [oversError, setOversError] = useState<string | null>(null);

  const effectiveOvers = customOvers.trim() ? Number(customOvers) : selectedOvers;

  // Validation
  const trimmedA = teamA.trim();
  const trimmedB = teamB.trim();
  const namesMissing = !trimmedA || !trimmedB;
  const namesSame = trimmedA.toLowerCase() === trimmedB.toLowerCase() && !namesMissing;
  const invalidOvers = !effectiveOvers || !Number.isInteger(effectiveOvers) || effectiveOvers < 1 || effectiveOvers > 50;

  let validationError: string | null = null;
  if (!trimmedA && !trimmedB) {
    validationError = 'Please enter names for both teams';
  } else if (!trimmedA) {
    validationError = 'Team A name is required';
  } else if (!trimmedB) {
    validationError = 'Team B name is required';
  } else if (namesSame) {
    validationError = 'Team names must be different';
  } else if (oversError) {
    validationError = oversError;
  } else if (invalidOvers) {
    validationError = 'Enter a valid number of overs (1-50)';
  }

  const tossWinner = tossWinnerChoice === 'A' ? (trimmedA || 'Team A') : (trimmedB || 'Team B');
  const { battingTeam: firstBattingTeam, bowlingTeam: firstBowlingTeam } = getFirstBattingTeam(
    trimmedA || 'Team A',
    trimmedB || 'Team B',
    tossWinner,
    tossDecision,
  );

  function selectPreset(overs: number) {
    setSelectedOvers(overs);
    setCustomOvers('');
    setOversError(null);
  }

  function onCustomChange(value: string) {
    setCustomOvers(value);
    setSelectedOvers(null);
    if (!value.trim()) {
      setOversError(null);
      return;
    }
    const n = Number(value);
    if (!Number.isInteger(n) || n < 1 || n > 50) {
      setOversError('Enter a whole number between 1 and 50');
    } else {
      setOversError(null);
    }
  }

  function handleStart() {
    if (validationError || !effectiveOvers) {
      toast.error(validationError || 'Please complete the setup');
      return;
    }

    startMatch(
      effectiveOvers,
      rules,
      matchName.trim() || undefined,
      {
        teamA: trimmedA,
        teamB: trimmedB,
        tossWinner,
        tossDecision,
      },
    );

    toast.success(`Match started! ${firstBattingTeam} batting first.`);
    navigate({ to: '/match' });
  }

  return (
    <AppShell
      title={
        <span className="flex items-center gap-2">
          <img
            src="/pwa-192x192.png"
            alt="Turf Umpire"
            className="h-7 w-7 rounded-lg object-contain shadow-2xs shrink-0"
          />
          Turf Umpire
        </span>
      }
      subtitle="Smart scoring. Fair play. Every ball counts."
      actions={
        <div className="flex items-center gap-1.5">
          {!isStandalone && !isInstalled && (
            <button
              type="button"
              onClick={async () => {
                if (canPromptNative) {
                  await promptInstall();
                } else {
                  setInstallOpen(true);
                }
              }}
              className="flex min-h-[38px] items-center gap-1 rounded-xl border border-lime-500/60 bg-lime-400 px-2.5 py-1 text-xs font-black text-ink hover:bg-lime-500 active:scale-95 transition-all shadow-2xs"
              aria-label="Install Turf Umpire app"
            >
              <Smartphone className="h-3.5 w-3.5 text-forest" />
              <span>Install</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => navigate({ to: '/admin' })}
            className="flex min-h-[38px] items-center gap-1.5 rounded-xl border border-line bg-white px-2.5 py-1 text-xs font-bold text-forest hover:bg-offwhite active:scale-95 transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest"
            aria-label="Manage ground rules and settings"
          >
            <Sliders className="h-3.5 w-3.5" />
            <span>Rules</span>
          </button>
        </div>
      }
    >
      <div className="flex flex-1 flex-col gap-4 max-w-xl mx-auto w-full pb-4">
        {/* Teams Section */}
        <Card>
          <div className="flex items-center justify-between pb-2">
            <p className="text-xs font-extrabold uppercase tracking-wide text-muted">
              Team Names
            </p>
            <span className="text-[11px] font-semibold text-muted">Two Innings Match</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-1">
            <div>
              <label htmlFor="team-a" className="block text-xs font-bold text-ink mb-1">
                Team A
              </label>
              <input
                id="team-a"
                type="text"
                value={teamA}
                onChange={(e) => setTeamA(e.target.value)}
                placeholder="e.g. Thunderbolts"
                className="h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-bold text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
              />
            </div>

            <div>
              <label htmlFor="team-b" className="block text-xs font-bold text-ink mb-1">
                Team B
              </label>
              <input
                id="team-b"
                type="text"
                value={teamB}
                onChange={(e) => setTeamB(e.target.value)}
                placeholder="e.g. Strikers"
                className="h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-bold text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
              />
            </div>
          </div>

          {namesSame && (
            <p className="mt-2 text-xs font-semibold text-red-600">
              Team names must be different.
            </p>
          )}
        </Card>

        {/* Overs Section */}
        <Card>
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold uppercase tracking-wide text-muted">
              Overs Per Innings
            </p>
            {effectiveOvers && (
              <span className="text-xs font-bold text-forest">
                {effectiveOvers} over{effectiveOvers === 1 ? '' : 's'} ({effectiveOvers * 6} balls)
              </span>
            )}
          </div>

          <div className="mt-2.5 grid grid-cols-4 sm:grid-cols-7 gap-2">
            {OVER_OPTIONS.map((overs) => {
              const active = !customOvers.trim() && selectedOvers === overs;
              return (
                <button
                  key={overs}
                  type="button"
                  onClick={() => selectPreset(overs)}
                  className={cn(
                    'min-h-[48px] h-12 rounded-xl border text-sm font-extrabold transition-all duration-150 active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest',
                    active
                      ? 'border-forest bg-forest text-lime-400 shadow-sm'
                      : 'border-line bg-white text-forest hover:border-forest/40 active:bg-offwhite',
                  )}
                  aria-pressed={active}
                  aria-label={`${overs} overs`}
                >
                  {overs}
                </button>
              );
            })}
          </div>

          <div className="mt-3">
            <label className="block text-xs font-bold text-ink" htmlFor="custom-overs">
              Custom Overs
            </label>
            <input
              id="custom-overs"
              type="number"
              inputMode="numeric"
              min={1}
              max={50}
              placeholder="e.g. 7, 16, 25"
              value={customOvers}
              onChange={(e) => onCustomChange(e.target.value)}
              className={cn(
                'mt-1.5 h-12 w-full rounded-xl border bg-white px-4 text-sm font-semibold text-ink',
                'placeholder:text-muted/60 focus:outline-none focus:ring-2',
                oversError
                  ? 'border-red-400 focus:ring-red-300'
                  : 'border-line focus:border-forest focus:ring-forest/20',
              )}
            />
            {oversError && <p className="mt-1.5 text-xs font-medium text-red-600">{oversError}</p>}
          </div>
        </Card>

        {/* Toss Section */}
        <Card>
          <div className="flex items-center gap-1.5 pb-2">
            <Trophy className="h-4 w-4 text-forest" />
            <p className="text-xs font-extrabold uppercase tracking-wide text-muted">
              Toss
            </p>
          </div>

          {/* Toss Winner Segmented Control */}
          <div className="mt-1">
            <label className="block text-xs font-bold text-ink mb-1.5">
              Toss Winner
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-offwhite rounded-xl border border-line">
              <button
                type="button"
                onClick={() => setTossWinnerChoice('A')}
                className={cn(
                  'min-h-[48px] py-2.5 px-3 rounded-lg text-sm font-bold transition-all text-center truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest',
                  tossWinnerChoice === 'A'
                    ? 'bg-forest text-lime-400 shadow-sm'
                    : 'text-ink hover:text-forest bg-transparent',
                )}
                aria-pressed={tossWinnerChoice === 'A'}
              >
                {trimmedA || 'Team A'}
              </button>

              <button
                type="button"
                onClick={() => setTossWinnerChoice('B')}
                className={cn(
                  'min-h-[48px] py-2.5 px-3 rounded-lg text-sm font-bold transition-all text-center truncate focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest',
                  tossWinnerChoice === 'B'
                    ? 'bg-forest text-lime-400 shadow-sm'
                    : 'text-ink hover:text-forest bg-transparent',
                )}
                aria-pressed={tossWinnerChoice === 'B'}
              >
                {trimmedB || 'Team B'}
              </button>
            </div>
          </div>

          {/* Toss Decision Segmented Control */}
          <div className="mt-3">
            <label className="block text-xs font-bold text-ink mb-1.5">
              Toss Decision
            </label>
            <div className="grid grid-cols-2 gap-2 p-1 bg-offwhite rounded-xl border border-line">
              <button
                type="button"
                onClick={() => setTossDecision('bat')}
                className={cn(
                  'min-h-[48px] py-2.5 px-3 rounded-lg text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest',
                  tossDecision === 'bat'
                    ? 'bg-forest text-lime-400 shadow-sm'
                    : 'text-ink hover:text-forest bg-transparent',
                )}
                aria-pressed={tossDecision === 'bat'}
              >
                Bat
              </button>

              <button
                type="button"
                onClick={() => setTossDecision('bowl')}
                className={cn(
                  'min-h-[48px] py-2.5 px-3 rounded-lg text-sm font-bold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest',
                  tossDecision === 'bowl'
                    ? 'bg-forest text-lime-400 shadow-sm'
                    : 'text-ink hover:text-forest bg-transparent',
                )}
                aria-pressed={tossDecision === 'bowl'}
              >
                Bowl
              </button>
            </div>
          </div>

          {/* Live Preview Line */}
          <div className="mt-4 rounded-xl border border-forest/20 bg-forest/5 p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="flex h-6 w-6 items-center justify-center rounded-full bg-forest text-lime-400 text-xs font-bold">
                🏏
              </span>
              <div>
                <span className="text-xs font-bold text-forest">
                  {firstBattingTeam} bats first
                </span>
                <p className="text-[11px] text-muted">
                  {firstBowlingTeam} bowls first
                </p>
              </div>
            </div>
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-forest bg-lime-400/80 px-2 py-0.5 rounded-md">
              Innings 1
            </span>
          </div>
        </Card>

        {/* Match Name (Optional) */}
        <Card>
          <label className="text-xs font-extrabold uppercase tracking-wide text-muted" htmlFor="match-name">
            Match Name (Optional)
          </label>
          <input
            id="match-name"
            type="text"
            placeholder="e.g. Evening Friendly, Finals Cup"
            value={matchName}
            onChange={(e) => setMatchName(e.target.value)}
            className="mt-1.5 h-12 w-full rounded-xl border border-line bg-white px-3.5 text-sm font-semibold text-ink placeholder:text-muted/60 focus:border-forest focus:outline-none focus:ring-2 focus:ring-forest/20"
          />
        </Card>

        {/* CTA */}
        <div className="mt-2 pt-2">
          {validationError && (
            <p className="mb-2 text-center text-xs font-bold text-red-600">
              {validationError}
            </p>
          )}
          <Button
            size="lg"
            fullWidth
            onClick={handleStart}
            disabled={Boolean(validationError)}
            className="h-14 text-base font-extrabold shadow-sm active:scale-95 transition-all"
          >
            <Play className="h-5 w-5 mr-1" fill="currentColor" />
            Start Match
          </Button>
        </div>
      </div>

      <InstallAppModal
        open={installOpen}
        onClose={() => setInstallOpen(false)}
      />
    </AppShell>
  );
}
