import { isDateOnly } from './date';

const numberFormat = new Intl.NumberFormat('ja-JP');

export const formatNumber = (value: number) => numberFormat.format(value);
export const formatYen = (value: number) => `¥${formatNumber(value)}`;

export const formatDate = (date: string) => {
  if (!isDateOnly(date)) return date;
  const [year, month, day] = date.split('-');
  return `${year}年${Number(month)}月${Number(day)}日`;
};
