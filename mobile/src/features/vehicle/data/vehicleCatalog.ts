import type { VehicleInput } from '../domain/vehicleProfile';
import type { VehicleSpecifications } from '../domain/vehicleSpecifications';
import { catalogSearchText, vehicleBrands } from './vehicleBrands';
import { lineupVehicles, supplementalVehicles } from './vehicleCatalogSupplement';

type CatalogSource = { label: string; url: string };

export type CatalogVehicle = {
  id: string;
  manufacturer: string;
  model: string;
  year: number | null;
  grade: string | null;
  powertrain: string | null;
  displacementLiters: number | null;
  configuration?: string | null;
  listedYear?: number;
  publicationMonth?: string;
  source: CatalogSource;
  additionalSources?: readonly CatalogSource[];
  specifications?: VehicleSpecifications;
  backfillFields?: readonly (keyof VehicleSpecifications)[];
  modelOnly?: boolean;
};

const porscheJapan: CatalogSource = {
  label: 'ポルシェジャパン公式発表（2017年4月・日本向け）',
  url: 'https://kyodonewsprwire.jp/release/201704201072',
};
const porscheSportTurismoSpecifications: CatalogSource = {
  label: 'ポルシェ公式カタログ（初期型の性能諸元）',
  url: 'https://porsche.fi/wp-content/uploads/2019/12/Panamera-ST-09-2017.pdf#page=80',
};
const panameraBackfillFields = ['drive', 'steering', 'transmission', 'dimensions', 'seats', 'doors'] as const;
const panamera4SportTurismo: CatalogVehicle = {
  id: 'porsche-panamera-4-st-jp', manufacturer: 'Porsche', model: 'Panamera', year: null, grade: '4 Sport Turismo',
  powertrain: 'ガソリン', displacementLiters: 2.995, configuration: '前期型 · 8速PDK', source: porscheJapan,
  additionalSources: [porscheSportTurismoSpecifications, {
    label: 'GAZOO 車両カタログ（2017年4月・日本仕様）',
    url: 'https://gazoo.com/catalog/maker/PORSCHE/PANAMERA/201607/10111513/',
  }],
  specifications: {
    drive: '4WD', steering: '右', transmission: '8速PDK', dimensions: '5049 × 1937 × 1428', seats: '5', doors: '5',
    enginePower: '243 kW（330 PS）', peakTorque: '450 N·m',
    acceleration0To100: '5.5 秒（スポーツクロノのローンチコントロール使用時 5.3 秒）',
  },
  backfillFields: panameraBackfillFields,
};
const panamera4SportTurismo2019: CatalogVehicle = {
  ...panamera4SportTurismo,
  id: 'porsche-panamera-4-st-2019-jp', year: 2019,
  source: {
    label: 'GAZOO 車両カタログ（2019年10月・日本仕様）',
    url: 'https://gazoo.com/catalog/maker/PORSCHE/PANAMERA/201607/10126542/',
  },
  additionalSources: [porscheJapan, porscheSportTurismoSpecifications],
  specifications: {
    ...panamera4SportTurismo.specifications,
    dimensions: '5050 × 1935 × 1430',
  },
};
const panameraSportTurismoVersions = [
  {
    id: 'porsche-panamera-4s-st-jp', grade: '4S Sport Turismo', powertrain: 'ガソリン', displacementLiters: 2.894,
    specifications: {
      dimensions: '5049 × 1937 × 1428', enginePower: '324 kW（440 PS）', peakTorque: '550 N·m',
      acceleration0To100: '4.4 秒（スポーツクロノのローンチコントロール使用時 4.2 秒）',
    },
  },
  {
    id: 'porsche-panamera-4eh-st-jp', grade: '4 E-Hybrid Sport Turismo', powertrain: 'プラグインハイブリッド', displacementLiters: 2.894,
    specifications: {
      dimensions: '5049 × 1937 × 1428', systemPower: '340 kW（462 PS）', peakTorque: '700 N·m（システム）',
      acceleration0To100: '4.6 秒（ローンチコントロール使用時）',
    },
  },
  {
    id: 'porsche-panamera-turbo-st-jp', grade: 'Turbo Sport Turismo', powertrain: 'ガソリン', displacementLiters: 3.996,
    specifications: {
      dimensions: '5049 × 1937 × 1432', enginePower: '404 kW（550 PS）', peakTorque: '770 N·m',
      acceleration0To100: '3.8 秒（スポーツクロノのローンチコントロール使用時 3.6 秒）',
    },
  },
].map((variant): CatalogVehicle => ({
  ...variant, manufacturer: 'Porsche', model: 'Panamera', year: null, configuration: '前期型 · 8速PDK',
  source: porscheJapan, additionalSources: [porscheSportTurismoSpecifications], backfillFields: panameraBackfillFields,
  specifications: { drive: '4WD', transmission: '8速PDK', ...variant.specifications },
}));
const panameraSportTurismoIds = new Set([
  panamera4SportTurismo.id, panamera4SportTurismo2019.id, ...panameraSportTurismoVersions.map(({ id }) => id),
]);
const toyotaPrius: CatalogSource = {
  label: 'トヨタ公式発表（2023年プリウスHEV）',
  url: 'https://global.toyota/jp/newsroom/toyota/38482486.html',
};
const toyotaPriusPhev: CatalogSource = {
  label: 'トヨタ公式発表（2023年プリウスPHEV）',
  url: 'https://global.toyota/jp/newsroom/toyota/38869540.html',
};
const toyotaPriusHevSpecifications: CatalogSource = {
  label: 'トヨタ公式諸元（2023年プリウスHEV）',
  url: 'https://toyota.jp/pages/contents/carlineup/archive/prius/2023-01/pdf/prius_main_s_202301.pdf#page=5',
};
const toyotaYaris: CatalogSource = {
  label: 'トヨタ公式諸元（2024年ヤリス）',
  url: 'https://toyota.jp/pages/contents/carlineup/archive/yaris/2024-01/pdf/yaris_main_s_202401_202502.pdf#page=14',
};
const nissanNote: CatalogSource = {
  label: '日産公式諸元（2024年ノート）',
  url: 'https://history.nissan.co.jp/ARCHIVES/PDF/NOTE/E13/20231211/note_specsheet.pdf#page=2',
};
const hondaCivic: CatalogSource = {
  label: 'Honda公式発表（2024年シビック）',
  url: 'https://global.honda/jp/news/2024/4240912-civic.html',
};

