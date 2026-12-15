import type { HomePhotoBackup } from '../../../infrastructure/storage/homePhotoStorage';
import { isDateOnly } from '../../../shared/utils/date';
import { isFuelType } from '../../fuel/domain/types';

type BackupValue = string | number | null;
type BackupRow = Record<string, BackupValue>;
type Validator = (value: unknown) => boolean;

const text = (value: unknown): value is string => typeof value === 'string';
const date: Validator = (value) => text(value) && isDateOnly(value);
const number: Validator = (value) => typeof value === 'number' && Number.isFinite(value);
const nullable = (validate: Validator): Validator => (value) => value === null || validate(value);
const fuelType: Validator = (value) => text(value) && isFuelType(value);
const identity = { id: (value: unknown) => text(value) && value.length > 0, created_at: text };

const preferenceValues: Record<string, Validator> = {
  notificationsEnabled: (value) => value === 'true' || value === 'false',
  fuelUnit: (value) => value === 'kmPerL' || value === 'lPer100km',
  defaultFuelType: fuelType,
  homeVehicleName: text,
};

export const backupPreferenceKeys = Object.keys(preferenceValues);

// v1の列定義。SQLiteに列を追加しても、既存のバックアップ形式は変えない。
export const backupTables = [
  {
    name: 'fuel_logs',
    fields: {
      ...identity, date, mileage: nullable(number), fuel_amount: number, fuel_cost: number, fuel_type: fuelType,
      fuel_efficiency: nullable(number), reported_efficiency: nullable(number), meter_efficiency: nullable(number),
      unit_price: nullable(number), is_full_tank: (value: unknown) => value === null || value === 0 || value === 1,
      trip_distance: nullable((value) => typeof value === 'number' && Number.isFinite(value) && value > 0),
    },
  },
  {
    name: 'maintenance_logs',
    fields: {
      ...identity, date: nullable(date), mileage: nullable(number), maintenance_type: text, cost: number,
      memo: nullable(text), photo_uri: nullable(text),
    },
  },
  {
    name: 'expiration_items',
    fields: {
      ...identity,
      type: (value: unknown) => value === 'vehicleInspection' || value === 'insurance' || value === 'tireReplacement',
      expiration_date: date, reminder_date: date,
    },
  },
  {
    name: 'vehicles',
    fields: {
      ...identity, name: nullable(text), notes: nullable(text), photo_uri: nullable(text),
      manufacturer: nullable(text), model: nullable(text), model_year: nullable(number), grade: nullable(text),
      powertrain: nullable(text), displacement_liters: nullable(number), catalog_id: nullable(text),
      specifications_json: nullable(text),
    },
  },
  {
    name: 'app_settings',
    fields: { key: (value: unknown) => text(value) && backupPreferenceKeys.includes(value), value: text },
  },
] as const satisfies readonly { name: string; fields: Record<string, Validator> }[];

type BackupTable = (typeof backupTables)[number]['name'];

export const createBackup = () => ({
  format: 'garagenote-backup' as const,
  version: 1 as const,
  exportedAt: new Date().toISOString(),
  tables: { fuel_logs: [], maintenance_logs: [], expiration_items: [], vehicles: [], app_settings: [] } as Record<BackupTable, BackupRow[]>,
  homePhoto: null as HomePhotoBackup | null,
});

export type DataBackup = ReturnType<typeof createBackup>;

const asObject = (value: unknown): Record<string, unknown> => {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw new Error('バックアップの形式が正しくありません。');
  return value as Record<string, unknown>;
};

export const parseBackup = (content: string): DataBackup => {
  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    throw new Error('GarageNoteで出力したJSONファイルを選んでください。');
  }
  const backup = createBackup();
  const source = asObject(parsed);
  if (source.format !== backup.format) throw new Error('GarageNoteで出力したバックアップを選んでください。');
  if (source.version !== backup.version) throw new Error('このバージョンのバックアップには対応していません。');
  if (!text(source.exportedAt) || !Number.isFinite(Date.parse(source.exportedAt))) {
    throw new Error('バックアップの出力日時が正しくありません。');
  }
  backup.exportedAt = source.exportedAt;

  const tables = asObject(source.tables);
  for (const { name, fields } of backupTables) {
    const rows = tables[name];
    if (!Array.isArray(rows)) throw new Error('必要なデータがバックアップに含まれていません。');
    const entries = Object.entries<Validator>(fields);
    backup.tables[name] = rows.map((item: unknown) => {
      const row = asObject(item);
      const record: BackupRow = {};
      for (const [column, valid] of entries) {
        if (!valid(row[column])) throw new Error('バックアップに読み込めないデータがあります。');
        record[column] = row[column] as BackupValue;
      }
      if (name === 'app_settings' && !preferenceValues[record.key as string](record.value)) {
        throw new Error('バックアップの設定値が正しくありません。');
      }
      return record;
    });
  }

  if (source.homePhoto !== null) {
    const { extension, base64 } = asObject(source.homePhoto);
    if (!text(extension) || !/^(?:\.[a-z0-9]{1,10})?$/i.test(extension)
        || !text(base64) || !base64 || base64.length % 4 !== 0 || !/^[A-Za-z0-9+/]+={0,2}$/.test(base64)) {
      throw new Error('バックアップのホーム画像を読み込めません。');
    }
    backup.homePhoto = { extension, base64 };
  }
  return backup;
};
