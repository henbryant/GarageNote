import { getPendingResultAsync } from 'expo-image-picker';
import { Platform } from 'react-native';
import { enableScreens } from 'react-native-screens';
import { initializeDatabase } from '../infrastructure/db/database';
import { initializeNotifications } from '../infrastructure/notifications/notifications';
import { useMonitoringStore } from './store/useMonitoringStore';
import { useSettingsStore } from './store/useSettingsStore';

export const bootstrapApp = async (onDatabaseReady: () => void) => {
  // 画面のパフォーマンス最適化（RN Screens）
  enableScreens();
  // DB初期化（スキーマ適用）
  await initializeDatabase();
  void useMonitoringStore.getState().initialize();
  // 新規給油や通知同期の前に、端末に保存した設定を復元する。
  const settingsLoaded = await useSettingsStore.getState().loadPreferences()
    .then(() => true)
    .catch((error) => {
      console.error('Failed to load preferences:', error);
      return false;
    });
  // Androidが写真選択中にActivityを再生成した場合は、選択済みの写真を復元する。
  // 画面を表示する前に復元し、ユーザーの新しい選択を古い写真で上書きしない。
  if (settingsLoaded && Platform.OS === 'android') {
    await getPendingResultAsync().then((result) => {
      if (result && 'canceled' in result && !result.canceled && result.assets[0]) {
        return useSettingsStore.getState().setHomePhoto(result.assets[0].uri);
      }
    }).catch((error) => console.warn('Failed to recover the selected home photo:', error));
  }
  onDatabaseReady();
  if (!settingsLoaded) return;
  if (useSettingsStore.getState().notificationsEnabled) await initializeNotifications();
  await useSettingsStore.getState().refreshPermissionStatus();
};
