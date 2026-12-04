import { ExpirationRepository } from '../../features/expiration/data/ExpirationRepository';
import {
  cancelExpirationNotification,
  getNotificationPermission,
  scheduleExpirationNotification,
} from '../../infrastructure/notifications/notifications';
import { ExpirationType } from '../../features/expiration/domain/types';

const labels: Record<ExpirationType, string> = {
  vehicleInspection: '車検',
  insurance: '保険',
  tireReplacement: 'タイヤ交換',
};

let pendingSync = Promise.resolve();

export const syncExpirationNotifications = (isEnabled: () => boolean, editedType?: ExpirationType) => {
  // 起動・設定変更・期限編集からの同期を直列化し、古い予約が後から上書きしないようにする。
  const sync = pendingSync.then(async () => {
    const edited = editedType ? await ExpirationRepository.getByType(editedType) : null;
    const items = editedType ? (edited ? [edited] : []) : await ExpirationRepository.list();
    // 編集前の通知は、変更後の予約が失敗した場合にも送らない。
    if (edited) await cancelExpirationNotification(edited.id);
    const permitted = isEnabled() && await getNotificationPermission() === 'granted';
    const now = Date.now();
    const results = await Promise.allSettled(items.map(async (item) => {
      const triggerDate = new Date(item.reminderDate);
      if (!permitted || !(triggerDate.getTime() > now)) {
        if (item !== edited) await cancelExpirationNotification(item.id);
        return;
      }
      await scheduleExpirationNotification(
        item.id,
        '期限リマインド',
        triggerDate,
        `${labels[item.type]}の期限が近づいています`,
      );
    }));
    const failure = results.find((result) => result.status === 'rejected');
    if (failure) throw failure.reason;
  });
  pendingSync = sync.catch(() => {});
  return sync;
};
