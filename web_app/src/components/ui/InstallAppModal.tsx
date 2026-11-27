import { useState } from 'react';
import {
  Download,
  Smartphone,
  CheckCircle2,
  Share2,
  MoreVertical,
  WifiOff,
  Maximize2,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { usePwaInstall } from '@/pwa/usePwaInstall';

interface InstallAppModalProps {
  open: boolean;
  onClose: () => void;
}

export function InstallAppModal({ open, onClose }: InstallAppModalProps) {
  const { isStandalone, isInstalled, canPromptNative, promptInstall } = usePwaInstall();
  const [installing, setInstalling] = useState(false);
  const [platformTab, setPlatformTab] = useState<'android' | 'ios'>('android');

  async function handleNativeInstall() {
    setInstalling(true);
    const result = await promptInstall();
    setInstalling(false);
    if (result === 'accepted') {
      onClose();
    }
  }

  return (
    <Modal open={open} onClose={onClose} title="Install Turf Umpire App">
      <div className="space-y-4 p-1">
        {/* Brand identity header */}
        <div className="flex items-center gap-3.5 rounded-2xl bg-forest p-3.5 text-white shadow-xs">
          <img
            src="/pwa-192x192.png"
            alt="Turf Umpire"
            className="h-14 w-14 rounded-xl border border-white/20 shadow-sm shrink-0"
          />
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <h3 className="text-base font-black tracking-tight text-white">Turf Umpire</h3>
              {isStandalone && (
                <span className="flex items-center gap-1 rounded-full bg-lime-400 px-2 py-0.5 text-[10px] font-black uppercase text-ink">
                  <CheckCircle2 className="h-3 w-3" />
                  Active
                </span>
              )}
            </div>
            <p className="mt-0.5 text-xs font-semibold text-lime-300">
              Smart scoring. Fair play. Every ball counts.
            </p>
            <p className="mt-1 text-[11px] text-white/70">
              Standalone PWA · Offline Enabled
            </p>
          </div>
        </div>

        {/* Already Running in Standalone Mode */}
        {isStandalone ? (
          <div className="rounded-xl border border-line bg-white p-3.5 text-center">
            <div className="mx-auto flex h-10 w-10 items-center justify-center rounded-full bg-forest-50 text-forest">
              <CheckCircle2 className="h-6 w-6 text-forest" />
            </div>
            <p className="mt-2 text-sm font-extrabold text-ink">
              Already Installed & Running in App Mode
            </p>
            <p className="mt-1 text-xs text-muted">
              Turf Umpire is running in its dedicated standalone window without browser navigation or address bars.
            </p>
            <Button variant="secondary" fullWidth onClick={onClose} className="mt-3.5 h-10 text-xs">
              Close
            </Button>
          </div>
        ) : (
          <>
            {/* Native One-Click Install if supported */}
            {canPromptNative && (
              <div className="space-y-2">
                <Button
                  size="lg"
                  fullWidth
                  onClick={handleNativeInstall}
                  disabled={installing}
                  className="h-12 bg-lime-400 text-ink font-black hover:bg-lime-500 shadow-sm text-sm"
                >
                  <Download className="h-4 w-4 mr-2" />
                  {installing ? 'Installing…' : 'Install App to Home Screen'}
                </Button>
                <p className="text-center text-[11px] text-muted font-medium">
                  One-tap install directly from your browser.
                </p>
              </div>
            )}

            {/* Android Chrome vs iOS Instructions */}
            <div className="rounded-xl border border-line bg-white p-3.5">
              <div className="flex items-center justify-between pb-2.5 border-b border-line">
                <span className="text-xs font-extrabold text-ink uppercase tracking-wider">
                  How to Install on Mobile
                </span>
                <div className="flex rounded-lg bg-offwhite p-0.5 border border-line text-[11px] font-bold">
                  <button
                    type="button"
                    onClick={() => setPlatformTab('android')}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      platformTab === 'android' ? 'bg-forest text-lime-400' : 'text-muted'
                    }`}
                  >
                    Android Chrome
                  </button>
                  <button
                    type="button"
                    onClick={() => setPlatformTab('ios')}
                    className={`rounded-md px-2.5 py-1 transition-colors ${
                      platformTab === 'ios' ? 'bg-forest text-lime-400' : 'text-muted'
                    }`}
                  >
                    iOS Safari
                  </button>
                </div>
              </div>

              {platformTab === 'android' ? (
                <div className="mt-3 space-y-2.5 text-xs text-ink">
                  <div className="rounded-lg bg-forest/5 p-2 border border-forest/15 font-semibold text-xs text-forest text-center">
                    Chrome menu (⋮) → Install app / Add to Home screen
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-lime-400">
                      1
                    </span>
                    <div>
                      <p className="font-bold">Open Chrome options</p>
                      <p className="text-muted text-[11px]">
                        Tap the <span className="inline-flex items-center font-black"><MoreVertical className="inline h-3 w-3" /> (three dots)</span> menu in the top-right corner of Chrome.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-lime-400">
                      2
                    </span>
                    <div>
                      <p className="font-bold">Select Install</p>
                      <p className="text-muted text-[11px]">
                        Tap <strong className="text-forest">"Install app"</strong> or <strong className="text-forest">"Add to Home screen"</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-lime-400">
                      3
                    </span>
                    <div>
                      <p className="font-bold">Confirm & Launch</p>
                      <p className="text-muted text-[11px]">
                        Tap <strong className="text-forest">Install</strong>. Turf Umpire will open as a dedicated app with the Chrome URL bar hidden!
                      </p>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mt-3 space-y-2.5 text-xs text-ink">
                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-lime-400">
                      1
                    </span>
                    <div>
                      <p className="font-bold">Tap Share</p>
                      <p className="text-muted text-[11px]">
                        Tap the <span className="inline-flex items-center font-black"><Share2 className="inline h-3 w-3" /> Share</span> button at the bottom of Safari.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-lime-400">
                      2
                    </span>
                    <div>
                      <p className="font-bold">Add to Home Screen</p>
                      <p className="text-muted text-[11px]">
                        Scroll down and tap <strong className="text-forest">"Add to Home Screen"</strong>.
                      </p>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-[11px] font-bold text-lime-400">
                      3
                    </span>
                    <div>
                      <p className="font-bold">Confirm Add</p>
                      <p className="text-muted text-[11px]">
                        Tap <strong className="text-forest">Add</strong> in the top-right corner.
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Standalone PWA Benefits */}
            <div className="space-y-1.5 rounded-xl bg-offwhite p-3 border border-line">
              <p className="text-[11px] font-extrabold text-muted uppercase tracking-wider">
                Why Install Turf Umpire?
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="flex items-center gap-1.5 text-forest font-bold">
                  <Maximize2 className="h-3.5 w-3.5 shrink-0 text-forest" />
                  <span className="text-[11px] text-ink">No browser address bar</span>
                </div>
                <div className="flex items-center gap-1.5 text-forest font-bold">
                  <WifiOff className="h-3.5 w-3.5 shrink-0 text-forest" />
                  <span className="text-[11px] text-ink">100% Offline Scoring</span>
                </div>
                <div className="flex items-center gap-1.5 text-forest font-bold">
                  <Smartphone className="h-3.5 w-3.5 shrink-0 text-forest" />
                  <span className="text-[11px] text-ink">Android Home Screen Icon</span>
                </div>
                <div className="flex items-center gap-1.5 text-forest font-bold">
                  <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-forest" />
                  <span className="text-[11px] text-ink">Saves Matches & Audit Log</span>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
