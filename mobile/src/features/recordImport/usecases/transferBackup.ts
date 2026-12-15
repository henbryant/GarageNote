import { getDocumentAsync } from 'expo-document-picker';
import { Directory, File, Paths } from 'expo-file-system';
import { isAvailableAsync, shareAsync } from 'expo-sharing';
import { withDatabaseTransaction } from '../../../infrastructure/db/database';
import { readHomePhotoForBackup, removeHomePhoto, restoreHomePhotoFromBackup } from '../../../infrastructure/storage/homePhotoStorage';
import { localDateString } from '../../../shared/utils/date';
import { createId } from '../../../shared/utils/id';
import { backupPreferenceKeys, backupTables, createBackup, parseBackup, type DataBackup } from '../domain/backup';

const homePhotoKey = 'homePhotoReference';
const jsonMimeType = 'application/json';
const shareFileLifetime = 24 * 60 * 60 * 1000;

const removeTemporaryFile = (file: File) => {
  try {
    if (file.exists) file.delete();
  } catch {
    // 一時ファイルはOSのキャッシュ削除でも回収される。
  }
};

export const exportBackup = async () => {
  if (!await isAvailableAsync()) throw new Error('この端末ではファイルの共有を利用できません。');

  const backup = createBackup();
  await withDatabaseTransaction(async (db) => {
    for (const { name, fields } of backupTables) {
      const columns = Object.keys(fields).join(', ');
      if (name === 'app_settings') {
        const keys = [...backupPreferenceKeys, homePhotoKey];
        const settings = await db.getAllAsync<{ key: string; value: string }>(
          `SELECT ${columns} FROM app_settings WHERE key IN (${keys.map(() => '?').join(', ')});`, keys,
        );
        backup.tables.app_settings = settings.filter(({ key }) => key !== homePhotoKey);
        const reference = settings.find(({ key }) => key === homePhotoKey)?.value;
        if (reference) backup.homePhoto = await readHomePhotoForBackup(reference);
      } else {
        backup.tables[name] = await db.getAllAsync<DataBackup['tables'][typeof name][number]>(`SELECT ${columns} FROM ${name};`);
      }
    }
  });

  const directory = new Directory(Paths.cache, 'garagenote-backups');
  directory.create({ idempotent: true, intermediates: true });
  const cutoff = Date.now() - shareFileLifetime;
  for (const entry of directory.list()) {
    if (entry instanceof File && (entry.modificationTime ?? Infinity) < cutoff) removeTemporaryFile(entry);
  }
  const file = new File(directory, `GarageNote-${localDateString()}-${createId()}.json`);
  try {
    await file.write(JSON.stringify(backup));
    // Androidでは共有先がファイルを読むまでキャッシュに残す。
    await shareAsync(file.uri, { mimeType: jsonMimeType, UTI: 'public.json', dialogTitle: 'GarageNoteのバックアップを保存・共有' });
  } catch (error) {
    removeTemporaryFile(file);
    throw error;
  }
};

export const selectBackup = async () => {
  const result = await getDocumentAsync({ copyToCacheDirectory: true });
  if (result.canceled) return null;
  const file = new File(result.assets[0].uri);
  try {
    return parseBackup(await file.text());
  } finally {
    removeTemporaryFile(file);
  }
};

export const restoreBackup = async (backup: DataBackup) => {
  let imageReference: string | undefined;
  let added = 0;
  try {
    await withDatabaseTransaction(async (db) => {
      for (const { name, fields } of backupTables) {
        const columns = Object.keys(fields);
        const placeholders = columns.map(() => '?').join(', ');
        const insert = `INSERT INTO ${name} (${columns.join(', ')}) VALUES (${placeholders}) ON CONFLICT DO NOTHING;`;
        for (const record of backup.tables[name]) {
          const { changes } = await db.runAsync(insert, columns.map((column) => record[column]));
          if (name !== 'app_settings') added += changes;
        }
      }
      if (backup.homePhoto) {
        const [existing] = await db.getAllAsync('SELECT 1 FROM app_settings WHERE key = ?;', [homePhotoKey]);
        if (!existing) {
          imageReference = await restoreHomePhotoFromBackup(backup.homePhoto);
          await db.runAsync('INSERT INTO app_settings (key, value) VALUES (?, ?);', [homePhotoKey, imageReference]);
        }
      }
    });
  } catch (error) {
    if (imageReference) removeHomePhoto(imageReference);
    throw error;
  }
  return added;
};
