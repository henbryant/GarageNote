import type { FuelLog } from './types';

export const calculateFuelEfficiency = (distance: number | null, liters: number) => {
  if (distance === null || distance <= 0 || !Number.isFinite(distance) || liters <= 0 || !Number.isFinite(liters)) return null;
  const efficiency = distance / liters;
  return Number.isFinite(efficiency) ? efficiency : null;
};

export const calculateLegacyFuelEfficiencies = (logs: FuelLog[]) => {
  const chronological = [...logs].sort((a, b) =>
    a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id),
  );
  // 同日の積算距離は、後から登録された記録も実際の走行順にそろえる。
  for (let first = 0; first < chronological.length;) {
    let end = first + 1;
    while (end < chronological.length && chronological[end].date === chronological[first].date) end++;
    const withMileage = chronological.slice(first, end)
      .filter((log): log is FuelLog & { mileage: number } => log.mileage !== null)
      .sort((a, b) => a.mileage - b.mileage);
    let next = 0;
    for (let index = first; index < end; index++) {
      if (chronological[index].mileage !== null) chronological[index] = withMileage[next++];
    }
    first = end;
  }
  const values = new Map<string, number>();
  let startMileage: number | null = null;
  let latestMileage: number | null = null;
  let liters = 0;

  for (const log of chronological) {
    const { mileage } = log;
    // 積算距離が戻った箇所をまたいで燃費を計算しない。
    if (mileage !== null) {
      if (latestMileage !== null && mileage < latestMileage) startMileage = null;
      latestMileage = mileage;
    }

    if (startMileage !== null) liters += log.fuelAmount;
    // 距離が空欄の給油も、次の満タンまでの給油量に含める。
    if ((log.wasPartialFill && log.tripDistance === null) || mileage === null) continue;

    // 給油間の距離を保存していない既存記録は、積算距離の差を使う。
    const efficiency = calculateFuelEfficiency(startMileage === null ? null : mileage - startMileage, liters);
    if (efficiency !== null) values.set(log.id, efficiency);
    startMileage = mileage;
    liters = 0;
  }
  return values;
};
