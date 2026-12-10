import { create } from 'zustand';
import { syncExpirationNotifications } from '../notifications/syncExpirationNotifications';
import { getNotificationPermission } from '../../infrastructure/notifications/notifications';
import { executeQuery, executeRun } from '../../infrastructure/db/database';
import { removeHomePhoto, saveHomePhoto } from '../../infrastructure/storage/homePhotoStorage';
import { isFuelType, type FuelType, type FuelUnit } from '../../features/fuel/domain/types';

type Preferences = {
  notificationsEnabled: boolean;
  fuelUnit: FuelUnit;
  defaultFuelType: FuelType;
  homeVehicleName: string;
  homePhotoReference: string;
};

type PermissionStatus = Awaited<ReturnType<typeof getNotificationPermission>>;

type SettingsState = Preferences & {
  loadPreferences: () => Promise<void>;
  setDefaultFuelType: (type: FuelType) => Promise<void>;
  permissionStatus: PermissionStatus;
  setNotificationsEnabled: (enabled: boolean) => Promise<void>;
  setFuelUnit: (unit: FuelUnit) => Promise<void>;
  setHomeVehicleName: (name: string) => Promise<void>;
  setHomePhoto: (uri: string | null) => Promise<void>;
  refreshPermissionStatus: () => Promise<void>;
};

const defaults: Preferences = {
  notificationsEnabled: true,
  fuelUnit: 'kmPerL',
  defaultFuelType: 'regular',
  homeVehicleName: '',
  homePhotoReference: '',
};

export const useSettingsStore = create<SettingsState>((set, get) => {
  let pendingWrite = Promise.resolve();
  let preferencesLoaded = false;
  let syncedPermission: PermissionStatus | undefined;
  const queueWrite = (operation: () => Promise<void>) => {
    // 連続操作でもタップした順に保存し、保存に成功した値を画面に反映する。
    const write = pendingWrite.then(operation);
    pendingWrite = write.catch(() => {});
    return write;
  };
  const writePreference = async <Key extends keyof Preferences>(key: Key, value: Preferences[Key]) => {
    await executeRun(
      'INSERT INTO app_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;',
      [key, String(value)],
    );
    set((state) => ({ ...state, [key]: value }));
  };
  const savePreference = <Key extends keyof Preferences>(key: Key, value: Preferences[Key]) => (
    queueWrite(() => writePreference(key, value))
  );

  return {
    ...defaults,
    loadPreferences: async () => {
      const rows = await executeQuery<{ key: string; value: string }>('SELECT key, value FROM app_settings;');
      const settings = new Map(rows.map(({ key, value }) => [key, value]));
      const fuelUnit = settings.get('fuelUnit');
      const fuelType = settings.get('defaultFuelType');
      set({
        notificationsEnabled: settings.get('notificationsEnabled') !== 'false',
        fuelUnit: fuelUnit === 'lPer100km' ? fuelUnit : defaults.fuelUnit,
        defaultFuelType: fuelType && isFuelType(fuelType) ? fuelType : defaults.defaultFuelType,
        homeVehicleName: settings.get('homeVehicleName')?.trim() ?? defaults.homeVehicleName,
        homePhotoReference: settings.get('homePhotoReference') ?? defaults.homePhotoReference,
      });
      preferencesLoaded = true;
    },
    setDefaultFuelType: (type) => savePreference('defaultFuelType', type),
    setFuelUnit: (unit) => savePreference('fuelUnit', unit),
    setHomeVehicleName: (name) => savePreference('homeVehicleName', name.trim()),
    setHomePhoto: (uri) => queueWrite(async () => {
      const previous = get().homePhotoReference;
      const next = uri ? await saveHomePhoto(uri) : '';
      try {
        await writePreference('homePhotoReference', next);
      } catch (error) {
        removeHomePhoto(next);
        throw error;
      }
      if (previous !== next) removeHomePhoto(previous);
    }),
    permissionStatus: 'undetermined',
    setNotificationsEnabled: async (enabled) => {
      await savePreference('notificationsEnabled', enabled);
      syncedPermission = undefined;
      await syncExpirationNotifications(() => get().notificationsEnabled);
    },
    refreshPermissionStatus: async () => {
      const permissionStatus = await getNotificationPermission();
      set({ permissionStatus });
      if (!preferencesLoaded || permissionStatus === syncedPermission) return;
      await syncExpirationNotifications(() => get().notificationsEnabled);
      syncedPermission = permissionStatus;
    },
  };
});
