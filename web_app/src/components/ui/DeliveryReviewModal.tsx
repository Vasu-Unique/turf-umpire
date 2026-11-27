import { useState } from 'react';
import { Edit2 } from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { EditDeliveryModal } from '@/components/ui/EditDeliveryModal';
import {
  formatMatchTime,
  type Delivery,
  type MatchRules,
} from '@/features/scoring/engine';
import { cn } from '@/lib/utils/cn';

interface DeliveryReviewModalProps {
  open: boolean;
  deliveries: Delivery[];
  rules?: MatchRules;
  onClose: () => void;
  onEditDelivery: (
    deliveryId: string,
    updates: Partial<Omit<Delivery, 'id' | 'auditTrail'>>,
    note?: string,
  ) => void;
  onRemoveDelivery: (deliveryId: string) => void;
}

export function DeliveryReviewModal({
  open,
  deliveries,
  onClose,
  onEditDelivery,
  onRemoveDelivery,
}: DeliveryReviewModalProps) {
  const [selectedDelivery, setSelectedDelivery] = useState<Delivery | null>(null);

  // Group deliveries by over
  let legalBallCounter = 0;
  const deliveryMeta = deliveries.map((d) => {
    if (d.isLegal) legalBallCounter++;
    const currentLegal = legalBallCounter - (d.isLegal ? 1 : 0);
    const overNumber = Math.floor(currentLegal / 6) + 1;
    const ballInOver = (currentLegal % 6) + 1;
    const overDisplay = `${Math.floor(currentLegal / 6)}.${currentLegal % 6}`;

    return {
      delivery: d,
      overNumber,
      ballInOver,
      overDisplay,
    };
  });

  return (
    <>
      <Modal open={open} title="Review & Correct Deliveries" onClose={onClose}>
        <p className="text-xs text-muted mb-3">
          Tap any delivery to edit runs, change type, toggle legal status, or delete it. The engine will automatically recompute overs and totals.
        </p>

        {deliveries.length === 0 ? (
          <div className="py-8 text-center text-sm text-muted">
            No deliveries bowled yet.
          </div>
        ) : (
          <div className="max-h-[60vh] space-y-2 overflow-y-auto pr-1">
            {deliveryMeta
              .slice()
              .reverse()
              .map(({ delivery: d, overDisplay }) => {
                const isWide = d.type === 'wide';
                const isNoBall = d.type === 'no-ball';
                const isWicket = d.isWicket;
                const isBoundary = d.runs >= 4;

                let chipColor = 'bg-forest text-white';
                if (isWide || isNoBall) chipColor = 'bg-amber-100 text-amber-900 border-amber-300';
                else if (isWicket) chipColor = 'bg-red-500 text-white';
                else if (isBoundary) chipColor = 'bg-lime-400 text-ink';
                else if (d.runs === 0) chipColor = 'bg-offwhite text-muted border-line';

                return (
                  <button
                    key={d.id}
                    type="button"
                    onClick={() => setSelectedDelivery(d)}
                    className="flex w-full items-center justify-between rounded-xl border border-line bg-white p-2.5 text-left transition-colors hover:border-forest/50 hover:bg-forest/5 active:bg-offwhite"
                  >
                    <div className="flex items-center gap-2.5">
                      <span
                        className={cn(
                          'flex h-8 w-8 shrink-0 items-center justify-center rounded-full border text-xs font-extrabold',
                          chipColor,
                        )}
                      >
                        {isWide
                          ? 'WD'
                          : isNoBall
                          ? 'NB'
                          : isWicket
                          ? 'W'
                          : d.runs === 0
                          ? '•'
                          : d.runs}
                      </span>
                      <div>
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs font-bold text-ink">
                            Ball {overDisplay}
                          </span>
                          <span className="text-[11px] font-semibold text-muted uppercase">
                            · {d.type}
                          </span>
                          {d.isCorrected && (
                            <span className="inline-flex items-center gap-1 rounded bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold uppercase text-amber-800">
                              Corrected
                            </span>
                          )}
                        </div>
                        <p className="text-[11px] text-muted">
                          {d.runs} run{d.runs === 1 ? '' : 's'}
                          {d.extras > 0 ? ` (${d.extras} extra)` : ''} ·{' '}
                          {d.isLegal ? 'Legal' : 'Re-bowled'} · {formatMatchTime(d.timestamp)}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-muted">
                      <span className="text-xs font-bold text-forest">Edit</span>
                      <Edit2 className="h-3.5 w-3.5 text-muted" />
                    </div>
                  </button>
                );
              })}
          </div>
        )}

        <div className="mt-4 flex justify-end">
          <Button variant="secondary" size="sm" onClick={onClose}>
            Done
          </Button>
        </div>
      </Modal>

      <EditDeliveryModal
        open={Boolean(selectedDelivery)}
        delivery={selectedDelivery}
        onClose={() => setSelectedDelivery(null)}
        onSave={(id, updates, note) => {
          onEditDelivery(id, updates, note);
          setSelectedDelivery(null);
        }}
        onRemove={(id) => {
          onRemoveDelivery(id);
          setSelectedDelivery(null);
        }}
      />
    </>
  );
}
