import type { Delivery } from '@/features/scoring/engine';
import { cn } from '@/lib/utils/cn';

interface CurrentOverStripProps {
  deliveries: Delivery[];
  ballsThisOver: number;
  onDeliveryClick?: (delivery: Delivery) => void;
}

function getChipMeta(d: Delivery): {
  label: string;
  textClass: string;
  bgClass: string;
  borderClass: string;
  accessibleName: string;
} {
  const typeStr = (d.type as string).toLowerCase();

  if (d.isWicket) {
    return {
      label: 'W',
      accessibleName: 'Wicket',
      bgClass: 'bg-red-500',
      textClass: 'text-white font-black',
      borderClass: 'border-red-600',
    };
  }
  if (typeStr === 'wide') {
    return {
      label: 'WD',
      accessibleName: `Wide, +${d.runs} run`,
      bgClass: 'bg-amber-100',
      textClass: 'text-amber-900 font-black',
      borderClass: 'border-amber-400',
    };
  }
  if (typeStr === 'no-ball') {
    return {
      label: 'NB',
      accessibleName: `No Ball, +${d.runs} runs`,
      bgClass: 'bg-amber-100',
      textClass: 'text-amber-900 font-black',
      borderClass: 'border-amber-400',
    };
  }
  if (typeStr === 'bye') {
    return {
      label: `B${d.runs}`,
      accessibleName: `Bye, ${d.runs} runs`,
      bgClass: 'bg-blue-50',
      textClass: 'text-blue-900 font-bold',
      borderClass: 'border-blue-300',
    };
  }
  if (typeStr === 'leg-bye') {
    return {
      label: `LB${d.runs}`,
      accessibleName: `Leg Bye, ${d.runs} runs`,
      bgClass: 'bg-blue-50',
      textClass: 'text-blue-900 font-bold',
      borderClass: 'border-blue-300',
    };
  }
  if (typeStr === 'overthrow') {
    return {
      label: `OT${d.runs}`,
      accessibleName: `Overthrow, ${d.runs} runs`,
      bgClass: 'bg-purple-50',
      textClass: 'text-purple-900 font-bold',
      borderClass: 'border-purple-300',
    };
  }

  // Standard runs: 0 (dot), 1, 2, 3, boundary (4, 6)
  if (d.runs === 0) {
    return {
      label: '0',
      accessibleName: 'Dot ball (0 runs)',
      bgClass: 'bg-offwhite',
      textClass: 'text-muted font-black',
      borderClass: 'border-line',
    };
  }
  if (d.runs >= 4) {
    return {
      label: String(d.runs),
      accessibleName: `${d.runs} boundary runs`,
      bgClass: 'bg-lime-400',
      textClass: 'text-ink font-black',
      borderClass: 'border-lime-500',
    };
  }

  return {
    label: String(d.runs),
    accessibleName: `${d.runs} run${d.runs === 1 ? '' : 's'}`,
    bgClass: 'bg-forest',
    textClass: 'text-white font-extrabold',
    borderClass: 'border-forest-700',
  };
}

export function CurrentOverStrip({
  deliveries,
  ballsThisOver,
  onDeliveryClick,
}: CurrentOverStripProps) {
  // 6 legal balls standard in an over
  const remainingLegalBalls = Math.max(0, 6 - ballsThisOver);
  const totalSlots = deliveries.length + remainingLegalBalls;

  // Single row up to 8 slots; wrap to 2 balanced rows if 9+ slots
  const shouldWrap = totalSlots > 8;
  const cols = shouldWrap ? Math.ceil(totalSlots / 2) : Math.max(6, totalSlots);

  const fontClass = cols >= 8
    ? 'text-[10px] sm:text-[11px] font-black'
    : cols === 7
      ? 'text-[11px] sm:text-xs font-black'
      : 'text-xs sm:text-sm font-black';

  return (
    <div className="w-full rounded-2xl border border-line bg-white p-2.5 sm:p-3 shadow-xs">
      <div className="flex items-center justify-between mb-1.5 px-0.5">
        <span className="text-[10px] sm:text-[11px] font-extrabold uppercase tracking-wider text-muted">
          Current Over ({ballsThisOver}/6 legal)
        </span>
        {deliveries.length > 0 && (
          <span className="text-[11px] sm:text-xs font-bold text-forest">
            {deliveries.reduce((sum, d) => sum + d.runs, 0)} runs in over
          </span>
        )}
      </div>

      <div
        className="grid gap-1.5 sm:gap-2 w-full justify-items-center"
        style={{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }}
      >
        {deliveries.map((delivery, idx) => {
          const meta = getChipMeta(delivery);
          const isLatest = idx === deliveries.length - 1;
          return (
            <button
              key={delivery.id || idx}
              type="button"
              onClick={() => onDeliveryClick?.(delivery)}
              className={cn(
                'w-full max-w-[46px] aspect-square rounded-full border-2 flex items-center justify-center transition-transform active:scale-90 shadow-2xs relative focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-forest shrink-0',
                fontClass,
                meta.bgClass,
                meta.textClass,
                meta.borderClass,
                isLatest && 'ring-2 ring-forest ring-offset-1 ring-offset-white',
                delivery.isCorrected && 'ring-2 ring-blue-400 ring-offset-1',
              )}
              aria-label={`${meta.accessibleName}${delivery.isCorrected ? ' (corrected)' : ''}${isLatest ? ' (latest delivery)' : ''}`}
            >
              <span>{meta.label}</span>
              {delivery.isCorrected && (
                <span
                  className="absolute -top-0.5 -right-0.5 h-3 w-3 rounded-full bg-blue-500 border-2 border-white"
                  title="Corrected delivery"
                  aria-hidden="true"
                />
              )}
            </button>
          );
        })}

        {/* Placeholder slots for remaining balls */}
        {Array.from({ length: remainingLegalBalls }).map((_, i) => (
          <div
            key={`placeholder-${i}`}
            className={cn(
              'w-full max-w-[46px] aspect-square rounded-full border-2 border-dashed border-line bg-offwhite/50 flex items-center justify-center font-bold text-muted/60 shrink-0',
              fontClass,
            )}
            aria-hidden="true"
          >
            {ballsThisOver + i + 1}
          </div>
        ))}
      </div>
    </div>
  );
}