const nissanSakura: CatalogSource = {
  label: '日産公式発表（2022年サクラ）',
  url: 'https://global.nissannews.com/ja-JP/releases/220520-02-j',
};
const mitsubishiEkCross: CatalogSource = {
  label: '三菱自動車公式発表（2022年eKクロス EV）',
  url: 'https://www.mitsubishi-motors.com/jp/newsroom/newsrelease/2022/20220613_1.html',
};
const toyotaBz4x: CatalogSource = {
  label: 'トヨタ公式発表（2025年bZ4X）',
  url: 'https://global.toyota/jp/newsroom/toyota/43374227.html',
};

export const vehicleCatalog: readonly CatalogVehicle[] = [
  ...supplementalVehicles,
  panamera4SportTurismo2019,
  panamera4SportTurismo,
  ...panameraSportTurismoVersions,
  {
    id: 'toyota-prius-2023-z-hev', manufacturer: 'トヨタ', model: 'プリウス', year: 2023, grade: 'Z',
    powertrain: 'ハイブリッド', displacementLiters: 2.0, source: toyotaPrius,
    additionalSources: [toyotaPriusHevSpecifications],
    specifications: { enginePower: '112 kW（152 PS）', systemPower: '144 kW（196 PS）', peakTorque: '188 N·m（エンジン）' },
  },
  {
    id: 'toyota-prius-2023-u-hev', manufacturer: 'トヨタ', model: 'プリウス', year: 2023, grade: 'U',
    powertrain: 'ハイブリッド', displacementLiters: 1.8, source: toyotaPrius,
    additionalSources: [toyotaPriusHevSpecifications],
    specifications: { enginePower: '72 kW（98 PS）', peakTorque: '142 N·m（エンジン）' },
  },
  {
    id: 'toyota-prius-2023-z-phev', manufacturer: 'トヨタ', model: 'プリウス', year: 2023, grade: 'Z',
    powertrain: 'プラグインハイブリッド', displacementLiters: 2.0, source: toyotaPriusPhev,
    additionalSources: [
      { label: 'トヨタ公式発表（0–100 km/h加速）', url: 'https://global.toyota/en/newsroom/toyota/38869594.html' },
      { label: 'トヨタ公式諸元（2023年3月プリウスPHEV）', url: 'https://toyota.jp/ucar/catalog/brand-TOYOTA/car-PRIUS/202303/10147875/' },
    ],
    specifications: {
      enginePower: '111 kW（151 PS）', systemPower: '164 kW（223 PS）', peakTorque: '188 N·m（エンジン）', acceleration0To100: '6.7 秒',
    },
  },
  {
    id: 'toyota-yaris-2024-z-hev', manufacturer: 'トヨタ', model: 'ヤリス', year: 2024, grade: 'Z',
    powertrain: 'ハイブリッド', displacementLiters: 1.5, source: toyotaYaris,
  },
  {
    id: 'toyota-yaris-2024-z-gas', manufacturer: 'トヨタ', model: 'ヤリス', year: 2024, grade: 'Z',
    powertrain: 'ガソリン', displacementLiters: 1.5, source: toyotaYaris,
  },
  {
    id: 'nissan-note-2024-x', manufacturer: '日産', model: 'ノート', year: 2024, grade: 'X',
    powertrain: 'e-POWER', displacementLiters: 1.2, source: nissanNote,
  },
  {
    id: 'nissan-note-2024-x-four', manufacturer: '日産', model: 'ノート', year: 2024, grade: 'X FOUR',
    powertrain: 'e-POWER', displacementLiters: 1.2, source: nissanNote,
  },
  {
    id: 'honda-civic-2024-rs', manufacturer: 'Honda', model: 'シビック', year: 2024, grade: 'RS',
    powertrain: 'ガソリン', displacementLiters: 1.5, source: hondaCivic,
  },
  {
    id: 'honda-civic-2024-ehev-lx', manufacturer: 'Honda', model: 'シビック', year: 2024, grade: 'e:HEV LX',
    powertrain: 'ハイブリッド', displacementLiters: 2.0, source: hondaCivic,
  },
  ...['X', 'G'].map((grade): CatalogVehicle => ({
    id: `nissan-sakura-2022-${grade.toLowerCase()}`, manufacturer: '日産', model: 'サクラ', year: 2022, grade,
    powertrain: '電気', displacementLiters: null, source: nissanSakura,
    specifications: { systemPower: '47 kW', peakTorque: '195 N·m' },
  })),
  ...['G', 'P'].map((grade): CatalogVehicle => ({
    id: `mitsubishi-ek-cross-ev-2022-${grade.toLowerCase()}`, manufacturer: '三菱', model: 'eKクロス EV', year: 2022, grade,
    powertrain: '電気', displacementLiters: null, source: mitsubishiEkCross,
  })),
  ...['G', 'Z'].map((grade): CatalogVehicle => ({
    id: `toyota-bz4x-2025-${grade.toLowerCase()}`, manufacturer: 'トヨタ', model: 'bZ4X', year: 2025, grade,
    powertrain: '電気', displacementLiters: null, source: toyotaBz4x,
  })),
];

