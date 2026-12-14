import { recordDatabase, withDatabaseTransaction } from '../../../infrastructure/db/database';
import { FuelRepository } from '../../fuel/data/FuelRepository';
import type { FuelLog } from '../../fuel/domain/types';
import { MaintenanceRepository } from '../../maintenance/data/MaintenanceRepository';
import { parseRecords, type ImportRecord } from '../domain/records';

const recordKey = (item: FuelLog | ImportRecord) => {
  if ('fuelAmount' in item) {
    return JSON.stringify([
      'fuel', item.date, item.fuelType, item.fuelCost, item.fuelAmount, item.unitPrice ?? item.fuelCost / item.fuelAmount,
      item.tripDistance, item.mileage, item.wasPartialFill ?? false,
    ]);
  }
  return JSON.stringify(['maintenance', item.date, item.maintenanceType.trim(), item.cost, item.mileage, item.memo?.trim() || null]);
};

export type ImportChange = ImportRecord & { existingId?: string };

const findChanges = async (records: ImportChange[], db = recordDatabase) => {
  const fuel = await FuelRepository.list(db);
  const maintenance = await MaintenanceRepository.list(db);
  // 一致する給油が1件に決まる場合だけ、既存の燃費を補完できる。
  const existing = new Map<string, FuelLog | null>();
  for (const item of fuel) {
    const key = recordKey(item);
    existing.set(key, existing.has(key) ? null : item);
  }
  for (const item of maintenance) existing.set(recordKey(item), null);

  const changes = new Map<string, ImportChange>();
  for (const record of records) {
    const key = recordKey(record);
    const match = existing.get(key);
    if (match === null) continue;
    if (record.existingId && record.existingId !== match?.id) continue;
    if (!('fuelAmount' in record)) {
      changes.set(key, record);
      continue;
    }

    const prior = changes.get(key);
    const pending = prior && 'fuelAmount' in prior ? prior : undefined;
    const reportedEfficiency = match?.reportedEfficiency ?? pending?.reportedEfficiency ?? record.reportedEfficiency ?? null;
    const meterEfficiency = match?.meterEfficiency ?? pending?.meterEfficiency ?? record.meterEfficiency ?? null;
    if (match && reportedEfficiency === match.reportedEfficiency && meterEfficiency === match.meterEfficiency) continue;
    changes.set(key, { ...record, existingId: match?.id, reportedEfficiency, meterEfficiency });
  }
  return [...changes.values()];
};

export const previewImport = async (text: string) => {
  const parsed = parseRecords(text);
  const records = await findChanges(parsed);
  const fuelCount = records.filter((record) => 'fuelAmount' in record).length;
  const updates = records.filter((record) => record.existingId).length;
  return { records, updates, fuelCount, maintenanceCount: records.length - fuelCount, skipped: parsed.length - records.length };
};

export const saveImport = async (records: ImportChange[]) => {
  let saved = 0;
  await withDatabaseTransaction(async (db) => {
    // 確認画面を開いた後の登録や再試行でも重複しないよう、保存時に再確認する。
    const approvedUpdates = new Map(records.map((record) => [recordKey(record), record.existingId]));
    const changes = await findChanges(records, db);
    for (const record of changes) {
      if (!('fuelAmount' in record)) {
        await MaintenanceRepository.create(record, db);
      } else if (record.existingId) {
        if (approvedUpdates.get(recordKey(record)) !== record.existingId) continue;
        await FuelRepository.fillMissingEfficiency(record.existingId, record, db);
      } else {
        await FuelRepository.create(record, db);
      }
      saved++;
    }
  });
  return saved;
};
