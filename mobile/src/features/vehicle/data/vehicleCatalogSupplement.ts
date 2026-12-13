import type { CatalogVehicle } from './vehicleCatalog';

type Lineup = [manufacturer: string, url: string, models: string[], sourceLabel?: string];

const officialLineups: Lineup[] = [
  ['Bentley', 'https://www.bentleymotors.com/jp/ja/models.html',
    ['Bentayga', 'Bentayga EWB', 'Flying Spur', 'Continental GT', 'Continental GTC']],
  ['Rolls-Royce', 'https://www.rolls-roycemotorcars.com/ja_JP/information/site-map.html',
    ['Phantom', 'Ghost', 'Cullinan', 'Spectre']],
  ['Aston Martin', 'https://www.astonmartin.com/ja/models',
    ['DB12', 'DB12 Volante', 'DBX', 'Vantage', 'Vanquish', 'Valhalla']],
  ['Aston Martin', 'https://preowned.astonmartin.com/search',
    ['DB11', 'DB11 Volante', 'DB9', 'DBS', 'DBS Volante', 'Virage', 'Cygnet', 'Rapide']],
  ['Aston Martin', 'https://www.astonmartin.com/en/models/past-models',
    ['DB4', 'DB5', 'DB6', 'DB7', 'Lagonda', 'One-77', 'Rapide S', 'V8 Vantage', 'V12 Vantage', 'Vanquish S']],
  ['Ferrari', 'https://www.ferrari.com/ja-JP/auto/car-range',
    ['296 GTB', '296 GTS', 'Purosangue', 'Roma Spider', '12Cilindri', '12Cilindri Spider', 'SF90 Spider']],
  ['Ferrari', 'https://cdn.ferrari.com/cms/network/media/pdf/2018_08_01_-_ferrari_-_q2_2018_results_presentation.pdf#page=15',
    ['F430', '458 Italia', '488 GTB', 'LaFerrari']],
  ['Lamborghini', 'https://preowned.lamborghini.com/ja_jp/models',
    ['Revuelto', 'Temerario', 'Urus', 'Huracán', 'Aventador', 'Gallardo', 'Murciélago']],
  ['Maserati', 'https://www.maserati.com/jp/ja/news/grecale-new-lineup-202504',
    ['Grecale', 'GranTurismo', 'GranCabrio', 'MC20', 'MC20 Cielo', 'GT2 Stradale']],
  ['McLaren', 'https://preowned.mclaren.com/ja_jp/', ['750S', 'Artura', 'GTS']],
  ['Lotus', 'https://www.lotus-cars.jp/', ['Emira', 'Eletre', 'Emeya']],
  ['Caterham', 'https://www.caterham-cars.jp/', ['Seven 170', 'Seven 340', 'Seven 480', 'Super Seven 600', 'Super Seven 2000']],
  ['Morgan', 'https://www.morgan-cars.jp/', ['Plus Four', 'Plus Six', 'Supersport', 'Supersport 400']],
  ['MINI', 'https://www.mini.jp/ja_JP/home.html', ['Cooper', 'Cooper Convertible', 'Countryman', 'Aceman']],
  ['Alpine', 'https://www.alpinecars.jp/', ['A110', 'A290']],
  ['Cadillac', 'https://www.cadillacjapan.com/', ['Escalade', 'XT5', 'CT5', 'Lyriq']],
  ['Chevrolet', 'https://www.chevroletjapan.com/', ['Corvette']],
  ['Ford', 'https://www.mlit.go.jp/report/press/jidosha08_hh_005817.html', ['Mustang'], '国土交通省の届出（車種名）'],
  ['Ford', 'https://www.mlit.go.jp/report/press/content/001980261.pdf#page=1', ['Explorer'], '国土交通省の届出（車種名）'],
  ['Opel', 'https://www.mlit.go.jp/jidosha/recall/recall05/12/recall12-021.html',
    ['アストラ', 'アストラワゴン', 'アストラクーペ', 'アストラカブリオ', 'ベクトラ', 'ベクトラワゴン'], '国土交通省の届出（車種名）'],
  ['Saab', 'https://www.mlit.go.jp/jidosha/recall/recall06/08/recall08.pdf#page=3', ['9-5'], '国土交通省の届出（車種名）'],
  ['Tesla', 'https://www.tesla.com/ja_jp', ['Model 3', 'Model Y', 'Model S', 'Model X']],
  ['BYD', 'https://byd.co.jp/e-life/cars/', ['ATTO 3', 'DOLPHIN', 'SEAL', 'SEALION 6', 'SEALION 7']],
  ['Hyundai', 'https://www.hyundai.com/jp/recycle', ['IONIQ 5', 'IONIQ 5 N', 'KONA', 'INSTER', 'NEXO']],
  ['光岡自動車', 'https://www.mitsuoka-motor.com/lineup/',
    ['LA1', 'バディ', 'ビュート ストーリー', 'M55', 'M55 RS', 'リューギ EX', 'リューギ ワゴン EX', 'ビュート', 'ビュート なでしこ']],
  ['いすゞ', 'https://www.isuzu.co.jp/product/', ['エルフ', 'エルフミオ', 'エルフ EV', 'フォワード', 'ギガ', 'エルガ', 'ガーラ']],
  ['日野自動車', 'https://www.hino.co.jp/products/', ['デュトロ', 'レンジャー', 'プロフィア', 'ポンチョ', 'セレガ']],
  ['UDトラックス', 'https://www.udtrucks.com/japan/trucks', ['クオン', 'コンドル', 'カゼット']],
  ['三菱ふそう', 'https://www.mitsubishi-fuso.com/ja/products/',
    ['キャンター', 'eキャンター', 'ファイター', 'スーパーグレート', 'ローザ', 'エアロクィーン', 'エアロエース', 'エアロスター']],
];

