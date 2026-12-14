import { openDatabaseAsync, type SQLiteBindParams, type SQLiteDatabase } from 'expo-sqlite';
import { migrations, schemaVersion } from './schema';

let connection: SQLiteDatabase | undefined;
let initialization: Promise<SQLiteDatabase> | undefined;

const applyMigrations = async (db: SQLiteDatabase) => {
  const currentVersion = (await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version;'))?.user_version ?? 0;
  if (currentVersion >= schemaVersion) return;

  await db.withTransactionAsync(async () => {
    for (let version = currentVersion + 1; version <= schemaVersion; version += 1) {
      for (const statement of migrations[version]) {
        await db.execAsync(statement);
      }
      await db.execAsync(`PRAGMA user_version = ${version};`);
    }
  });
};

const openAndMigrate = async () => {
  const db = connection ??= await openDatabaseAsync('garagenote.db');
  await db.execAsync('PRAGMA foreign_keys = ON;');
  await applyMigrations(db);
  return db;
};

const getDatabase = () => {
  initialization ??= openAndMigrate().catch((error) => {
    initialization = undefined;
    throw error;
  });
  return initialization;
};

export const initializeDatabase = async () => {
  await getDatabase();
};

export const executeQuery = async <T>(sql: string, params: SQLiteBindParams = []) =>
  (await getDatabase()).getAllAsync<T>(sql, params);

export const executeRun = async (sql: string, params: SQLiteBindParams = []) =>
  (await getDatabase()).runAsync(sql, params);

export const recordDatabase = { getAllAsync: executeQuery, runAsync: executeRun };

export const withDatabaseTransaction = async (work: (db: typeof recordDatabase) => Promise<void>) =>
  (await getDatabase()).withExclusiveTransactionAsync((db) => work({
    getAllAsync: (sql, params = []) => db.getAllAsync(sql, params),
    runAsync: (sql, params = []) => db.runAsync(sql, params),
  }));
