import { executeQuery, executeRun } from '../../../infrastructure/db/database';
import { createId } from '../../../shared/utils/id';
import { FuelLog, FuelLogInput } from '../domain/types';

type FuelRow = {
  id: string;
  date: string;
  mileage: number | null;
  fuel_amount: number;
  fuel_cost: number;
  fuel_type: FuelLog['fuelType'];
  reported_efficiency: number | null;
  meter_efficiency: number | null;
  unit_price: number | null;
  created_at: string;
};

const mapRow = (row: FuelRow): FuelLog => ({
  id: row.id,
  date: row.date,
  mileage: row.mileage,
  fuelAmount: row.fuel_amount,
  fuelCost: row.fuel_cost,
  fuelType: row.fuel_type,
  reportedEfficiency: row.reported_efficiency,
  meterEfficiency: row.meter_efficiency,
  unitPrice: row.unit_price,
  createdAt: row.created_at,
});

const getPreviousMileage = async (mileage: number) => {
  const rows = await executeQuery<{ mileage: number }>(
    `SELECT mileage FROM fuel_logs WHERE mileage < ? ORDER BY mileage DESC LIMIT 1;`,
    [mileage],
  );
  return rows[0]?.mileage ?? null;
};

const calculateEfficiency = (previousMileage: number | null, currentMileage: number, fuelAmount: number) => {
  if (previousMileage === null) return null;
  const distance = currentMileage - previousMileage;
  if (distance <= 0 || fuelAmount <= 0) return null;
  return Number((distance / fuelAmount).toFixed(2));
};

export const FuelRepository = {
  async list(): Promise<FuelLog[]> {
    const rows = await executeQuery<FuelRow>(`SELECT * FROM fuel_logs ORDER BY date DESC, created_at DESC;`);
    const logs = rows.map(mapRow);
    const sorted = logs
      .filter((log): log is FuelLog & { mileage: number } => log.mileage !== null)
      .sort((a, b) => a.mileage - b.mileage);
    const efficiencyMap = new Map<string, number | null>();
    sorted.forEach((log, index) => {
      const previousMileage = sorted[index - 1]?.mileage ?? null;
      efficiencyMap.set(log.id, calculateEfficiency(previousMileage, log.mileage, log.fuelAmount));
    });
    return logs.map((log) => ({
      ...log,
      fuelEfficiency: log.reportedEfficiency ?? efficiencyMap.get(log.id) ?? null,
    }));
  },

  async get(id: string): Promise<FuelLog | null> {
    const all = await FuelRepository.list();
    return all.find((log) => log.id === id) ?? null;
  },

  async create(input: FuelLogInput): Promise<FuelLog> {
    const id = createId();
    const createdAt = new Date().toISOString();
    const fuelEfficiency = input.mileage === null
      ? null
      : calculateEfficiency(await getPreviousMileage(input.mileage), input.mileage, input.fuelAmount);
    await executeRun(
      `INSERT INTO fuel_logs (id, date, mileage, fuel_amount, fuel_cost, fuel_type, fuel_efficiency, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        input.date,
        input.mileage,
        input.fuelAmount,
        input.fuelCost,
        input.fuelType,
        fuelEfficiency,
        createdAt,
      ],
    );
    return {
      id,
      createdAt,
      fuelEfficiency,
      ...input,
    };
  },

  async update(id: string, input: FuelLogInput): Promise<FuelLog> {
    const fuelEfficiency = input.mileage === null
      ? null
      : calculateEfficiency(await getPreviousMileage(input.mileage), input.mileage, input.fuelAmount);
    await executeRun(
      `UPDATE fuel_logs
       SET date = ?, mileage = ?, fuel_amount = ?, fuel_cost = ?, fuel_type = ?, fuel_efficiency = ?
       WHERE id = ?;`,
      [
        input.date,
        input.mileage,
        input.fuelAmount,
        input.fuelCost,
        input.fuelType,
        fuelEfficiency,
        id,
      ],
    );
    const updated = await FuelRepository.get(id);
    if (!updated) {
      throw new Error('Fuel log not found after update');
    }
    return updated;
  },

  async remove(id: string): Promise<void> {
    await executeRun(`DELETE FROM fuel_logs WHERE id = ?;`, [id]);
  },
};
