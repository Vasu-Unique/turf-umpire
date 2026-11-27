import { useEffect, useState, useCallback } from 'react';
import { toast } from 'react-toastify';

interface BeforeInstallPromptEvent extends Event {
  readonly platforms: string[];
  readonly userChoice: Promise<{
    outcome: 'accepted' | 'dismissed';
    platform: string;
  }>;
  prompt(): Promise<void>;
}

// Keep deferredPrompt at module scope so all instances of the hook share it
let globalDeferredPrompt: BeforeInstallPromptEvent | null = null;
const listeners = new Set<() => void>();

function notifyListeners() {
  listeners.forEach((fn) => fn());
}

if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (e) => {
    // Prevent Chrome 67 and earlier from automatically showing the prompt
    e.preventDefault();
    globalDeferredPrompt = e as BeforeInstallPromptEvent;
    notifyListeners();
  });

  window.addEventListener('appinstalled', () => {
    globalDeferredPrompt = null;
    try {
      window.localStorage.setItem('turf-umpire:pwa-installed', 'true');
    } catch {
      // Storage access may be restricted
    }
    notifyListeners();
    toast.success('Turf Umpire installed to your home screen!');
  });
}

export function isRunningStandalone(): boolean {
  if (typeof window === 'undefined') return false;
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (window.navigator as { standalone?: boolean }).standalone === true ||
    document.referrer.includes('android-app://')
  );
}

export function usePwaInstall() {
  const [isStandalone, setIsStandalone] = useState<boolean>(isRunningStandalone);
  const [hasPrompt, setHasPrompt] = useState<boolean>(Boolean(globalDeferredPrompt));
  const [isInstalled, setIsInstalled] = useState<boolean>(() => {
    if (typeof window === 'undefined') return false;
    if (isRunningStandalone()) return true;
    try {
      return window.localStorage.getItem('turf-umpire:pwa-installed') === 'true';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const handleUpdate = () => {
      setIsStandalone(isRunningStandalone());
      setHasPrompt(Boolean(globalDeferredPrompt));
      try {
        const stored = window.localStorage.getItem('turf-umpire:pwa-installed') === 'true';
        setIsInstalled(isRunningStandalone() || stored);
      } catch {
        setIsInstalled(isRunningStandalone());
      }
    };

    listeners.add(handleUpdate);
    return () => {
      listeners.delete(handleUpdate);
    };
  }, []);

  const promptInstall = useCallback(async (): Promise<'accepted' | 'dismissed' | 'manual'> => {
    if (!globalDeferredPrompt) {
      return 'manual';
    }

    try {
      await globalDeferredPrompt.prompt();
      const choice = await globalDeferredPrompt.userChoice;
      if (choice.outcome === 'accepted') {
        globalDeferredPrompt = null;
        setHasPrompt(false);
        setIsInstalled(true);
        try {
          window.localStorage.setItem('turf-umpire:pwa-installed', 'true');
        } catch {
          // ignore
        }
        return 'accepted';
      }
      return 'dismissed';
    } catch (err) {
      console.warn('[Turf Umpire PWA] Native install prompt error:', err);
      return 'manual';
    }
  }, []);

  return {
    isStandalone,
    isInstalled,
    canPromptNative: hasPrompt,
    promptInstall,
  };
}
