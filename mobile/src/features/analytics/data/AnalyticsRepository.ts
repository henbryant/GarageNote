import { executeQuery } from '../../../infrastructure/db/database';
import { MonthlySummary } from '../domain/types';

const buildSummary = (month: string, fuelCostTotal: number, maintenanceCostTotal: number): MonthlySummary => ({
  month,
  fuelCostTotal,
  maintenanceCostTotal,
  totalCost: fuelCostTotal + maintenanceCostTotal,
});

export const AnalyticsRepository = {
  async getMonthlySummary(month: string): Promise<MonthlySummary> {
    const fuelRows = await executeQuery<{ total: number }>(
      `SELECT COALESCE(SUM(fuel_cost), 0) as total FROM fuel_logs WHERE strftime('%Y-%m', date) = ?;`,
      [month],
    );
    const maintenanceRows = await executeQuery<{ total: number }>(
      `SELECT COALESCE(SUM(cost), 0) as total FROM maintenance_logs WHERE strftime('%Y-%m', date) = ?;`,
      [month],
    );
    const fuelTotal = fuelRows[0]?.total ?? 0;
    const maintenanceTotal = maintenanceRows[0]?.total ?? 0;
    return buildSummary(month, fuelTotal, maintenanceTotal);
  },

  async getMonthlySeries(range: { from: string; to: string }): Promise<MonthlySummary[]> {
    const { from, to } = range;
    const rows = await executeQuery<{ month: string; fuel: number; maintenance: number }>(
      `WITH costs AS (
        SELECT strftime('%Y-%m', date) AS month, fuel_cost AS fuel, 0 AS maintenance
        FROM fuel_logs WHERE date BETWEEN ? AND ?
        UNION ALL
        SELECT strftime('%Y-%m', date) AS month, 0 AS fuel, cost AS maintenance
        FROM maintenance_logs WHERE date BETWEEN ? AND ?
      )
      SELECT month, SUM(fuel) AS fuel, SUM(maintenance) AS maintenance
      FROM costs WHERE month IS NOT NULL
      GROUP BY month ORDER BY month;`,
      [from, to, from, to],
    );
    return rows.map(({ month, fuel, maintenance }) => buildSummary(month, fuel, maintenance));
  },
};
