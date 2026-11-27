import { useState, useMemo } from 'react';
import { Clock, ShieldCheck, CheckCircle2, RotateCcw, Edit3, User } from 'lucide-react';
import type { AuditEvent, AuditAction } from '@/features/scoring/engine';
import { cn } from '@/lib/utils/cn';

interface AuditTimelineProps {
  events: AuditEvent[];
  className?: string;
  maxHeight?: string;
}

function formatEventTime(timestamp: number): string {
  const d = new Date(timestamp);
  return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}

function getActionBadge(action: AuditAction): {
  label: string;
  bgClass: string;
  textClass: string;
  icon: typeof CheckCircle2;
} {
  switch (action) {
    case 'ADD':
      return {
        label: 'ADD',
        bgClass: 'bg-emerald-50 border-emerald-300',
        textClass: 'text-emerald-800 font-black',
        icon: CheckCircle2,
      };
    case 'UNDO':
      return {
        label: 'UNDO',
        bgClass: 'bg-red-50 border-red-300',
        textClass: 'text-red-800 font-black',
        icon: RotateCcw,
      };
    case 'CORRECT':
      return {
        label: 'CORRECT',
        bgClass: 'bg-blue-50 border-blue-300',
        textClass: 'text-blue-800 font-black',
        icon: Edit3,
      };
    default:
      return {
        label: action,
        bgClass: 'bg-gray-100 border-gray-300',
        textClass: 'text-gray-800 font-black',
        icon: CheckCircle2,
      };
  }
}

function describeDelivery(d?: Partial<{ type: string; runs: number; extras: number; isWicket?: boolean }>): string {
  if (!d) return 'N/A';
  if (d.isWicket) return 'Wicket (W)';
  if (d.type === 'wide') return `WD (+${d.runs})`;
  if (d.type === 'no-ball') return `NB (+${d.runs})`;
  if (d.type === 'bye') return `Bye (${d.runs})`;
  if (d.type === 'leg-bye') return `Leg Bye (${d.runs})`;
  if (d.type === 'overthrow') return `Overthrow (${d.runs})`;
  if (d.runs === 0) return '0 runs';
  return `${d.runs} run${d.runs === 1 ? '' : 's'}`;
}

interface OverGroup {
  overNumber: number;
  events: AuditEvent[];
}

interface InningsGroup {
  inningsNo: 1 | 2;
  overs: OverGroup[];
}

