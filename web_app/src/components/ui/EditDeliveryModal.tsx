import { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Trash2,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import {
  formatMatchDate,
  formatMatchTime,
  type Delivery,
  type DeliveryType,
} from '@/features/scoring/engine';
import { cn } from '@/lib/utils/cn';

interface EditDeliveryModalProps {
  open: boolean;
  delivery: Delivery | null;
  onClose: () => void;
  onSave: (
    deliveryId: string,
    updates: Partial<Omit<Delivery, 'id' | 'auditTrail'>>,
    note?: string,
  ) => void;
  onRemove: (deliveryId: string) => void;
}

const TYPES: { type: DeliveryType; label: string }[] = [
  { type: 'runs', label: 'Bat Runs' },
  { type: 'wide', label: 'Wide' },
  { type: 'no-ball', label: 'No Ball' },
  { type: 'wicket', label: 'Wicket' },
];

export function EditDeliveryModal({
  open,
  delivery,
  onClose,
  onSave,
  onRemove,
}: EditDeliveryModalProps) {
  const [type, setType] = useState<DeliveryType>('runs');
  const [runs, setRuns] = useState<number>(0);
  const [extras, setExtras] = useState<number>(0);
  const [isLegal, setIsLegal] = useState<boolean>(true);
  const [isWicket, setIsWicket] = useState<boolean>(false);
  const [note, setNote] = useState<string>('');
  const [confirmDelete, setConfirmDelete] = useState<boolean>(false);
  const [showAudit, setShowAudit] = useState<boolean>(false);

  useEffect(() => {
    if (delivery) {
      setType(delivery.type);
      setRuns(delivery.runs);
      setExtras(delivery.extras);
      setIsLegal(delivery.isLegal);
      setIsWicket(Boolean(delivery.isWicket));
      setNote('');
      setConfirmDelete(false);
      setShowAudit(false);
    }
  }, [delivery, open]);

  if (!delivery) return null;

  function handleTypeChange(newType: DeliveryType) {
    setType(newType);
    if (newType === 'wide') {
      setIsLegal(false);
      setIsWicket(false);
      if (extras === 0) setExtras(1);
      if (runs === 0) setRuns(1);
    } else if (newType === 'no-ball') {
      setIsLegal(false);
      if (extras === 0) setExtras(1);
      if (runs === 0) setRuns(1);
    } else if (newType === 'wicket') {
      setIsLegal(true);
      setIsWicket(true);
    } else {
      setIsLegal(true);
      if (newType === 'runs') {
        setExtras(0);
        setIsWicket(false);
      }
    }
  }

  function handleSave() {
    if (!delivery) return;
    onSave(
      delivery.id,
      {
        type,
        runs,
        extras,
        isLegal,
        isWicket,
        runsOffBat: type === 'runs' ? runs : Math.max(0, runs - extras),
      },
      note || undefined,
    );
    onClose();
  }

  function handleDelete() {
    if (!delivery) return;
    onRemove(delivery.id);
    onClose();
  }

  return (
    <Modal
      open={open}
      title={confirmDelete ? 'Remove Delivery?' : 'Review & Correct Delivery'}
      onClose={onClose}
    >
      {confirmDelete ? (
        <div className="space-y-4">
          <div className="flex items-start gap-3 rounded-xl bg-red-50 p-3 text-red-800">
            <AlertTriangle className="h-5 w-5 shrink-0 text-red-600" />
            <div className="text-sm">
              <p className="font-bold">Are you sure you want to remove this delivery?</p>
              <p className="mt-1 text-xs text-red-700">
                The scoring engine will automatically recompute legal balls, overs, and match totals.
              </p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button variant="secondary" onClick={() => setConfirmDelete(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={handleDelete}>
              Confirm Delete
            </Button>
          </div>
        </div>
      ) : (
        <div className="space-y-4">
          {delivery.isCorrected && (
            <div className="flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 text-xs font-semibold text-amber-900 border border-amber-200">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-amber-500 animate-pulse" />
                This delivery was previously corrected
              </span>
              <button
                type="button"
                onClick={() => setShowAudit(!showAudit)}
                className="text-amber-800 underline hover:text-amber-950 font-bold"
              >
                {showAudit ? 'Hide Audit Log' : 'View Audit Log'}
              </button>
            </div>
          )}

          {/* Audit trail list if toggled */}
          {showAudit && delivery.auditTrail && delivery.auditTrail.length > 0 && (
            <div className="rounded-xl border border-line bg-offwhite/80 p-3 text-xs space-y-2 max-h-48 overflow-y-auto">
              <p className="font-extrabold uppercase tracking-wider text-muted text-[10px]">
                Audit Trail History
              </p>
              {delivery.auditTrail.map((entry, idx) => (
                <div key={idx} className="border-b border-line/60 pb-1.5 last:border-0 last:pb-0">
                  <div className="flex items-center justify-between text-muted text-[11px]">
                    <span className="font-bold text-ink uppercase">{entry.action}</span>
                    <span>
                      {formatMatchDate(entry.timestamp)} {formatMatchTime(entry.timestamp)}
                    </span>
                  </div>
                  {entry.note && (
                    <p className="text-ink font-medium mt-0.5 italic">"{entry.note}"</p>
                  )}
                  {entry.previousValues && (
                    <div className="text-[10px] text-muted mt-0.5">
                      Previous: {entry.previousValues.runs} runs, type: {entry.previousValues.type},
                      legal: {entry.previousValues.isLegal ? 'yes' : 'no'}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {/* Delivery Type Selection */}
          <div>
            <label className="text-xs font-extrabold uppercase tracking-wide text-muted">
              Delivery Type
            </label>
            <div className="mt-1.5 grid grid-cols-4 gap-1.5">
              {TYPES.map((t) => (
                <button
                  key={t.type}
                  type="button"
                  onClick={() => handleTypeChange(t.type)}
                  className={cn(
                    'h-9 rounded-lg border text-xs font-bold transition-colors',
                    type === t.type
                      ? 'border-forest bg-forest text-lime-400'
                      : 'border-line bg-white text-ink hover:border-forest/40',
                  )}
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          {/* Runs and Extras */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-ink">Total Runs Scored</label>
              <div className="mt-1 flex items-center gap-1.5">
                {[0, 1, 2, 3, 4, 6].map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRuns(r)}
                    className={cn(
                      'flex h-9 flex-1 items-center justify-center rounded-lg border text-sm font-extrabold',
                      runs === r
                        ? 'border-forest bg-forest text-lime-400'
                        : 'border-line bg-white text-ink hover:border-forest/40',
                    )}
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="text-xs font-bold text-ink">Extras Included</label>
              <div className="mt-1 flex items-center gap-1.5">
                {[0, 1, 2, 3, 4, 5].map((e) => (
                  <button
                    key={e}
                    type="button"
                    onClick={() => setExtras(e)}
                    className={cn(
                      'flex h-9 flex-1 items-center justify-center rounded-lg border text-sm font-extrabold',
                      extras === e
                        ? 'border-forest bg-forest text-lime-400'
                        : 'border-line bg-white text-ink hover:border-forest/40',
                    )}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Legal Ball and Wicket Toggles */}
          <div className="grid grid-cols-2 gap-2 pt-1">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-white p-2.5">
              <span className="text-xs font-bold text-ink">Counts as Legal Ball</span>
              <input
                type="checkbox"
                checked={isLegal}
                onChange={(e) => setIsLegal(e.target.checked)}
                className="h-4 w-4 rounded border-line text-forest focus:ring-forest"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-white p-2.5">
              <span className="text-xs font-bold text-ink">Wicket Fell</span>
              <input
                type="checkbox"
                checked={isWicket}
                onChange={(e) => setIsWicket(e.target.checked)}
                className="h-4 w-4 rounded border-line text-red-600 focus:ring-red-500"
              />
            </label>
          </div>

          {/* Reason for Correction */}
          <div>
            <label className="text-xs font-bold text-ink" htmlFor="correction-note">
              Reason for Correction (optional)
            </label>
            <input
              id="correction-note"
              type="text"
              placeholder="e.g. Scorer miscounted boundary, umpire clarified signal"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="mt-1 h-10 w-full rounded-xl border border-line bg-white px-3 text-xs font-medium text-ink focus:border-forest focus:outline-none focus:ring-1 focus:ring-forest"
            />
          </div>

          {/* Actions */}
          <div className="flex items-center justify-between gap-2 pt-2 border-t border-line">
            <Button
              variant="danger"
              size="sm"
              onClick={() => setConfirmDelete(true)}
              className="text-xs"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Delete Ball
            </Button>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={onClose}>
                Cancel
              </Button>
              <Button size="sm" onClick={handleSave}>
                Save Changes
              </Button>
            </div>
          </div>
        </div>
      )}
    </Modal>
  );
}
