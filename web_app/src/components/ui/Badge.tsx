import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface BadgeProps {
  children: ReactNode;
  variant?: 'neutral' | 'lime' | 'forest' | 'warning';
  className?: string;
}

const variantClasses: Record<NonNullable<BadgeProps['variant']>, string> = {
  neutral: 'bg-offwhite text-muted',
  lime: 'bg-lime-400 text-ink',
  forest: 'bg-forest text-lime-400',
  warning: 'bg-amber-100 text-amber-800',
};

export function Badge({ children, variant = 'neutral', className }: BadgeProps) {
  return (
    <span
      className={cn(
        'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-bold',
        variantClasses[variant],
        className,
      )}
    >
      {children}
    </span>
  );
}

interface DeliveryChipProps {
  label: string;
  variant?: 'dot' | 'runs' | 'boundary' | 'extra' | 'wicket';
  className?: string;
}

const chipVariants: Record<NonNullable<DeliveryChipProps['variant']>, string> = {
  dot: 'bg-offwhite text-muted',
  runs: 'bg-forest text-white',
  boundary: 'bg-lime-400 text-ink',
  extra: 'bg-amber-100 text-amber-800',
  wicket: 'bg-red-500 text-white',
};

export function DeliveryChip({ label, variant = 'runs', className }: DeliveryChipProps) {
  return (
    <span
      className={cn(
        'inline-flex h-7 w-7 items-center justify-center rounded-full text-xs font-bold',
        chipVariants[variant],
        className,
      )}
    >
      {label}
    </span>
  );
}
