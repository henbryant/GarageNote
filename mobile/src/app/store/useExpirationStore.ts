import { create } from 'zustand';
import { ExpirationItem, ExpirationType } from '../../features/expiration/domain/types';
import { useSettingsStore } from './useSettingsStore';
import { getExpirationItems, upsertExpiration } from '../../features/expiration/usecases/expirationUseCases';
import { syncExpirationNotifications } from '../notifications/syncExpirationNotifications';

type ExpirationState = {
  items: ExpirationItem[];
  loading: boolean;
  load: () => Promise<void>;
  upsert: (type: ExpirationType, expirationDate: string) => Promise<boolean>;
};

export const useExpirationStore = create<ExpirationState>((set) => ({
  items: [],
  loading: false,
  load: async () => {
    set({ loading: true });
    // 期限一覧取得（UseCase経由）
    const items = await getExpirationItems();
    set({ items, loading: false });
  },
  upsert: async (type, expirationDate) => {
    set({ loading: true });
    try {
      const saved = await upsertExpiration(type, expirationDate);
      set(({ items }) => ({ items: [...items.filter((item) => item.type !== type), saved] }));
      try {
        await syncExpirationNotifications(() => useSettingsStore.getState().notificationsEnabled, type);
        return true;
      } catch (error) {
        console.error('Failed to sync the saved expiration notification:', error);
        return false;
      }
    } finally {
      set({ loading: false });
    }
  },
}));
