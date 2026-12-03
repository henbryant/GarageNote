import type { FuelLog, FuelUnit } from '../domain/types';

const numberFormat = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 2 });

const formatFuelEfficiency = (value: number | null | undefined, unit: FuelUnit) => {
  if (value == null || !Number.isFinite(value) || value <= 0) return null;
  return unit === 'kmPerL'
    ? `${numberFormat.format(value)} km/L`
    : `${numberFormat.format(100 / value)} L/100 km`;
};

export const describeFuelEfficiency = (item: Pick<FuelLog, 'fuelEfficiency' | 'meterEfficiency'>, unit: FuelUnit) => {
  const measured = formatFuelEfficiency(item.fuelEfficiency, unit);
  const meter = formatFuelEfficiency(item.meterEfficiency, unit);

  // 満タン法の値を優先し、メーター値だけの場合は出典が分かるように表示する。
  return {
    title: measured ?? (meter ? `${meter}（メーター）` : '燃費未計測'),
    secondaryReading: measured ? meter : null,
  };
};