export const lineupVehicles: readonly CatalogVehicle[] = officialLineups.flatMap(([manufacturer, url, models, label]) => (
  models.map((model) => ({
    id: `lineup:${manufacturer}:${model}`,
    manufacturer,
    model,
    year: null,
    grade: null,
    powertrain: null,
    displacementLiters: null,
    modelOnly: true,
    source: { label: label ?? `${manufacturer} 公式車種情報`, url },
  }))
));

const ariyaLimited = [
  { id: 'b6', grade: 'B6 limited', drive: 'FF', power: 160, torque: 300, acceleration: 7.5 },
  { id: 'b9', grade: 'B9 limited', drive: 'FF', power: 178, torque: 300, acceleration: 7.6 },
  { id: 'b6-e4orce', grade: 'B6 e-4ORCE limited', drive: '4WD', power: 250, torque: 560, acceleration: 5.4 },
  { id: 'b9-e4orce', grade: 'B9 e-4ORCE limited', drive: '4WD', power: 290, torque: 600, acceleration: 5.1 },
].map(({ id, grade, drive, power, torque, acceleration }): CatalogVehicle => ({
  id: `nissan-ariya-limited-${id}-jp`, manufacturer: '日産', model: 'アリア', year: null, grade,
  publicationMonth: '2021/06', powertrain: '電気', displacementLiters: null,
  source: { label: '日産公式発表（アリア limited・日本仕様）', url: 'https://global.nissannews.com/ja-JP/releases/210604-00-j' },
  specifications: {
    dimensions: '4595 × 1850 × 1655', drive, seats: '5',
    systemPower: `${power} kW`, peakTorque: `${torque} N·m`, acceleration0To100: `${acceleration} 秒`,
  },
  additionalSources: [{
    label: '日産公式諸元表（アリア limited）',
    url: 'https://history.nissan.co.jp/ARCHIVES/PDF/ARIYA/FE0/20210604/ariya_limited_specificationssheet.pdf#page=1',
  }],
}));