type GuideVehicle = [
  id: string, manufacturer: string, model: string, trim: string | null, code: string | null,
  powertrain: string, displacementLiters: number | null, edition: string, page: number, specifications: VehicleSpecifications,
];
type MobilityGuideData = { editions: Record<string, { month: string; url: string }>; vehicles: GuideVehicle[] };

let guideVehicles: readonly CatalogVehicle[] | undefined;
const getGuideVehicles = () => {
  if (!guideVehicles) {
    const { editions, vehicles }: MobilityGuideData = require('./catalog/mobility-guide.json');
    guideVehicles = vehicles.map(([id, manufacturer, model, trim, code, powertrain, displacementLiters, edition, page, specifications]) => ({
      id, manufacturer, model, year: null, grade: [trim, code].filter(Boolean).join(' · ') || null,
      powertrain, displacementLiters, specifications, publicationMonth: editions[edition].month,
      source: {
        label: `環境省 次世代自動車ガイドブック ${edition}（GarageNote加工）`,
        url: `${editions[edition].url}#page=${page}`,
      },
    }));
  }
  return guideVehicles;
};

type CatalogRow = [
  id: string, year: number | null, grade: string | null, powertrain: string | null,
  displacementLiters: number | null, configuration: string | null, listedYear: number,
  specifications: VehicleSpecifications, summaryOnly?: true,
];
type CatalogIndex = Record<string, Record<string, CatalogRow[]>>;

const mlitPages: Record<number, string> = {
  2023: 'jidosha_fr10_000056.html',
  2024: 'jidosha_tk10_000048.html',
  2025: 'jidosha_tk10_000050.html',
};

// 車両資料から初めてカタログを開くまで、収録データは読み込まない。
const catalogIndex = (): CatalogIndex => require('./catalog/mlit.json');
const sortedNames = (names: string[]) => [...new Set(names)].sort((a, b) => a.localeCompare(b, 'ja'));

export const getCatalogManufacturers = () => sortedNames([
  ...Object.keys(vehicleBrands),
  ...vehicleCatalog.map((entry) => entry.manufacturer),
  ...lineupVehicles.map((entry) => entry.manufacturer),
  ...getGuideVehicles().map((entry) => entry.manufacturer),
  ...Object.keys(catalogIndex()),
]);

export const getCatalogModels = (manufacturer: string) => sortedNames([
  ...vehicleCatalog.filter((entry) => entry.manufacturer === manufacturer).map((entry) => entry.model),
  ...lineupVehicles.filter((entry) => entry.manufacturer === manufacturer).map((entry) => entry.model),
  ...getGuideVehicles().filter((entry) => entry.manufacturer === manufacturer).map((entry) => entry.model),
  ...Object.keys(catalogIndex()[manufacturer] ?? {}),
]);

