export const toDateOnlyString = (date: Date) => date.toISOString().split('T')[0];

export const addDays = (dateString: string, days: number) => {
  const result = new Date(dateString);
  result.setUTCDate(result.getUTCDate() + days);
  return toDateOnlyString(result);
};

export const localDateString = (date = new Date()) =>
  `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;

export const isDateOnly = (value: string) => {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) && toDateOnlyString(date) === value;
};

export const daysInMonth = (year: number, month: number) => {
  if (month === 2) {
    const leap = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
    return leap ? 29 : 28;
  }
  return [4, 6, 9, 11].includes(month) ? 30 : 31;
};
