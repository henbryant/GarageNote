import { executeQuery, executeRun } from '../../../infrastructure/db/database';
import { createId } from '../../../shared/utils/id';
import type { VehicleInput, VehicleProfile } from '../domain/vehicleProfile';

const profileColumns = `
  id, name, manufacturer, model, model_year AS year, grade, powertrain,
  displacement_liters AS displacementLiters, notes, catalog_id AS catalogId, photo_uri AS photoUri
`;

export const VehicleRepository = {
  list: () => executeQuery<VehicleProfile>(
    `SELECT ${profileColumns} FROM vehicles ORDER BY created_at DESC, id DESC;`,
  ),

  async get(id: string): Promise<VehicleProfile | null> {
    const [profile] = await executeQuery<VehicleProfile>(
      `SELECT ${profileColumns} FROM vehicles WHERE id = ?;`,
      [id],
    );
    return profile ?? null;
  },

  async remove(id: string) {
    await executeRun('DELETE FROM vehicles WHERE id = ?;', [id]);
  },

  async save(input: VehicleInput, id?: string) {
    const values = [
      input.name, input.manufacturer, input.model, input.year, input.grade, input.powertrain,
      input.displacementLiters, input.notes, input.catalogId,
    ];
    if (id) {
      // 既に取り込まれた写真と作成日時は、車両情報を編集しても保持する。
      const result = await executeRun(
        `UPDATE vehicles SET name = ?, manufacturer = ?, model = ?, model_year = ?, grade = ?, powertrain = ?,
         displacement_liters = ?, notes = ?, catalog_id = ? WHERE id = ?;`,
        [...values, id],
      );
      if (result.changes === 0) throw new Error('Vehicle profile not found');
      return;
    }
    await executeRun(
      `INSERT INTO vehicles (name, manufacturer, model, model_year, grade, powertrain, displacement_liters, notes, catalog_id, id, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [...values, createId(), new Date().toISOString()],
    );
  },
};
