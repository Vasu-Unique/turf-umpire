import { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import { RotateCcw, Save, Info } from 'lucide-react';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { ConfirmModal } from '@/components/ui/modals';
import { DEFAULT_RULES, type MatchRules } from '@/features/scoring/engine';
import { useRulesQuery, useUpdateRulesMutation, useResetRulesMutation } from '@/services/queries/matchQueries';

export function AdminRulesTab() {
  const { data: serverRules, isLoading } = useRulesQuery();
  const updateMutation = useUpdateRulesMutation();
  const resetMutation = useResetRulesMutation();

  const [form, setForm] = useState<MatchRules>(DEFAULT_RULES);
  const [resetModalOpen, setResetModalOpen] = useState(false);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);

  useEffect(() => {
    if (serverRules) {
      setForm(serverRules);
      setHasUnsavedChanges(false);
    }
  }, [serverRules]);

  function handleChange<K extends keyof MatchRules>(key: K, value: MatchRules[K]) {
    setForm((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  }

  function handleSave() {
    updateMutation.mutate(form, {
      onSuccess: () => {
        setHasUnsavedChanges(false);
        toast.success('Rules updated successfully');
      },
      onError: () => {
        toast.error('Failed to save rules');
      },
    });
  }

  function handleReset() {
    resetMutation.mutate(undefined, {
      onSuccess: (defaults) => {
        setForm(defaults);
        setHasUnsavedChanges(false);
        toast.info('Rules reset to match defaults');
      },
    });
  }

  if (isLoading) {
    return <div className="py-12 text-center text-sm text-muted">Loading rules configuration…</div>;
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-extrabold text-ink">Cricket Rules Configuration</h2>
          <p className="text-xs text-muted">
            Configure delivery values, extras, legal ball counts, and match specifics.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={() => setResetModalOpen(true)}
            disabled={updateMutation.isPending}
          >
            <RotateCcw className="h-4 w-4" />
            Reset to Default
          </Button>
          <Button
            size="sm"
            onClick={handleSave}
            disabled={!hasUnsavedChanges || updateMutation.isPending}
          >
            <Save className="h-4 w-4" />
            {updateMutation.isPending ? 'Saving…' : 'Save Rules'}
          </Button>
        </div>
      </div>

      {hasUnsavedChanges && (
        <div className="flex items-center gap-2 rounded-xl border border-amber-300 bg-amber-50 px-4 py-2 text-xs font-semibold text-amber-800">
          <Info className="h-4 w-4 text-amber-600" />
          You have unsaved rules changes. Tap "Save Rules" to apply them to upcoming matches.
        </div>
      )}

      {/* Rules Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Wide Deliveries Card */}
        <Card>
          <h3 className="text-sm font-extrabold text-ink">Wide Deliveries</h3>
          <p className="mt-0.5 text-xs text-muted">Configure runs awarded and legal ball counting for wides.</p>

          <div className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-bold text-ink">Wide Run Value</label>
              <div className="mt-1 flex items-center gap-2">
                {[1, 2, 3, 4].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => handleChange('wideRunValue', v)}
                    className={`h-9 flex-1 rounded-lg border text-xs font-bold transition-colors ${
                      form.wideRunValue === v
                        ? 'border-forest bg-forest text-lime-400'
                        : 'border-line bg-white text-ink hover:border-forest/40'
                    }`}
                  >
                    +{v} run{v > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-offwhite/50 p-3">
              <div>
                <p className="text-xs font-bold text-ink">Re-bowl Wide</p>
                <p className="text-[11px] text-muted">
                  {form.wideRebowled
                    ? 'Wide does not count as a legal ball and must be re-bowled (Standard turf)'
                    : 'Wide counts as a legal delivery toward the over'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.wideRebowled}
                onChange={(e) => handleChange('wideRebowled', e.target.checked)}
                className="h-4 w-4 rounded border-line text-forest focus:ring-forest"
              />
            </label>
          </div>
        </Card>

        {/* No-Ball Deliveries Card */}
        <Card>
          <h3 className="text-sm font-extrabold text-ink">No-Ball Deliveries</h3>
          <p className="mt-0.5 text-xs text-muted">Configure penalty runs, re-bowling, and free hits.</p>

          <div className="mt-4 space-y-3">
            <div>
              <label className="text-xs font-bold text-ink">No-Ball Run Value</label>
              <div className="mt-1 flex items-center gap-2">
                {[1, 2, 3, 4].map((v) => (
                  <button
                    key={v}
                    type="button"
                    onClick={() => handleChange('noBallRunValue', v)}
                    className={`h-9 flex-1 rounded-lg border text-xs font-bold transition-colors ${
                      form.noBallRunValue === v
                        ? 'border-forest bg-forest text-lime-400'
                        : 'border-line bg-white text-ink hover:border-forest/40'
                    }`}
                  >
                    +{v} run{v > 1 ? 's' : ''}
                  </button>
                ))}
              </div>
            </div>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-offwhite/50 p-3">
              <div>
                <p className="text-xs font-bold text-ink">Re-bowl No-Ball</p>
                <p className="text-[11px] text-muted">
                  {form.noBallRebowled
                    ? 'No-ball does not count as a legal ball (Standard)'
                    : 'No-ball counts as a legal ball'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.noBallRebowled}
                onChange={(e) => handleChange('noBallRebowled', e.target.checked)}
                className="h-4 w-4 rounded border-line text-forest focus:ring-forest"
              />
            </label>

            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-offwhite/50 p-3">
              <div>
                <p className="text-xs font-bold text-ink">Free Hit on Next Ball</p>
                <p className="text-[11px] text-muted">
                  {form.noBallFreeHit
                    ? 'Next ball is marked as a Free Hit'
                    : 'No free hit awarded (Common in casual turf games)'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.noBallFreeHit}
                onChange={(e) => handleChange('noBallFreeHit', e.target.checked)}
                className="h-4 w-4 rounded border-line text-forest focus:ring-forest"
              />
            </label>
          </div>
        </Card>

        {/* Wickets Card */}
        <Card>
          <h3 className="text-sm font-extrabold text-ink">Wickets</h3>
          <p className="mt-0.5 text-xs text-muted">Configure wicket tracking and innings limits.</p>

          <div className="mt-4 space-y-3">
            <label className="flex cursor-pointer items-center justify-between rounded-xl border border-line bg-offwhite/50 p-3">
              <div>
                <p className="text-xs font-bold text-ink">Track Wickets</p>
                <p className="text-[11px] text-muted">
                  {form.wicketsEnabled
                    ? 'Wickets are tracked and displayed on the score panel (e.g. 45/2)'
                    : 'Wickets disabled (Standard for runs-only box matches)'}
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.wicketsEnabled}
                onChange={(e) => handleChange('wicketsEnabled', e.target.checked)}
                className="h-4 w-4 rounded border-line text-forest focus:ring-forest"
              />
            </label>

            {form.wicketsEnabled && (
              <div className="rounded-lg bg-offwhite p-3 border border-line">
                <label className="text-xs font-bold text-ink">Maximum Wickets (All Out)</label>
                <div className="mt-1 flex items-center gap-2">
                  {[6, 8, 10].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => handleChange('maxWickets', w)}
                      className={`h-8 flex-1 rounded-md border text-xs font-bold ${
                        form.maxWickets === w
                          ? 'border-forest bg-forest text-lime-400'
                          : 'border-line bg-white text-ink'
                      }`}
                    >
                      {w} wickets
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </Card>
      </div>

      <ConfirmModal
        open={resetModalOpen}
        title="Reset Rules to Default?"
        message="This will restore all match rules to sensible defaults (1-run re-bowled wides, 1-run re-bowled no-balls, wickets off)."
        confirmLabel="Reset Rules"
        onConfirm={handleReset}
        onClose={() => setResetModalOpen(false)}
      />
    </div>
  );
}
