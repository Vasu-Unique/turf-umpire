import { useEffect, useState } from 'react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { cn } from '@/lib/utils/cn';

interface AdjustOversModalProps {
  open: boolean;
  currentOvers: number;
  minOvers: number;
  onClose: () => void;
  onConfirm: (overs: number) => void;
}

const QUICK = [5, 10, 15, 20, 25, 30, 40, 50];

export function AdjustOversModal({
  open,
  currentOvers,
  minOvers,
  onClose,
  onConfirm,
}: AdjustOversModalProps) {
  const [value, setValue] = useState(String(currentOvers));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setValue(String(currentOvers));
      setError(null);
    }
  }, [open, currentOvers]);

  const parsed = Number(value);
  const valid = Number.isInteger(parsed) && parsed >= minOvers && parsed <= 50;

  function submit() {
    if (!valid) {
      setError(
        parsed < minOvers
          ? `Cannot go below ${minOvers} — that many overs are already bowled`
          : 'Enter a whole number between 1 and 50',
      );
      return;
    }
    onConfirm(parsed);
    onClose();
  }

  return (
    <Modal open={open} title="Adjust Total Overs" onClose={onClose}>
      <p className="text-sm text-muted">
        Existing scores are never lost. You cannot set fewer than the{' '}
        {minOvers} over{minOvers === 1 ? '' : 's'} already bowled.
      </p>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {QUICK.map((n) => {
          const disabled = n < minOvers;
          return (
            <button
              key={n}
              type="button"
              disabled={disabled}
              onClick={() => {
                setValue(String(n));
                setError(null);
              }}
              className={cn(
                'h-11 rounded-xl border text-base font-bold transition-colors',
                !disabled && Number(value) === n
                  ? 'border-forest bg-forest text-lime-400'
                  : 'border-line bg-white text-forest hover:border-forest/40',
                disabled && 'cursor-not-allowed opacity-35',
              )}
            >
              {n}
            </button>
          );
        })}
      </div>
      <label className="mt-4 block text-sm font-semibold text-ink" htmlFor="adjust-overs">
        Custom overs (min {minOvers}, max 50)
      </label>
      <input
        id="adjust-overs"
        type="number"
        inputMode="numeric"
        min={minOvers}
        max={50}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          setError(null);
        }}
        className={cn(
          'mt-1.5 h-12 w-full rounded-xl border bg-white px-4 text-base font-semibold text-ink',
          'focus:outline-none focus:ring-2',
          error
            ? 'border-red-400 focus:ring-red-300'
            : 'border-line focus:border-forest focus:ring-forest/20',
        )}
      />
      {error && <p className="mt-1.5 text-sm font-medium text-red-600">{error}</p>}
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={submit} disabled={!value.trim() || !valid}>
          Update
        </Button>
      </div>
    </Modal>
  );
}

interface ConfirmModalProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel: string;
  onConfirm: () => void;
  onClose: () => void;
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel,
  onConfirm,
  onClose,
}: ConfirmModalProps) {
  return (
    <Modal open={open} title={title} onClose={onClose}>
      <p className="text-sm text-muted">{message}</p>
      <div className="mt-5 grid grid-cols-2 gap-2">
        <Button variant="secondary" onClick={onClose}>
          Keep Scoring
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            onConfirm();
            onClose();
          }}
        >
          {confirmLabel}
        </Button>
      </div>
    </Modal>
  );
}
