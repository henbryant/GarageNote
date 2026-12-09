import { executeQuery, executeRun } from '../../../infrastructure/db/database';
import { createId } from '../../../shared/utils/id';
import type { VehicleInput, VehicleProfile } from '../domain/vehicleProfile';
import { specificationFields, type VehicleSpecifications } from '../domain/vehicleSpecifications';

const profileColumns = `
  id, name, manufacturer, model, model_year AS year, grade, powertrain,
  displacement_liters AS displacementLiters, notes, catalog_id AS catalogId, photo_uri AS photoUri,
  specifications_json AS specificationsJson
`;

type VehicleRow = Omit<VehicleProfile, 'specifications'> & { specificationsJson: string | null };

const toProfile = ({ specificationsJson, ...profile }: VehicleRow): VehicleProfile => {
  if (specificationsJson === null) return { ...profile, specifications: null };
  const specifications: VehicleSpecifications = {};
  try {
    const stored = JSON.parse(specificationsJson);
    for (const { key } of specificationFields) {
      const value = stored?.[key];
      if (value === null || typeof value === 'string') specifications[key] = value;
    }
  } catch {
    // 資料の他の項目は、詳細諸元を読み込めなくても表示できるようにする。
  }
  return { ...profile, specifications };
};

export const VehicleRepository = {
  async list() {
    const rows = await executeQuery<VehicleRow>(`SELECT ${profileColumns} FROM vehicles ORDER BY created_at DESC, id DESC;`);
    return rows.map(toProfile);
  },

  async get(id: string): Promise<VehicleProfile | null> {
    const [profile] = await executeQuery<VehicleRow>(
      `SELECT ${profileColumns} FROM vehicles WHERE id = ?;`,
      [id],
    );
    return profile ? toProfile(profile) : null;
  },

  async remove(id: string) {
    await executeRun('DELETE FROM vehicles WHERE id = ?;', [id]);
  },

  async save(input: VehicleInput, id?: string) {
    const values = [
      input.name, input.manufacturer, input.model, input.year, input.grade, input.powertrain,
      input.displacementLiters, input.notes, input.catalogId, JSON.stringify(input.specifications),
    ];
    if (id) {
      // 既に取り込まれた写真と作成日時は、車両情報を編集しても保持する。
      const result = await executeRun(
        `UPDATE vehicles SET name = ?, manufacturer = ?, model = ?, model_year = ?, grade = ?, powertrain = ?,
         displacement_liters = ?, notes = ?, catalog_id = ?, specifications_json = ? WHERE id = ?;`,
        [...values, id],
      );
      if (result.changes === 0) throw new Error('Vehicle profile not found');
      return;
    }
    await executeRun(
      `INSERT INTO vehicles (name, manufacturer, model, model_year, grade, powertrain, displacement_liters,
       notes, catalog_id, specifications_json, id, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?);`,
      [...values, createId(), new Date().toISOString()],
    );
  },
};
