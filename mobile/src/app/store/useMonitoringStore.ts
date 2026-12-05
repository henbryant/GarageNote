import { create } from 'zustand';
import { executeQuery, executeRun } from '../../infrastructure/db/database';
import {
  applyMonitoringPreference, discardPendingCrashReports, monitoringAvailable,
} from '../../infrastructure/monitoring/firebaseMonitoring';

type MonitoringState = {
  allowed: boolean;
  ready: boolean;
  saving: boolean;
  error: boolean;
  requestedChoice: boolean | null;
  initialize: () => Promise<void>;
  setAllowed: (allowed: boolean) => Promise<void>;
};

const settingKey = 'firebaseMonitoringAllowed';

const saveChoice = (allowed: boolean) => executeRun(
  'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;',
  [settingKey, String(allowed)],
);

export const useMonitoringStore = create<MonitoringState>((set, get) => ({
  allowed: false,
  ready: false,
  saving: false,
  error: false,
  requestedChoice: null,
  initialize: async () => {
    if (!monitoringAvailable) return;
    set({ ready: false, error: false, requestedChoice: null });
    let allowed = false;
    let error = false;
    try {
      const [setting] = await executeQuery<{ value: string }>(
        'SELECT value FROM app_settings WHERE key = ?;',
        [settingKey],
      );
      allowed = setting?.value === 'true';
    } catch {
      error = true;
    }
    try {
      // 読み込みに失敗した場合も収集を無効にする。
      await applyMonitoringPreference(allowed);
    } catch {
      error = true;
    }
    set({ allowed, ready: true, error });
  },
  setAllowed: async (allowed) => {
    const current = get();
    if (!current.ready || current.saving) return;
    set({ saving: true, error: false, requestedChoice: allowed });
    try {
      if (allowed) {
        if (!current.allowed) await discardPendingCrashReports();
        await saveChoice(true);
        set({ allowed: true });
        await applyMonitoringPreference(true);
      } else {
        const [saved, applied] = await Promise.allSettled([
          saveChoice(false),
          applyMonitoringPreference(false, true),
        ]);
        if (saved.status === 'fulfilled') set({ allowed: false });
        if (saved.status === 'rejected' || applied.status === 'rejected') set({ error: true });
      }
    } catch {
      set({ error: true });
    } finally {
      set({ saving: false });
    }
  },
}));