const bydElectricVehicles = [
  { id: 'seal', model: 'SEAL', grade: 'RWD', drive: '後輪駆動', dimensions: '4800 × 1875 × 1460', weight: '2100', power: '230 kW（312 PS）', torque: '360', seconds: '5.9' },
  { id: 'seal-awd', model: 'SEAL', grade: 'AWD', drive: '4WD', dimensions: '4800 × 1875 × 1460', weight: '2210', power: '前 160 kW（217 PS）／後 230 kW（312 PS）', torque: '前 310／後 360', seconds: '3.8' },
  { id: 'sealion7', model: 'SEALION 7', grade: 'RWD', drive: '後輪駆動', dimensions: '4830 × 1925 × 1620', weight: '2230', power: '230 kW（312 PS）', torque: '380', seconds: '6.7' },
  { id: 'sealion7-awd', model: 'SEALION 7', grade: 'AWD', drive: '4WD', dimensions: '4830 × 1925 × 1620', weight: '2340', power: '前 160 kW（217 PS）／後 230 kW（312 PS）', torque: '前 310／後 380', seconds: '4.5' },
].map(({ id, model, grade, drive, dimensions, weight, power, torque, seconds }): CatalogVehicle => ({
  id: `byd-${id}-jp`, manufacturer: 'BYD', model, year: null, grade, powertrain: '電気', displacementLiters: null,
  source: {
    label: `BYD公式諸元（${model}・日本仕様）`,
    url: `https://byd.co.jp/e-life/cars/${model === 'SEAL' ? 'seal' : 'sealion7'}/`,
  },
  specifications: { drive, dimensions, weight, seats: '5', systemPower: power, peakTorque: `${torque} N·m`, acceleration0To100: `${seconds} 秒` },
}));