const toVehicle = (manufacturer: string, model: string, row: CatalogRow): CatalogVehicle => {
  const [id, year, grade, powertrain, displacementLiters, configuration, listedYear, specifications] = row;
  const source = {
    label: listedYear
      ? `国土交通省 自動車燃費一覧（${listedYear}年末掲載・GarageNote加工）`
      : '国土交通省 自動車燃費一覧（GarageNote加工）',
    url: `https://www.mlit.go.jp/jidosha/${mlitPages[listedYear ?? 0] ?? 'jidosha_mn10_000002.html'}`,
  };
  return { id, manufacturer, model, year, grade, powertrain, displacementLiters, source, configuration, listedYear, specifications };
};

export const getCatalogVariants = (manufacturer: string, model: string) => {
  const matches = (entry: CatalogVehicle) => entry.manufacturer === manufacturer && entry.model === model;
  const variants = [
    ...vehicleCatalog.filter(matches),
    ...getGuideVehicles().filter(matches),
    ...(catalogIndex()[manufacturer]?.[model] ?? []).filter((row) => !row[8]).map((row) => toVehicle(manufacturer, model, row)),
  ];
  if (!variants.length) return lineupVehicles.filter(matches);
  const date = (entry: CatalogVehicle) => entry.specifications?.releaseMonth ?? entry.publicationMonth
    ?? (entry.year || entry.listedYear ? `${entry.year ?? entry.listedYear}` : '');
  return variants.sort((a, b) => date(b).localeCompare(date(a)));
};

export const findCatalogVehicle = (id: string | null): CatalogVehicle | undefined => {
  if (!id) return undefined;
  if (id.startsWith('moe-')) return getGuideVehicles().find((vehicle) => vehicle.id === id);
  if (!id.startsWith('mlit-')) {
    return vehicleCatalog.find((vehicle) => vehicle.id === id) ?? lineupVehicles.find((vehicle) => vehicle.id === id);
  }
  for (const [manufacturer, models] of Object.entries(catalogIndex())) {
    for (const [model, rows] of Object.entries(models)) {
      const row = rows.find(([rowId]) => rowId === id);
      if (row) return toVehicle(manufacturer, model, row);
    }
  }
};

type VehicleIdentity = Pick<VehicleInput, 'manufacturer' | 'model' | 'year' | 'grade' | 'powertrain' | 'displacementLiters'>;

const matchesCatalogVehicle = (vehicle: VehicleIdentity, catalog: CatalogVehicle) => {
  if (panameraSportTurismoIds.has(catalog.id)) {
    const matchesYear = catalog.year === null
      ? vehicle.year === null || (vehicle.year >= 2017 && vehicle.year <= 2019)
        || (vehicle.year === 2020 && vehicle.displacementLiters === catalog.displacementLiters)
      : vehicle.year === catalog.year;
    return matchesYear
      && catalogSearchText(vehicle.manufacturer ?? '') === 'porsche'
      && catalogSearchText(vehicle.model ?? '') === 'panamera'
      && catalogSearchText(vehicle.grade ?? '') === catalogSearchText(catalog.grade ?? '')
      && (vehicle.powertrain === null || vehicle.powertrain === catalog.powertrain || (catalog.powertrain === 'ガソリン' && vehicle.powertrain === 'ハイオク'))
      && (vehicle.displacementLiters === null || vehicle.displacementLiters === catalog.displacementLiters
        || (catalog.displacementLiters === 2.995 && vehicle.displacementLiters === 3));
  }
  return vehicle.manufacturer === catalog.manufacturer && vehicle.model === catalog.model
    && (catalog.modelOnly || (
      (catalog.year === null || vehicle.year === catalog.year)
      && vehicle.grade === catalog.grade
      && vehicle.powertrain === catalog.powertrain
      && vehicle.displacementLiters === catalog.displacementLiters
    ));
};

export const catalogForVehicle = (vehicle: VehicleIdentity, catalog?: CatalogVehicle) => {
  const matchingCatalog = catalog && matchesCatalogVehicle(vehicle, catalog) ? catalog : undefined;
  if (!matchingCatalog || panameraSportTurismoIds.has(matchingCatalog.id)) {
    if (matchesCatalogVehicle(vehicle, panamera4SportTurismo2019)) return panamera4SportTurismo2019;
  }
  return matchingCatalog;
};

export const findCatalogVehicleForProfile = (profile: VehicleIdentity & Pick<VehicleInput, 'catalogId'>) => {
  const catalog = findCatalogVehicle(profile.catalogId);
  // 従来の保存済み資料には、カタログのIDだけが残っている場合がある。
  if (catalog && !panameraSportTurismoIds.has(catalog.id)) return catalog;
  return catalogForVehicle(profile, catalog);
};
