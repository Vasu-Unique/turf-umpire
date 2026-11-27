import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface IconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  icon: ReactNode;
  label: string;
  variant?: 'default' | 'ghost';
}

export function IconButton({
  icon,
  label,
  variant = 'default',
  className,
  ...props
}: IconButtonProps) {
  return (
    <button
      aria-label={label}
      title={label}
      className={cn(
        'inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors duration-150',
        'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-forest',
        'disabled:cursor-not-allowed disabled:opacity-40',
        variant === 'default'
          ? 'border border-line bg-white text-forest hover:border-forest/40 active:bg-offwhite'
          : 'text-muted hover:bg-forest/5 active:bg-forest/10',
        className,
      )}
      {...props}
    >
      {icon}
    </button>
  );
}
