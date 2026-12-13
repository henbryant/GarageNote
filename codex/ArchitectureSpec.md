# Architecture Specification (Feature-based)

## Tech Stack (v1)
- React Native
- TypeScript
- SQLite
- Zustand
- React Navigation
- React Native WebView

---

## 1. フォルダ構成（Feature ベース / Expo）

### ルート構成の前提
- ルート直下はExpoプロジェクトではない
- 実際のExpoアプリは `mobile/` 配下に配置する

```
mobile/
 ├── App.tsx
 ├── package.json
 └── src/
     ├── app/
     │    ├── navigation/
     │    ├── store/        # ViewModel相当（Zustand）
     │    └── notifications/
     │
     ├── features/
     │    ├── fuel/
     │    │   ├── components/
     │    │   ├── domain/
     │    │   ├── data/
     │    │   ├── ui/
     │    │   └── usecases/
     │    ├── maintenance/
     │    │   ├── components/
     │    │   ├── domain/
     │    │   ├── data/
     │    │   ├── ui/
     │    │   └── usecases/
     │    ├── expiration/
     │    │   ├── components/
     │    │   ├── domain/
     │    │   ├── data/
     │    │   ├── ui/
     │    │   └── usecases/
     │    ├── analytics/
     │    │   ├── components/
     │    │   ├── domain/
     │    │   ├── data/
     │    │   ├── ui/
     │    │   └── usecases/
     │    ├── dashboard/
     │    │   ├── data/      # 自動車関連ニュースの取得とサムネイルの照合
     │    │   └── ui/        # ホーム、ニュースの表示状態、記事画面
     │    ├── settings/
     │    │   └── ui/
     │    └── vehicle/
     │        ├── domain/
     │        ├── data/      # 車両資料、内蔵カタログ、メーカー画像
     │        └── ui/
     │
     ├── shared/
     │    ├── components/
     │    ├── domain/
     │    ├── data/
     │    └── utils/
     │
     └── infrastructure/
          ├── db/
          ├── notifications/
          └── storage/       # ホーム画像のコピーと削除
```

### ルール
- 各 `feature` は、必要な責務に応じて `domain / data / usecases / ui` を持つ
- `domain` は純粋な型・ルールのみ
- `data` は Repository 実装、カタログ、外部配信データの取得
- `usecases` はアプリケーションロジック（ユースケース）
- `ui` は画面・UIコンポーネント
- `shared` は横断利用のみ
- `infrastructure` はDB/通知など外部I/O

---

## 1.1 アーキテクチャ方針（MVVM + Clean寄り）

### 役割の対応
- **View**: `features/*/ui`（React Components）
- **ViewModel**: `app/store`（Zustand Store）
- **Model**: `features/*/domain` + `features/*/data` + `infrastructure`
- **UseCase**: `features/*/usecases`（画面とRepositoryの間）

### 依存関係
記録や分析は `ui` → `store` → `usecases` → `data` → `infrastructure` の順に処理する。自動車関連ニュースは `useCarNews` フックで取得・表示状態を管理する。

---

## 2. ドメインレイヤー

### Entities
- `VehicleProfile`
- `FuelLog`
- `MaintenanceLog`
- `ExpirationItem`
- `MonthlySummary`（派生）

### Value Objects / Enums
- `FuelType`（regular | premium | diesel）
- `ExpirationType`（vehicleInspection | insurance | tireReplacement）

### Domain Rules
- 給油量は金額 ÷ 単価、燃費は前回の満タン給油からの走行距離 ÷ 給油量で計算する
- 走行距離を省略した記録では、新しい燃費の算出を省略する
- 期限リマインドは30日前固定（v1）

---

## 3. Repository インターフェース

### FuelRepository
- `list(): Promise<FuelLog[]>`
- `get(id: string): Promise<FuelLog | null>`
- `create(input: FuelLogInput): Promise<FuelLog>`
- `update(id: string, input: FuelLogInput): Promise<FuelLog>`
- `remove(id: string): Promise<void>`

### MaintenanceRepository
- `list(): Promise<MaintenanceLog[]>`
- `get(id: string): Promise<MaintenanceLog | null>`
- `create(input: MaintenanceLogInput): Promise<MaintenanceLog>`
- `update(id: string, input: MaintenanceLogInput): Promise<MaintenanceLog>`
- `remove(id: string): Promise<void>`

### ExpirationRepository
- `list(): Promise<ExpirationItem[]>`
- `getByType(type: ExpirationType): Promise<ExpirationItem | null>`
- `upsert(type: ExpirationType, date: string): Promise<ExpirationItem>`

### AnalyticsRepository
- `getMonthlySummary(month: string): Promise<MonthlySummary>`
- `getMonthlySeries(range: { from: string; to: string }): Promise<MonthlySummary[]>`

---

## 4. データベーススキーマ（SQLite）

| テーブル | 保存するデータ |
| --- | --- |
| `vehicles` | 車両資料、内蔵カタログの参照ID、詳細諸元のJSON |
| `fuel_logs` | 給油の金額、単価、給油量、走行距離、燃費など |
| `maintenance_logs` | 整備内容、金額、日付、走行距離、メモ、写真URI |
| `expiration_items` | 期限種別ごとの期限日とリマインド日 |
| `app_settings` | 通知設定、燃料種別、燃費の表示単位、愛車の表示名、ホーム画像の参照 |

ホーム画像は、写真ライブラリから選んだファイルのコピーをアプリの保存領域に持つ。テーブル定義とマイグレーションは実装を参照する。[SQLiteスキーマ](../mobile/src/infrastructure/db/schema.ts)

---

## 5. 通知フロー（30日前リマインド）

1. 期限（車検／保険／タイヤ）を保存
2. `reminder_date = expiration_date - 30日` を算出して保存
3. 通知権限を確認（未許可なら警告・スケジュールしない）
4. 設定で通知がONの場合のみスケジュール
5. `reminder_date` が予約時点より未来の場合にローカル通知をスケジュール
6. アプリ起動時に以下を検証しリスケジュール
   - 期限変更・削除
   - 端末再起動や通知消失
7. 期限当日が過ぎたら「期限切れ」状態で表示

## 6. 自動車関連ニュースの取得・表示

- `dashboard/data/carNews.ts` はCar WatchのRSSを解析し、記事URLで重複を除き、配信日時の新しい順に並べる。配信元の記事一覧から対応するサムネイルを照合する
- `useCarNews` はニュースと画像情報を並行して取得する。ホームにフォーカスしたときは前回の取得開始から5分以上経過していれば再取得し、先頭での引き下げや「再読み込み」では手動で取得できる
- 記事データはメモリで管理する。記事の追加表示には取得済みの配信分を使う。取得に失敗した場合は、すでに取得した記事や画像情報を表示に使える
- `CarNewsArticleScreen` はアプリ内のWebViewで記事を表示し、メインフレームのページ遷移はCar Watch内に限定する
