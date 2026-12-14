import { executeRun, recordDatabase } from '../../../infrastructure/db/database';
import { createId } from '../../../shared/utils/id';
import { calculateFuelEfficiency, calculateLegacyFuelEfficiencies } from '../domain/fullTankEfficiency';
import { FuelLog, FuelLogCreateInput, FuelLogInput } from '../domain/types';

type FuelRow = {
  id: string;
  date: string;
  mileage: number | null;
  trip_distance: number | null;
  fuel_amount: number;
  fuel_cost: number;
  fuel_type: FuelLog['fuelType'];
  reported_efficiency: number | null;
  meter_efficiency: number | null;
  unit_price: number | null;
  is_full_tank: 0 | 1 | null;
  created_at: string;
};

const mapRow = (row: FuelRow): FuelLog => ({
  id: row.id,
  date: row.date,
  mileage: row.mileage,
  tripDistance: row.trip_distance,
  fuelAmount: row.fuel_amount,
  fuelCost: row.fuel_cost,
  fuelType: row.fuel_type,
  reportedEfficiency: row.reported_efficiency,
  meterEfficiency: row.meter_efficiency,
  unitPrice: row.unit_price,
  wasPartialFill: row.is_full_tank === 0,
  createdAt: row.created_at,
});

export const FuelRepository = {
  async list(db = recordDatabase): Promise<FuelLog[]> {
    const rows = await db.getAllAsync<FuelRow>(`SELECT * FROM fuel_logs ORDER BY date DESC, created_at DESC;`);
    const logs = rows.map(mapRow);
    const legacyEfficiencies = calculateLegacyFuelEfficiencies(logs);
    return logs.map((log) => ({
      ...log,
      fuelEfficiency: calculateFuelEfficiency(log.tripDistance, log.fuelAmount)
        ?? log.reportedEfficiency ?? legacyEfficiencies.get(log.id) ?? null,
    }));
  },

  async get(id: string): Promise<FuelLog | null> {
    const all = await FuelRepository.list();
    return all.find((log) => log.id === id) ?? null;
  },

  async create(input: FuelLogCreateInput, db = recordDatabase): Promise<FuelLog> {
    const id = createId();
    const createdAt = new Date().toISOString();
    await db.runAsync(
      `INSERT INTO fuel_logs (id, date, trip_distance, fuel_amount, fuel_cost, fuel_type, unit_price,
        created_at, mileage, is_full_tank, reported_efficiency, meter_efficiency)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [
        id,
        input.date,
        input.tripDistance,
        input.fuelAmount,
        input.fuelCost,
        input.fuelType,
        input.unitPrice,
        createdAt,
        input.mileage ?? null,
        input.wasPartialFill ? 0 : null,
        input.reportedEfficiency ?? null,
        input.meterEfficiency ?? null,
      ],
    );
    return {
      id,
      createdAt,
      mileage: null,
      fuelEfficiency: calculateFuelEfficiency(input.tripDistance, input.fuelAmount) ?? input.reportedEfficiency ?? null,
      ...input,
    };
  },

  async fillMissingEfficiency(id: string, input: FuelLogCreateInput, db = recordDatabase): Promise<void> {
    await db.runAsync(
      `UPDATE fuel_logs
       SET reported_efficiency = COALESCE(reported_efficiency, ?),
           meter_efficiency = COALESCE(meter_efficiency, ?)
       WHERE id = ?;`,
      [input.reportedEfficiency ?? null, input.meterEfficiency ?? null, id],
    );
  },

  async update(id: string, input: FuelLogInput): Promise<FuelLog> {
    await executeRun(
      `UPDATE fuel_logs
       SET date = ?, trip_distance = ?, fuel_amount = ?, fuel_cost = ?, fuel_type = ?, unit_price = ?
       WHERE id = ?;`,
      [
        input.date,
        input.tripDistance,
        input.fuelAmount,
        input.fuelCost,
        input.fuelType,
        input.unitPrice,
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
