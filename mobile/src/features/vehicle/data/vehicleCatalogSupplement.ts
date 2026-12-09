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

export const supplementalVehicles: readonly CatalogVehicle[] = [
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
