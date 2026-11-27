import { registerSW } from 'virtual:pwa-register';

/**
 * Progressive Web App Service Worker Registration for Turf Umpire
 * Uses vite-plugin-pwa with autoUpdate strategy
 */
export function registerServiceWorker(): void {
  if (typeof window === 'undefined' || !('serviceWorker' in navigator)) {
    return;
  }

  try {
    registerSW({
      immediate: true,
      onNeedRefresh() {
        console.log('[Turf Umpire PWA] New version ready for next launch.');
      },
      onOfflineReady() {
        console.log('[Turf Umpire PWA] App ready for offline scoring.');
      },
    });
  } catch (error) {
    console.warn('[Turf Umpire PWA] Service worker registration error:', error);
  }
}
