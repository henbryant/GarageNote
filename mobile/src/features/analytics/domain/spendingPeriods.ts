import type { MonthlySummary } from './types';

export type Spending = { fuel: number; service: number; total: number };
export type SpendingPeriod = Spending & { key: string; label: string; future?: boolean };

const emptySpending: Spending = { fuel: 0, service: 0, total: 0 };

const spendingFromSummary = (summary: MonthlySummary): Spending => ({
  fuel: summary.fuelCostTotal,
  service: summary.maintenanceCostTotal,
  total: summary.totalCost,
});

export const buildSpendingPeriods = (series: MonthlySummary[], today: string) => {
  const year = today.slice(0, 4);
  const byMonth = new Map<string, Spending>();
  const byYear = new Map<string, Spending>([[year, emptySpending]]);

  for (const month of series) {
    const monthYear = month.month.slice(0, 4);
    const yearly = byYear.get(monthYear) ?? emptySpending;
    byMonth.set(month.month, spendingFromSummary(month));
    byYear.set(monthYear, {
      fuel: yearly.fuel + month.fuelCostTotal,
      service: yearly.service + month.maintenanceCostTotal,
      total: yearly.total + month.totalCost,
    });
  }

  const years: SpendingPeriod[] = [...byYear.entries()].sort(([a], [b]) => a.localeCompare(b)).map(([key, spending]) => ({
    key, label: `${Number(key)}年`, ...spending,
  }));
  const monthsFor = (selectedYear: string): SpendingPeriod[] => Array.from({ length: 12 }, (_, index) => {
    const key = `${selectedYear}-${String(index + 1).padStart(2, '0')}`;
    return { key, label: `${index + 1}月`, ...(byMonth.get(key) ?? emptySpending), future: key > today.slice(0, 7) };
  });

  return { years, monthsFor };
};

const averageThrough = (series: MonthlySummary[], year: string, today: string) => {
  const isCurrentYear = year === today.slice(0, 4);
  const months = isCurrentYear ? Number(today.slice(5, 7)) - 1 : 12;
  if (months <= 0) return null;

  const rows = series.filter(({ month }) => month.startsWith(`${year}-`) && (!isCurrentYear || month < today.slice(0, 7)));
  const total = rows.reduce((sum, row) => sum + row.totalCost, 0);
  const fuel = rows.reduce((sum, row) => sum + row.fuelCostTotal, 0);
  return {
    total: total / months,
    fuel: fuel / months,
    fuelMonths: rows.filter(({ fuelCostTotal }) => fuelCostTotal > 0).length,
  };
};

export const monthlySpendingAverage = (series: MonthlySummary[], year: string, today: string) => {
  const average = averageThrough(series, year, today);
  return average && { total: Math.round(average.total), fuel: Math.round(average.fuel) };
};

export const estimateAnnualFuel = (series: MonthlySummary[], today: string): number | null => {
  const average = averageThrough(series, today.slice(0, 4), today);
  return average && average.fuelMonths >= 2 ? Math.round(average.fuel * 12) : null;
};
