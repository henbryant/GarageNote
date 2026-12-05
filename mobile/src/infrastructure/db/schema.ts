export const schemaVersion = 8;

export const migrations: Record<number, string[]> = {
  1: [
    `CREATE TABLE IF NOT EXISTS vehicles (
      id TEXT PRIMARY KEY,
      name TEXT,
      created_at TEXT NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS fuel_logs (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      mileage INTEGER NOT NULL,
      fuel_amount REAL NOT NULL,
      fuel_cost INTEGER NOT NULL,
      fuel_type TEXT NOT NULL,
      fuel_efficiency REAL,
      created_at TEXT NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS maintenance_logs (
      id TEXT PRIMARY KEY,
      maintenance_type TEXT NOT NULL,
      date TEXT NOT NULL,
      mileage INTEGER NOT NULL,
      cost INTEGER NOT NULL,
      memo TEXT,
      photo_uri TEXT,
      created_at TEXT NOT NULL
    );`,
    `CREATE TABLE IF NOT EXISTS expiration_items (
      id TEXT PRIMARY KEY,
      type TEXT NOT NULL UNIQUE,
      expiration_date TEXT NOT NULL,
      reminder_date TEXT NOT NULL,
      created_at TEXT NOT NULL
    );`,
    `CREATE INDEX IF NOT EXISTS idx_fuel_logs_date ON fuel_logs(date);`,
    `CREATE INDEX IF NOT EXISTS idx_maintenance_logs_date ON maintenance_logs(date);`,
    `CREATE INDEX IF NOT EXISTS idx_expiration_items_type ON expiration_items(type);`,
  ],
  2: [
    `CREATE TABLE fuel_logs_v2 (
      id TEXT PRIMARY KEY,
      date TEXT NOT NULL,
      mileage INTEGER,
      fuel_amount REAL NOT NULL,
      fuel_cost INTEGER NOT NULL,
      fuel_type TEXT NOT NULL,
      fuel_efficiency REAL,
      created_at TEXT NOT NULL,
      reported_efficiency REAL,
      meter_efficiency REAL,
      unit_price REAL
    );`,
    `INSERT INTO fuel_logs_v2 (id, date, mileage, fuel_amount, fuel_cost, fuel_type, fuel_efficiency, created_at)
      SELECT id, date, mileage, fuel_amount, fuel_cost, fuel_type, fuel_efficiency, created_at FROM fuel_logs;`,
    `DROP TABLE fuel_logs;`,
    `ALTER TABLE fuel_logs_v2 RENAME TO fuel_logs;`,
    `CREATE INDEX idx_fuel_logs_date ON fuel_logs(date);`,
    `CREATE TABLE maintenance_logs_v2 (
      id TEXT PRIMARY KEY,
      maintenance_type TEXT NOT NULL,
      date TEXT,
      mileage INTEGER,
      cost INTEGER NOT NULL,
      memo TEXT,
      photo_uri TEXT,
      created_at TEXT NOT NULL
    );`,
    `INSERT INTO maintenance_logs_v2 (id, maintenance_type, date, mileage, cost, memo, photo_uri, created_at)
      SELECT id, maintenance_type, date, mileage, cost, memo, photo_uri, created_at FROM maintenance_logs;`,
    `DROP TABLE maintenance_logs;`,
    `ALTER TABLE maintenance_logs_v2 RENAME TO maintenance_logs;`,
    `CREATE INDEX idx_maintenance_logs_date ON maintenance_logs(date);`,
    `ALTER TABLE vehicles ADD COLUMN notes TEXT;`,
  ],
  3: [
    `ALTER TABLE vehicles ADD COLUMN photo_uri TEXT;`,
  ],
  4: [
    `CREATE TABLE app_settings (
      key TEXT PRIMARY KEY NOT NULL,
      value TEXT NOT NULL
    );`,
  ],
  5: [
    `ALTER TABLE fuel_logs ADD COLUMN is_full_tank INTEGER CHECK (is_full_tank IN (0, 1));`,
  ],
  6: [
    `ALTER TABLE fuel_logs ADD COLUMN trip_distance REAL CHECK (trip_distance > 0);`,
  ],
  7: [
    `ALTER TABLE vehicles ADD COLUMN manufacturer TEXT;`,
    `ALTER TABLE vehicles ADD COLUMN model TEXT;`,
    `ALTER TABLE vehicles ADD COLUMN model_year INTEGER;`,
    `ALTER TABLE vehicles ADD COLUMN grade TEXT;`,
    `ALTER TABLE vehicles ADD COLUMN powertrain TEXT;`,
    `ALTER TABLE vehicles ADD COLUMN displacement_liters REAL;`,
    `ALTER TABLE vehicles ADD COLUMN catalog_id TEXT;`,
  ],
  8: [
    `ALTER TABLE vehicles ADD COLUMN specifications_json TEXT;`,
  ],
};
