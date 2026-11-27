import { useState, useRef } from 'react';
import { toast } from 'react-toastify';
import {
  Download,
  RotateCcw,
  Trash2,
  Upload,
  Smartphone,
} from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/modals';
import { InstallAppModal } from '@/components/ui/InstallAppModal';
import { usePwaInstall } from '@/pwa/usePwaInstall';
import {
  useHistoryMatchesQuery,
  useRulesQuery,
} from '@/services/queries/matchQueries';
import { defaultRepository } from '@/services/repository';

export function AdminDataTab() {
  const { data: history = [] } = useHistoryMatchesQuery();
  const { data: rules } = useRulesQuery();
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [clearHistoryModal, setClearHistoryModal] = useState(false);
  const [resetDemoModal, setResetDemoModal] = useState(false);
  const [installModalOpen, setInstallModalOpen] = useState(false);
  const { isStandalone, isInstalled, canPromptNative, promptInstall } = usePwaInstall();

  // Approximate storage stats
  const matchCount = history.length;
  const totalDeliveries = history.reduce((acc, m) => acc + (m.deliveries?.length || 0), 0);
  let storageBytes = 0;
  if (typeof window !== 'undefined') {
    try {
      storageBytes =
        (window.localStorage.getItem('turf-cricket:match-history')?.length || 0) +
        (window.localStorage.getItem('turf-cricket:active-match')?.length || 0) +
        (window.localStorage.getItem('turf-cricket:rules')?.length || 0);
    } catch {
      storageBytes = 0;
    }
  }

  function handleExportBackup() {
    const backupData = {
      version: 2,
      exportedAt: new Date().toISOString(),
      rules,
      history,
    };
    const jsonStr = JSON.stringify(backupData, null, 2);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `turf-umpire-full-backup-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Full database exported successfully');
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = async (evt) => {
      try {
        const text = evt.target?.result as string;
        const parsed = JSON.parse(text);
        if (parsed && Array.isArray(parsed.history)) {
          for (const match of parsed.history) {
            await defaultRepository.saveMatchRecord(match);
          }
          if (parsed.rules) {
            await defaultRepository.saveRules(parsed.rules);
          }
          toast.success(`Imported ${parsed.history.length} matches and rules`);
          window.location.reload();
        } else {
          toast.error('Invalid backup format');
        }
      } catch {
        toast.error('Could not parse backup file');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  }

  async function handleClearAll() {
    await defaultRepository.clearHistory();
    await defaultRepository.clearActiveMatch();
    toast.info('All match data cleared');
    window.location.reload();
  }

  async function handleResetDemo() {
    await defaultRepository.clearHistory();
    // Getting history auto-reseeds
    await defaultRepository.getHistory();
    toast.success('Sample demo matches restored');
    window.location.reload();
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-extrabold text-ink">Data & Storage Management</h2>
        <p className="text-xs text-muted">
          Inspect client storage usage, download full JSON backups, or restore matches.
        </p>
      </div>

      {/* Storage statistics */}
      <div className="grid grid-cols-3 gap-3">
        <Card className="text-center py-4">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Stored Matches</p>
          <p className="mt-1 text-2xl font-extrabold text-forest">{matchCount}</p>
        </Card>
        <Card className="text-center py-4">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Total Balls Bowled</p>
          <p className="mt-1 text-2xl font-extrabold text-forest">{totalDeliveries}</p>
        </Card>
        <Card className="text-center py-4">
          <p className="text-[10px] font-extrabold uppercase tracking-wider text-muted">Storage Used</p>
          <p className="mt-1 text-2xl font-extrabold text-forest">
            {(storageBytes / 1024).toFixed(1)} <span className="text-xs font-semibold text-muted">KB</span>
          </p>
        </Card>
      </div>

      {/* Export & Import */}
      <Card>
        <h3 className="text-sm font-extrabold text-ink">Backup & Restore</h3>
        <p className="mt-0.5 text-xs text-muted">
          Export your complete matches and rules dataset as JSON for external backup or migration.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button onClick={handleExportBackup}>
            <Download className="h-4 w-4" />
            Download Full Backup JSON
          </Button>

          <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
            <Upload className="h-4 w-4" />
            Import Backup JSON
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept=".json,application/json"
            onChange={handleImportFile}
            className="hidden"
          />
        </div>
      </Card>

      {/* PWA Card */}
      <Card className="border-forest/20 bg-forest-50/40">
        <div className="flex items-center justify-between pb-1">
          <div className="flex items-center gap-2">
            <Smartphone className="h-4 w-4 text-forest" />
            <h3 className="text-sm font-extrabold text-ink">Progressive Web App (PWA)</h3>
          </div>
          <span className="rounded-full bg-forest px-2.5 py-0.5 text-[10px] font-black uppercase text-lime-400">
            {isStandalone ? 'Installed (Standalone)' : isInstalled ? 'Installed' : 'PWA Ready'}
          </span>
        </div>
        <p className="mt-1 text-xs text-muted">
          Install Turf Umpire on Android to score without Chrome browser navigation controls or URL bar.
        </p>
        <div className="mt-3">
          {!isStandalone && !isInstalled ? (
            <Button
              variant="secondary"
              onClick={async () => {
                if (canPromptNative) {
                  await promptInstall();
                } else {
                  setInstallModalOpen(true);
                }
              }}
              className="h-10 text-xs font-bold border-forest/30 text-forest"
            >
              <Smartphone className="h-3.5 w-3.5 mr-1.5" />
              Install Turf Umpire App
            </Button>
          ) : (
            <Button
              variant="secondary"
              onClick={() => setInstallModalOpen(true)}
              className="h-10 text-xs font-bold border-forest/30 text-forest"
            >
              <Smartphone className="h-3.5 w-3.5 mr-1.5" />
              App Mode Details
            </Button>
          )}
        </div>
      </Card>

      {/* Danger Zone */}
      <Card className="border-red-200">
        <h3 className="text-sm font-extrabold text-red-700">Storage Maintenance</h3>
        <p className="mt-0.5 text-xs text-muted">
          Reset demo records or purge all matches from local device memory.
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => setResetDemoModal(true)}>
            <RotateCcw className="h-4 w-4" />
            Restore Sample Demo Matches
          </Button>
          <Button variant="danger" onClick={() => setClearHistoryModal(true)}>
            <Trash2 className="h-4 w-4" />
            Clear All Stored Data
          </Button>
        </div>
      </Card>

      <ConfirmModal
        open={clearHistoryModal}
        title="Wipe All Data?"
        message="This will permanently delete all stored match history and active matches from this device. Rules will be kept."
        confirmLabel="Purge Everything"
        onConfirm={handleClearAll}
        onClose={() => setClearHistoryModal(false)}
      />

      <ConfirmModal
        open={resetDemoModal}
        title="Reset Demo Records?"
        message="This will re-seed the default sample matches for testing and demos."
        confirmLabel="Reset Demo Data"
        onConfirm={handleResetDemo}
        onClose={() => setResetDemoModal(false)}
      />

      <InstallAppModal
        open={installModalOpen}
        onClose={() => setInstallModalOpen(false)}
      />
    </div>
  );
}
