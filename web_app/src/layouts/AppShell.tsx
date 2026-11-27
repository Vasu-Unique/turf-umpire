import type { ReactNode } from 'react';
import { cn } from '@/lib/utils/cn';

interface AppShellProps {
  title: ReactNode;
  subtitle?: string;
  backTo?: string;
  actions?: ReactNode;
  children: ReactNode;
  className?: string;
}

export function AppShell({
  title,
  subtitle,
  actions,
  children,
  className,
}: AppShellProps) {
  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[430px] sm:max-w-md md:max-w-xl flex-col bg-offwhite border-x border-line/50 shadow-xs overflow-x-hidden">
      <header className="sticky top-0 z-30 border-b border-line bg-offwhite px-3.5 pt-[max(0.625rem,env(safe-area-inset-top))] pb-2.5 sm:px-4 sm:py-3 shadow-2xs">
        <div className="flex items-center justify-between gap-2.5">
          <div className="min-w-0">
            <h1 className="truncate text-base sm:text-lg font-black leading-tight text-ink">
              {title}
            </h1>
            {subtitle && (
              <p className="mt-0.5 truncate text-xs text-muted">{subtitle}</p>
            )}
          </div>
          {actions && <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">{actions}</div>}
        </div>
      </header>
      <main className={cn('flex flex-1 flex-col px-3 sm:px-4 py-3 sm:py-4', className)}>
        {children}
      </main>
      <footer className="px-4 pt-1.5 pb-[max(1rem,env(safe-area-inset-bottom))] text-center text-[10px] sm:text-[11px] font-semibold text-muted/70">
        Turf Umpire · Smart scoring. Fair play. Every ball counts.
      </footer>
    </div>
  );
}