export function AuditTimeline({ events, className, maxHeight = 'max-h-[520px]' }: AuditTimelineProps) {
  const [inningsFilter, setInningsFilter] = useState<'all' | 1 | 2>('all');

  // Filter events by innings, newest first
  const filteredEvents = useMemo(() => {
    let list = [...events];
    if (inningsFilter !== 'all') {
      list = list.filter((e) => e.inningsNo === inningsFilter);
    }
    // Newest first by timestamp
    return list.sort((a, b) => b.timestamp - a.timestamp);
  }, [events, inningsFilter]);

  // Group by Innings, then by Over (newest first)
  const groupedData: InningsGroup[] = useMemo(() => {
    const inningsMap = new Map<1 | 2, Map<number, AuditEvent[]>>();

    for (const event of filteredEvents) {
      const innNo = event.inningsNo;
      if (!inningsMap.has(innNo)) {
        inningsMap.set(innNo, new Map<number, AuditEvent[]>());
      }
      const overMap = inningsMap.get(innNo)!;
      const overNo = event.overNumber ?? (Math.floor(event.totalsBefore.legalBalls / 6) + 1);
      if (!overMap.has(overNo)) {
        overMap.set(overNo, []);
      }
      overMap.get(overNo)!.push(event);
    }

    // Sort innings descending (2nd innings first, then 1st innings)
    const result: InningsGroup[] = [];
    const sortedInnings = Array.from(inningsMap.keys()).sort((a, b) => b - a);

    for (const innNo of sortedInnings) {
      const overMap = inningsMap.get(innNo)!;
      // Sort overs descending (latest over first)
      const sortedOvers = Array.from(overMap.keys()).sort((a, b) => b - a);
      const overs: OverGroup[] = sortedOvers.map((overNumber) => ({
        overNumber,
        events: overMap.get(overNumber)!, // events already newest first
      }));
      result.push({ inningsNo: innNo, overs });
    }

    return result;
  }, [filteredEvents]);

  if (events.length === 0) {
    return (
      <div className="rounded-2xl border border-line bg-white p-8 text-center text-muted">
        <ShieldCheck className="h-8 w-8 mx-auto text-muted/60 mb-2" />
        <p className="text-sm font-bold text-ink">Permanent Audit Log Empty</p>
        <p className="text-xs text-muted mt-1">
          Every ball added, undone, or corrected will be recorded here in an append-only ledger.
        </p>
      </div>
    );
  }

  return (
    <div className={cn('rounded-2xl border border-line bg-white p-4 shadow-sm', className)}>
      {/* Header and Innings Filter */}
      <div className="flex items-center justify-between flex-wrap gap-2 pb-3 border-b border-line">
        <div className="flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-lg bg-forest text-lime-400">
            <ShieldCheck className="h-4 w-4" />
          </span>
          <div>
            <h3 className="text-sm font-extrabold text-ink">Permanent Audit History</h3>
            <p className="text-[11px] text-muted">
              Append-only tamper-proof ledger ({events.length} event{events.length === 1 ? '' : 's'})
            </p>
          </div>
        </div>

        {/* Innings Filter */}
        <div className="flex items-center gap-1 bg-offwhite p-1 rounded-xl border border-line text-xs font-bold">
          <button
            type="button"
            onClick={() => setInningsFilter('all')}
            className={cn(
              'px-2.5 py-1 rounded-lg transition-all',
              inningsFilter === 'all'
                ? 'bg-forest text-lime-400 shadow-xs'
                : 'text-muted hover:text-ink',
            )}
            aria-pressed={inningsFilter === 'all'}
          >
            All
          </button>
          <button
            type="button"
            onClick={() => setInningsFilter(1)}
            className={cn(
              'px-2.5 py-1 rounded-lg transition-all',
              inningsFilter === 1
                ? 'bg-forest text-lime-400 shadow-xs'
                : 'text-muted hover:text-ink',
            )}
            aria-pressed={inningsFilter === 1}
          >
            1st Inn
          </button>
          <button
            type="button"
            onClick={() => setInningsFilter(2)}
            className={cn(
              'px-2.5 py-1 rounded-lg transition-all',
              inningsFilter === 2
                ? 'bg-forest text-lime-400 shadow-xs'
                : 'text-muted hover:text-ink',
            )}
            aria-pressed={inningsFilter === 2}
          >
            2nd Inn
          </button>
        </div>
      </div>

      {/* Timeline grouped by Innings & Over, newest first */}
      <div className={cn('mt-3 space-y-5 overflow-y-auto pr-1', maxHeight)}>
        {groupedData.map((innGroup) => (
          <div key={`innings-group-${innGroup.inningsNo}`} className="space-y-3">
            {/* Innings Header */}
            <div className="sticky top-0 bg-white/95 backdrop-blur-xs py-1 z-10 flex items-center justify-between border-b border-line pb-1.5">
              <span className="text-xs font-black uppercase tracking-wider text-forest bg-forest/10 px-2.5 py-1 rounded-md">
                {innGroup.inningsNo === 1 ? '1st Innings' : '2nd Innings'}
              </span>
              <span className="text-[11px] font-bold text-muted">
                {innGroup.overs.reduce((sum, o) => sum + o.events.length, 0)} events
              </span>
            </div>

            {/* Overs within Innings */}
            <div className="space-y-3.5 pl-1">
              {innGroup.overs.map((overGroup) => (
                <div key={`over-group-${innGroup.inningsNo}-${overGroup.overNumber}`} className="space-y-2">
                  {/* Over Group Header */}
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-extrabold uppercase text-ink bg-offwhite border border-line px-2 py-0.5 rounded">
                      Over {overGroup.overNumber}
                    </span>
                    <span className="text-[10px] text-muted font-semibold">
                      ({overGroup.overNumber - 1}.1 – {overGroup.overNumber}.0)
                    </span>
                  </div>

                  {/* Audit Event Rows */}
                  <div className="space-y-2">
                    {overGroup.events.map((event) => {
                      const badge = getActionBadge(event.action);
                      const Icon = badge.icon;
                      const isCorrected = event.action === 'CORRECT';

                      return (
                        <div
                          key={event.id}
                          className={cn(
                            'rounded-xl border p-3 text-xs transition-colors',
                            isCorrected
                              ? 'border-blue-200 bg-blue-50/40'
                              : event.action === 'UNDO'
                              ? 'border-red-200 bg-red-50/30'
                              : 'border-line bg-offwhite/50 hover:border-forest/30',
                          )}
                        >
                          {/* Row 1: Timestamp, Action Badge, Ball Ref, Corrected Marker */}
                          <div className="flex items-center justify-between gap-2 flex-wrap">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className={cn(
                                  'inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[11px]',
                                  badge.bgClass,
                                  badge.textClass,
                                )}
                              >
                                <Icon className="h-3 w-3" />
                                <span>{badge.label}</span>
                              </span>

                              <span className="font-extrabold text-ink">
                                {event.ballRef}
                              </span>

                              {isCorrected && (
                                <span className="bg-blue-100 text-blue-800 text-[10px] font-extrabold px-1.5 py-0.5 rounded border border-blue-200">
                                  Corrected
                                </span>
                              )}
                            </div>

                            <div className="flex items-center gap-1 text-[11px] text-muted font-medium">
                              <Clock className="h-3 w-3" />
                              <span>{formatEventTime(event.timestamp)}</span>
                            </div>
                          </div>

                          {/* Row 2: Event Result Description */}
                          <div className="mt-2 text-xs">
                            {event.action === 'ADD' && (
                              <p className="font-semibold text-ink">
                                ➔ <span className="font-extrabold text-forest">{describeDelivery(event.replacement)}</span>
                              </p>
                            )}

                            {event.action === 'UNDO' && (
                              <p className="font-semibold text-red-800">
                                ➔ <span className="font-extrabold line-through text-muted mr-1.5">{describeDelivery(event.original)}</span>
                                <span className="font-bold">reversed</span>
                              </p>
                            )}

                            {event.action === 'CORRECT' && (
                              <p className="font-semibold text-blue-900">
                                <span className="line-through text-muted mr-1">
                                  {describeDelivery(event.original)}
                                </span>
                                {' ➔ '}
                                <span className="font-extrabold text-ink ml-1">
                                  {describeDelivery(event.replacement)}
                                </span>
                              </p>
                            )}
                          </div>

                          {/* Row 3: Totals Transition & Scorer */}
                          <div className="mt-2 pt-1.5 border-t border-line/60 flex items-center justify-between text-[11px] text-muted">
                            <span>
                              Totals: {event.totalsBefore.runs}r ({event.totalsBefore.legalBalls}b)
                              {' ➔ '}
                              <span className="font-bold text-ink">
                                {event.totalsAfter.runs}r ({event.totalsAfter.legalBalls}b)
                              </span>
                            </span>

                            {event.scorer && (
                              <span className="flex items-center gap-1 text-muted/90 font-medium">
                                <User className="h-3 w-3" />
                                <span>{event.scorer}</span>
                              </span>
                            )}
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