export const supplementalVehicles: readonly CatalogVehicle[] = [
  ...ariyaLimited,
  ...bydElectricVehicles,
  {
    id: 'byd-atto3-202504-jp', manufacturer: 'BYD', model: 'ATTO 3', year: null, grade: 'ZAA-SC2EXSQ',
    publicationMonth: '2025/04', powertrain: '電気', displacementLiters: null,
    source: { label: 'BYD公式カタログ（ATTO 3・日本仕様）', url: 'https://byd.co.jp/e-life/cars/pdf/BYD_ATTO3_catalog.pdf#page=16' },
    specifications: {
      dimensions: '4455 × 1875 × 1615', weight: '1750', drive: 'FF', seats: '5', steering: '右', transmission: '1段固定式',
      systemPower: '150 kW（204 PS）', peakTorque: '310 N·m', acceleration0To100: '7.3 秒',
    },
  },
  {
    id: 'byd-sealion6-fwd-jp', manufacturer: 'BYD', model: 'SEALION 6', year: null, grade: 'DM-i',
    powertrain: 'プラグインハイブリッド', displacementLiters: 1.498,
    source: { label: 'BYD公式諸元（SEALION 6・日本仕様）', url: 'https://byd.co.jp/e-life/cars/sealion6/' },
    specifications: {
      dimensions: '4775 × 1890 × 1670', drive: 'FF', weight: '1940', seats: '5', fuelWltc: '22.4',
      enginePower: '72 kW', systemPower: '145 kW（モーター）', peakTorque: '122 N·m（エンジン）／300 N·m（モーター）', acceleration0To100: '8.5 秒',
    },
  },
  {
    id: 'byd-sealion6-awd-jp', manufacturer: 'BYD', model: 'SEALION 6', year: null, grade: 'DM-i AWD',
    powertrain: 'プラグインハイブリッド', displacementLiters: 1.496,
    source: { label: 'BYD公式諸元（SEALION 6・日本仕様）', url: 'https://byd.co.jp/e-life/cars/sealion6/' },
    specifications: {
      dimensions: '4775 × 1890 × 1670', drive: '4WD', weight: '2100', seats: '5', fuelWltc: '18.5',
      enginePower: '96 kW', systemPower: '前 150 kW／後 150 kW', peakTorque: '220 N·m（エンジン）／前 300・後 340 N·m（モーター）', acceleration0To100: '5.9 秒',
    },
  },
  {
    id: 'hyundai-ioniq-5-n-jp', manufacturer: 'Hyundai', model: 'IONIQ 5 N', year: null, grade: 'ZAA-NENLRG',
    powertrain: '電気', displacementLiters: null,
    source: { label: 'Hyundai公式諸元（IONIQ 5 N・日本仕様）', url: 'https://www.hyundai.com/jp/ioniq5n/spec' },
    additionalSources: [{ label: 'Hyundai公式カタログ（加速・N Grin Boost）', url: 'https://www.hyundai.com/jp/purchase/downFile/ioniq5n#page=7' }],
    specifications: {
      dimensions: '4715 × 1940 × 1625', interior: '2010 × 1630 × 1205', drive: '4WD', weight: '2210', seats: '5',
      systemPower: '448 kW（609 PS）／ブースト時 478 kW（650 PS）', peakTorque: '740 N·m／ブースト時 770 N·m',
      acceleration0To100: '3.5 秒／ブースト時 3.4 秒',
    },
  },
  {
    id: 'lexus-rx500h-202502-f-sport-performance',
    manufacturer: 'Lexus', model: 'RX500h', year: 2025, grade: 'F SPORT Performance',
    powertrain: 'ターボハイブリッド', displacementLiters: 2.393,
    source: {
      label: 'トヨタ公式諸元（2025年2月 レクサス RX500h）',
      url: 'https://toyota.jp/ucar/catalog/brand-LEXUS/car-RX/202502/10156785/',
    },
    additionalSources: [
      { label: 'レクサス公式諸元表（2025年2月・燃費内訳）', url: 'https://cpo.lexus.jp/resource/pdf/rx_202502.pdf#page=2' },
      { label: 'レクサス公式カタログ（ハイブリッド出力）', url: 'https://lexus.jp/models/rx/pdf/rx_catalog.pdf#page=9' },
      { label: 'レクサス公式取扱説明書', url: 'https://manual.lexus.jp/pdf/rx/RX500h-RX350h_OM_JP_M48N85V_1_2502.pdf' },
    ],
    specifications: {
      drive: 'AWD（4WD）', steering: '右', transmission: 'Direct Shift-6AT', seats: '5', doors: '5',
      releaseMonth: '2025/02', dimensions: '4890 × 1920 × 1700', interior: '1915 × 1615 × 1205',
      weight: '2100', seatRows: '2', fuelWltc: '14.3', fuelWltcCity: '11.6', fuelWltcSuburban: '15.0',
      fuelWltcHighway: '15.3', enginePower: '202 kW（275 PS）', systemPower: '273 kW（371 PS）', peakTorque: '460 N·m（エンジン）',
    },
  },
  {
    id: 'bentley-continental-gt-speed-ultra-performance-hybrid',
    manufacturer: 'Bentley', model: 'Continental GT', year: null, grade: 'Speed（Ultra Performance Hybrid）',
    powertrain: 'プラグインハイブリッド', displacementLiters: 3.996,
    source: {
      label: 'ベントレー公式諸元',
      url: 'https://www.bentleymotors.com/jp/ja/models/continental-gt/continental-gt-speed.html',
    },
    specifications: {
      dimensions: '4895 × 2187（ミラー含む） × 1397', enginePower: '441 kW（600 PS）', systemPower: '782 PS',
      peakTorque: '1,000 N·m（システム）', acceleration0To100: '3.2 秒',
    },
  },
  {
    id: 'rolls-royce-spectre-original',
    manufacturer: 'Rolls-Royce', model: 'Spectre', year: null, grade: null, powertrain: '電気', displacementLiters: null,
    source: {
      label: 'ロールス・ロイス公式諸元（グローバル向け）',
      url: 'https://newsroom.rolls-roycemotorcars.com/rolls-royce-spectre-the-rolls-royce-that-changes-everything/',
    },
    specifications: {
      seats: '4', doors: '2', dimensions: '5490 × 2015 × 1575', weight: '2890',
      systemPower: '430 kW', peakTorque: '900 N·m', acceleration0To100: '4.5 秒',
    },
  },
  {
    id: 'aston-martin-db12-coupe',
    manufacturer: 'Aston Martin', model: 'DB12', year: null, grade: 'クーペ', powertrain: 'ガソリン', displacementLiters: 4.0,
    source: { label: 'アストンマーティン公式諸元', url: 'https://www.astonmartin.com/ja/models/db12' },
    specifications: {
      transmission: 'ZF 8速AT', doors: '2', seats: '4', dimensions: '4725 × 2135（ミラー含む） × 1295',
      enginePower: '680 PS', peakTorque: '800 N·m', acceleration0To100: '3.6 秒',
    },
  },
  {
    id: 'ferrari-purosangue-v12',
    manufacturer: 'Ferrari', model: 'Purosangue', year: null, grade: null, powertrain: 'ガソリン', displacementLiters: 6.496,
    source: {
      label: 'フェラーリ公式諸元（グローバル向け）',
      url: 'https://cdn.ferrari.com/cms/network/media/pdf/CS_Ferrari_Purosangue_EN.pdf#page=15',
    },
    specifications: {
      drive: '4WD', transmission: '8速F1 DCT', doors: '4', seats: '4', dimensions: '4973 × 2028 × 1589',
      enginePower: '725 PS', peakTorque: '716 N·m', acceleration0To100: '3.3 秒',
    },
  },
];
