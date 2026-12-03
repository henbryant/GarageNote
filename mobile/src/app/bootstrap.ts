import { enableScreens } from 'react-native-screens';
import { initializeDatabase } from '../infrastructure/db/database';
import { initializeNotifications } from '../infrastructure/notifications/notifications';
import { useSettingsStore } from './store/useSettingsStore';
import { syncExpirationNotifications } from './notifications/syncExpirationNotifications';

export const bootstrapApp = async (onDatabaseReady: () => void) => {
  // 画面のパフォーマンス最適化（RN Screens）
  enableScreens();
  // DB初期化（スキーマ適用）
  await initializeDatabase();
  // 新規給油フォームが開く前に既定の油種を復元する。
  await useSettingsStore.getState().loadDefaultFuelType().catch((error) => {
    console.error('Failed to load default fuel type:', error);
  });
  onDatabaseReady();
  // 通知権限の初期化
  await initializeNotifications();
  // 期限通知の再同期
  await syncExpirationNotifications();
};
