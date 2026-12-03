import { isDateOnly } from './date';

const numberFormat = new Intl.NumberFormat('ja-JP');

export const formatNumber = (value: number) => numberFormat.format(value);
export const formatMileage = (value: number | null) => value === null ? null : `${formatNumber(value)} km`;
export const formatYen = (value: number) => `¥${formatNumber(value)}`;

export const formatDate = (date: string | null) => {
  if (date === null) return '日付不明';
  if (!isDateOnly(date)) return date;
  const [year, month, day] = date.split('-');
  return `${year}年${Number(month)}月${Number(day)}日`;
};
