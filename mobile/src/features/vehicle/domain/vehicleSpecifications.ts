const performanceFields = [
  { key: 'enginePower', label: 'エンジン最高出力', placeholder: '例 202 kW（275 PS）' },
  { key: 'systemPower', label: 'システム・モーター最高出力', placeholder: '例 273 kW（371 PS）' },
  { key: 'peakTorque', label: '最大トルク', placeholder: '例 460 N·m（エンジン）' },
  { key: 'acceleration0To100', label: '0–100 km/h加速', placeholder: '例 6.7 秒' },
] as const;

export const specificationFields = [
  { key: 'drive', label: '駆動方式', placeholder: '例 AWD' },
  { key: 'steering', label: 'ハンドル位置', placeholder: '例 右' },
  { key: 'transmission', label: 'トランスミッション', placeholder: '例 6AT' },
  { key: 'seats', label: '乗車定員（名）', placeholder: '例 5' },
  { key: 'doors', label: 'ドア数', placeholder: '例 5' },
  { key: 'releaseMonth', label: '発売年月', placeholder: '例 2025/02' },
  { key: 'dimensions', label: '車体寸法（全長 × 全幅 × 全高・mm）', placeholder: '例 4890 × 1920 × 1700' },
  { key: 'interior', label: '室内寸法（長さ × 幅 × 高さ・mm）', placeholder: '例 1915 × 1615 × 1205' },
  { key: 'weight', label: '車両重量（kg）', placeholder: '例 2100' },
  { key: 'seatRows', label: 'シート列数', placeholder: '例 2' },
  ...performanceFields,
  { key: 'fuel1015', label: '10・15モード（km/L）', placeholder: '例 14.3' },
  { key: 'fuelJc08', label: 'JC08モード（km/L）', placeholder: '例 18.0' },
  { key: 'fuelWltc', label: 'WLTC総合（km/L）', placeholder: '例 14.3' },
  { key: 'fuelWltcCity', label: 'WLTC市街地（km/L）', placeholder: '例 11.6' },
  { key: 'fuelWltcSuburban', label: 'WLTC郊外（km/L）', placeholder: '例 15.0' },
  { key: 'fuelWltcHighway', label: 'WLTC高速道路（km/L）', placeholder: '例 15.3' },
] as const;

export type VehicleSpecifications = Partial<Record<(typeof specificationFields)[number]['key'], string | null>>;

const performanceKeys = performanceFields.map(({ key }) => key);

export const specificationsForProfile = (
  stored: VehicleSpecifications | null | undefined,
  fromCatalog?: VehicleSpecifications,
  backfillFields: readonly (keyof VehicleSpecifications)[] = [],
): VehicleSpecifications => {
  if (!stored) return fromCatalog ?? {};
  if (!fromCatalog) return stored;

  // 既存資料にも追加の諸元を補完し、編集で空欄にした値は保持する。
  const result = { ...stored };
  for (const key of [...performanceKeys, ...backfillFields]) {
    if (stored[key] === undefined && fromCatalog[key] !== undefined) result[key] = fromCatalog[key];
  }
  return result;
};

export const cleanSpecifications = (
  values: VehicleSpecifications,
  backfillFields: readonly (keyof VehicleSpecifications)[] = [],
): VehicleSpecifications => {
  const result: VehicleSpecifications = {};
  for (const { key } of specificationFields) {
    const value = values[key]?.trim();
    if (value) result[key] = value;
  }
  for (const key of [...performanceKeys, ...backfillFields]) {
    if (values[key] !== undefined && result[key] === undefined) result[key] = null;
  }
  return result;
};

export const withoutCatalogDefaults = (stored: VehicleSpecifications | null, fromCatalog?: VehicleSpecifications) => {
  if (!stored || !fromCatalog) return stored;

  const result = { ...stored };
  for (const { key } of specificationFields) {
    if (typeof fromCatalog[key] === 'string' && stored[key] === fromCatalog[key]) delete result[key];
  }
  return result;
};
