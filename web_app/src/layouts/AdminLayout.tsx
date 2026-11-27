import { ReactNode } from 'react';
import { useNavigate } from '@tanstack/react-router';
import {
  ArrowLeft,
  Database,
  Sliders,
  Trophy,
} from 'lucide-react';
import { cn } from '@/lib/utils/cn';

interface AdminLayoutProps {
  children: ReactNode;
  activeTab: 'matches' | 'rules' | 'data';
  onTabChange: (tab: 'matches' | 'rules' | 'data') => void;
}

export function AdminLayout({ children, activeTab, onTabChange }: AdminLayoutProps) {
  const navigate = useNavigate();

  return (
    <div className="flex min-h-screen flex-col bg-offwhite text-ink">
      <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate({ to: '/' })}
              className="flex items-center gap-1.5 rounded-xl border border-line bg-offwhite px-3 py-1.5 text-xs font-bold text-forest transition-colors hover:border-forest/40 active:scale-95"
            >
              <ArrowLeft className="h-4 w-4" />
              <span>Back to Scorer</span>
            </button>
            <div className="flex items-center gap-2">
              <img
                src="/pwa-192x192.png"
                alt="Turf Umpire"
                className="h-7 w-7 rounded-lg object-contain shadow-2xs shrink-0"
              />
              <div>
                <h1 className="text-base font-extrabold text-ink leading-tight">Admin & Match Management</h1>
                <p className="text-[10px] font-bold text-muted uppercase tracking-wider">Turf Umpire System</p>
              </div>
            </div>
          </div>
        </div>

        {/* Tab navigation */}
        <div className="mx-auto max-w-4xl px-4">
          <nav className="flex space-x-2 border-t border-line/60 pt-1 pb-1">
            <button
              type="button"
              onClick={() => onTabChange('matches')}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors',
                activeTab === 'matches'
                  ? 'bg-forest text-lime-400'
                  : 'text-muted hover:text-ink hover:bg-offwhite'
              )}
            >
              <Trophy className="h-4 w-4" />
              Matches
            </button>
            <button
              type="button"
              onClick={() => onTabChange('rules')}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors',
                activeTab === 'rules'
                  ? 'bg-forest text-lime-400'
                  : 'text-muted hover:text-ink hover:bg-offwhite'
              )}
            >
              <Sliders className="h-4 w-4" />
              Rules Configuration
            </button>
            <button
              type="button"
              onClick={() => onTabChange('data')}
              className={cn(
                'flex items-center gap-2 rounded-lg px-3 py-2 text-xs font-bold transition-colors',
                activeTab === 'data'
                  ? 'bg-forest text-lime-400'
                  : 'text-muted hover:text-ink hover:bg-offwhite'
              )}
            >
              <Database className="h-4 w-4" />
              Data & Storage
            </button>
          </nav>
        </div>
      </header>

      <main className="mx-auto w-full max-w-4xl flex-1 p-4 pb-12">
        {children}
      </main>
    </div>
  );
}
