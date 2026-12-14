# Navigation Specification (React Navigation)

## 前提
- 下部タブは「ホーム」「記録」「期限」「分析」
- ホームと記録の下部に「給油＋」「整備＋」のボタンを表示する
- 設定はホーム右上の歯車から開く

---

## ナビゲーション構成

### Root
- `RootNavigator`
  - `MainTabs`
  - `SettingsHomeScreen`（`Settings`）
  - `VehicleNotesScreen` / `VehicleFormScreen`（車両資料の一覧・追加・編集）
  - `CarNewsArticleScreen`（`CarNewsArticle`）
  - `RecordImportScreen`（`RecordImport`）
  - `Detail/Create/Edit Screens`（Stackで管理）

### MainTabs（Bottom Tabs）
1. `HomeTab`（ホーム）
2. `LogsTab`（記録）
3. `ExpirationTab`（期限）
4. `AnalyticsTab`（分析）

---

## 画面一覧（主要）

### HomeTab
- `GarageHomeScreen`
  - 愛車の表示名・ホーム画像、今月の支出、直近の期限、最近の記録を表示する
  - 「最近の記録」の下に「自動車関連ニュース」を表示する。記事をタップすると、記事URLを渡して `CarNewsArticle` を開く
  - 記事画面はCar Watchをアプリ内のWebViewで表示する。戻るボタンでホームの一覧に戻る

### LogsTab
- `LogsHomeScreen`
  - 給油・整備を時系列で表示し、「すべて」「給油」「整備」で絞り込む
  - 下部のボタンから給油・整備を追加する
  - 右上のノートアイコンで「記録の取り込み」「記録の出力」を開く。「記録の取り込み」は `RecordImport` へ進み、「記録の出力」はバックアップの共有画面を開く
- `RecordImportScreen`
  - バックアップファイルを選ぶと出力日とデータの件数を確認できる。確定後は記録へ戻れる
  - AIの回答を貼り付けると給油・整備の取り込み内容を確認できる
- `FuelLogDetailScreen`
- `MaintenanceLogDetailScreen`

### ExpirationTab
- `ExpirationHomeScreen`
  - 車検/保険/タイヤ交換の期限カード
  - 期限切れ・残日数表示
- `ExpirationEditScreen`

### AnalyticsTab
- `MonthlyAnalyticsScreen`
  - 月別・年別の費用（給油・整備）
  - 円グラフ（内訳）
  - トレンドグラフ（月別・年別の推移）

### 設定画面
- `SettingsHomeScreen`
  1. 車両資料
  2. ホームの表示（愛車の表示名・ホーム画像）
  3. 既定の燃料種別
  4. 燃費の表示単位（km/L、L/100 km）
  5. 利用状況とクラッシュの共有（Firebaseに対応するビルド）
  6. 期限リマインド（通知権限・有効／無効）
  7. プライバシーとサポート（ブラウザで開く）
  8. アプリバージョン

---

## Stack遷移（詳細/作成/編集）
- `FuelLogDetailScreen`
- `FuelLogCreateScreen`
- `FuelLogEditScreen`
- `MaintenanceLogDetailScreen`
- `MaintenanceLogCreateScreen`
- `MaintenanceLogEditScreen`
- `ExpirationEditScreen`（`type` を渡して編集）
- `VehicleFormScreen`（追加時は引数を省略し、編集時は `id` を渡す）
- `CarNewsArticleScreen`（`url` を渡して記事を表示）

---

## 画面遷移フロー

### 給油記録
`LogsHome` → `FuelLogDetail` → `FuelLogEdit`

### 整備記録
`LogsHome` → `MaintenanceLogDetail` → `MaintenanceLogEdit`

### 期限管理
`ExpirationHome` → `ExpirationEdit(type)`

### 分析
`MonthlyAnalytics`（読み取りのみ、遷移なし）

---

## ナビゲーション命名規約
- Stack: `XStack`
- Tabs: `MainTabs`
- Screens: `PascalCaseScreen`
- Params: `XxxStackParamList`
