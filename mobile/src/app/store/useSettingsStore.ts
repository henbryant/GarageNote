import { create } from 'zustand';
import { ExpirationRepository } from '../../features/expiration/data/ExpirationRepository';
import {
  cancelExpirationNotification,
  getNotificationPermission,
  scheduleExpirationNotification,
} from '../../infrastructure/notifications/notifications';
import { executeQuery, executeRun } from '../../infrastructure/db/database';
import { isFuelType, type FuelType, type FuelUnit } from '../../features/fuel/domain/types';
import { ExpirationType } from '../../features/expiration/domain/types';

type PermissionStatus = 'granted' | 'denied' | 'undetermined';

type SettingsState = {
  notificationsEnabled: boolean;
  fuelUnit: FuelUnit;
  defaultFuelType: FuelType;
  loadDefaultFuelType: () => Promise<void>;
  setDefaultFuelType: (type: FuelType) => Promise<void>;
  permissionStatus: PermissionStatus;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  setFuelUnit: (unit: FuelUnit) => void;
  refreshPermissionStatus: () => Promise<void>;
};

const labels: Record<ExpirationType, string> = {
  vehicleInspection: '車検',
  insurance: '保険',
  tireReplacement: 'タイヤ交換',
};

const defaultFuelTypeKey = 'defaultFuelType';
let pendingFuelTypeWrite = Promise.resolve();

export const useSettingsStore = create<SettingsState>((set) => ({
  notificationsEnabled: true,
  fuelUnit: 'kmPerL',
  defaultFuelType: 'regular',
  loadDefaultFuelType: async () => {
    const [setting] = await executeQuery<{ value: string }>(
      'SELECT value FROM app_settings WHERE key = ?;',
      [defaultFuelTypeKey],
    );
    if (setting && isFuelType(setting.value)) set({ defaultFuelType: setting.value });
  },
  setDefaultFuelType: (defaultFuelType) => {
    // 連続で選択しても、タップした順に保存する。
    const update = pendingFuelTypeWrite.then(async () => {
      await executeRun(
        'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;',
        [defaultFuelTypeKey, defaultFuelType],
      );
      set({ defaultFuelType });
    });
    pendingFuelTypeWrite = update.catch(() => {}); // 失敗は呼び出し元へ返し、次の保存は続ける。
    return update;
  },
  permissionStatus: 'undetermined',
  setNotificationsEnabled: async (enabled) => {
    // 権限がない場合はONにできない
    if (enabled) {
      const status = await getNotificationPermission();
      if (status !== 'granted') {
        set({ notificationsEnabled: false, permissionStatus: status });
        return;
      }
    }
    set({ notificationsEnabled: enabled });
    const items = await ExpirationRepository.list();
    if (!enabled) {
      // OFF時は全通知キャンセル
      await Promise.all(items.map((item) => cancelExpirationNotification(item.id)));
      return;
    }
    // ON時は全通知を再スケジュール
    await Promise.all(
      items.map((item) =>
        scheduleExpirationNotification(
          item.id,
          '期限リマインド',
          item.reminderDate,
          `${labels[item.type]}の期限が近づいています`,
        ),
      ),
    );
  },
  setFuelUnit: (unit) => set({ fuelUnit: unit }),
  refreshPermissionStatus: async () => {
    const status = await getNotificationPermission();
    set({ permissionStatus: status });
  },
}));
