import { isDateOnly, localDateString } from '../../../shared/utils/date';
import { IconName } from '../../../shared/components/Icon';
import { ExpirationType } from '../domain/types';

export const expirationTypes: readonly { value: ExpirationType; label: string; icon: IconName }[] = [
  { value: 'vehicleInspection', label: '車検', icon: 'car' },
  { value: 'insurance', label: '保険', icon: 'shield' },
  { value: 'tireReplacement', label: 'タイヤ交換', icon: 'tire' },
];

export const daysUntil = (date: string) => (Date.parse(date) - Date.parse(localDateString())) / 86_400_000;

export const deadlineStatus = (date?: string) => {
  if (!date) return { label: '未設定', tone: 'neutral' } as const;
  if (!isDateOnly(date)) return { label: '日付を確認', tone: 'warning' } as const;
  const days = daysUntil(date);
  if (days < 0) return { label: '期限切れ', tone: 'danger' } as const;
  if (days === 0) return { label: '本日', tone: 'warning' } as const;
  return { label: `残り ${days} 日`, tone: days <= 30 ? 'warning' : 'neutral' } as const;
};
