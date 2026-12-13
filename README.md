# GarageNote

GarageNote は、車の給油・整備・期限・月間コストを管理するためのローカルファーストなモバイルアプリです。

アプリ本体は `mobile/` 配下の Expo / React Native プロジェクトとして実装されています。リポジトリ直下の `codex/` には、仕様・設計・QA・実装タスクのドキュメントがあります。

## 主な機能

- 給油記録の作成・表示・更新・削除
- 整備記録の作成・表示・更新・削除
- 車検、保険、タイヤ交換の期限管理
- 期限30日前のローカル通知
- 給油費・整備費の月間分析
- SQLite によるオフライン保存
- 通知設定と燃費単位の切り替え

## スコープ

GarageNote v1 は、1台の車を管理する個人ユーザー向けです。

含むもの:

- 端末内だけで完結するデータ保存
- SQLite スキーマとマイグレーション管理
- 満タン法による燃費計算
- 月間コストの集計と推移表示
- 期限リマインドのローカル通知

v1 では含まないもの:

- バックエンドやクラウド同期
- 複数車両対応
- 年次推移や予測などの高度な分析
- インポート / エクスポート

## 技術スタック

- Expo
- React Native
- TypeScript
- `expo-sqlite`
- Expo Notifications
- React Navigation
- Zustand

## プロジェクト構成

```text
GarageNote/
  codex/
    design.md                 プロダクト仕様
    ArchitectureSpec.md       Feature ベースのアーキテクチャ
    DatabaseMigrationSpec.md  SQLite マイグレーション方針
    NavigationSpec.md         ナビゲーション設計
    QA.md                     手動 QA チェックリスト
    task.md                   実装タスク一覧
    summarize.md              実装サマリー

  mobile/
    App.tsx
    index.ts
    package.json
    app.json
    src/
      app/
        navigation/           Root Stack と Bottom Tabs
        store/                Zustand Store
        notifications/        通知同期
        bootstrap.ts          アプリ起動時の初期化
      features/
        fuel/
        maintenance/
        expiration/
        analytics/
        settings/
      infrastructure/
        db/                   SQLite 初期化とスキーマ
        notifications/        通知権限とスケジュール
      shared/
        components/
        domain/
        utils/
```

## アーキテクチャ

Feature ベースの構成を採用し、MVVM + Clean Architecture に近い責務分離にしています。

```text
UI Screen
  -> Zustand Store
  -> UseCase
  -> Repository
  -> Infrastructure
```

各レイヤーの役割:

- `features/*/ui`: 画面と UI コンポーネント
- `app/store`: ViewModel 相当の状態と画面向けアクション
- `features/*/usecases`: アプリケーションロジック
- `features/*/data`: Repository 実装
- `features/*/domain`: ドメイン型、定数、ルール
- `infrastructure`: SQLite や通知などの外部 I/O
- `shared`: 複数 Feature で使う共通部品とユーティリティ

## データモデル

主要なエンティティ:

- `Vehicle`
- `FuelLog`
- `MaintenanceLog`
- `ExpirationItem`
- `MonthlySummary`

SQLite テーブル:

- `vehicles`
- `fuel_logs`
- `maintenance_logs`
- `expiration_items`

スキーマ変更は SQLite の `PRAGMA user_version` で管理します。マイグレーションはアプリ起動時に適用し、原則として破壊的変更を避けます。

## ナビゲーション

主要画面は下部のタブで切り替えます。

- ホームから今月の支出、直近の期限、最近の記録を確認し、給油・整備を追加できます。
- ホーム下部の「車ニュース」では、Car Watchの公開RSSの見出しを新着順に表示し、配信元の記事一覧に画像があればサムネイルを添えます。下にスクロールすると8件ずつ続きが表示され、画面を上から引き下げると最新の配信分を取得します。記事はアプリ内のWebViewで開きます。[Car WatchのRSS配信](https://car.watch.impress.co.jp/docs/common/rss.html)
- 記録では給油と整備を時系列で一覧し、種別で絞り込めます。日付は年・月・日のホイールで選択します。
- 期限では車検・保険・タイヤ交換の期限とリマインド予定日を確認できます。
- 分析では月別と年別の推移を切り替え、給油・整備の内訳、年間維持費、年間燃料代、月平均を確認できます。

設定はホーム右上から開きます。設定、車両資料、詳細、追加、編集の画面は Root Stack Navigator で管理します。

「設定 → プライバシーとサポート」からウェブページを開けます。公開する際は、GitHub Pagesの公開元に `main` ブランチの `/docs` を指定します。[プライバシーポリシー原稿](docs/privacy-policy.md) · [サポート原稿](docs/support.md)

「設定 → ホームの表示」で、ホームの見出しに使う愛車の表示名と、写真ライブラリから選んだホーム画像を端末内に保存できます。表示名を空欄で保存するか「既定の画像に戻す」を選ぶと、それぞれ初期表示に戻ります。

「設定 → 車両資料」では、登録した資料を編集・削除できます。内蔵カタログからメーカー、車種、年式・グレードを選ぶと、出典のある情報を補完します。メーカー一覧で「外車」を選ぶと、主要国のチップから直接絞り込めます。ほかの国・地域は「その他」から選べます。メーカーの日本語名・英語名で検索でき、メーカーだけ選んで車種を手入力することもできます。

詳細諸元では、駆動方式、ハンドル位置、変速機、定員、ドア数、発売年月、車体・室内寸法、重量、シート列数、10・15／JC08／WLTC燃費を保存できます。WLTCは市街地・郊外・高速道路の値も記録できます。性能項目は、エンジン最高出力、システム・モーター最高出力、最大トルク、0–100 km/h加速を記録できます。補完できる項目は車種・型式・出典によって異なります。

### 車種一覧の出典と更新

- 国土交通省の[自動車燃費一覧](https://www.mlit.go.jp/jidosha/jidosha_mn10_000002.html)（2023〜2025年末時点）をGarageNoteで加工しています。表の駆動方式、変速機、乗車定員、車両重量、燃費を利用し、複数の公表値があるときは範囲で表示します。掲載年は元資料の集計時点です。[国土交通省の利用条件](https://www.mlit.go.jp/link.html)
- 環境省の[次世代自動車ガイドブック2018–2019](https://www.env.go.jp/air/car/vehicles2018/2018.html)と[次世代モビリティガイドブック2019–2020](https://www.env.go.jp/air/2019.html)をGarageNoteで加工しています。日本向けの掲載車両から、車体・室内寸法、排気量、最高出力、最大トルク、駆動方式などを収録しています。ガイドブック掲載年月は年式と区別して表示し、参照リンクから該当ページを開けます。[環境省の利用条件](https://www.env.go.jp/mail.html)
- メーカー一覧は[日本自動車工業会の会員一覧](https://www.jama.or.jp/library/link/members.html)、[日本自動車輸入組合の輸入車市場資料](https://www.jaia-jp.org/cms/wp-content/uploads/2025iamj-1.pdf)などを参考に、旧ブランド、商用車、並行輸入で使われる名称も収録しています。MINIはブランド発祥国のイギリスで検索できます。
- メーカー公式資料から車種名と一部グレードの諸元を補完しています。旧車の車種名には国土交通省の届出も参照しています。対象の車両資料から各資料を開けます。車種名まで収録している場合は、詳細諸元を手入力できます。
- 0–100 km/h加速は、メーカー資料に該当グレードの値が掲載されている場合に収録します。選んだ車両に諸元がある場合は入力欄に反映し、詳細欄を開きます。

内蔵ファイルは次のコマンドで再生成できます。元ファイルの保存先に任意の作業用ディレクトリを指定します。

```sh
python3 scripts/build-vehicle-catalog.py /tmp/garagenote-catalog-sources --download
```

環境省の諸元データを再生成する場合は、PyMuPDF 1.26.5 を導入したPython環境で、各版の全体PDFを発行順に指定します。

```sh
python3 scripts/build-mobility-guide-catalog.py /tmp/guide-2018-2019.pdf /tmp/guide-2019-2020.pdf
```

### ブランドロゴの出典

画像はオフライン表示用にPNGへ変換し、アプリに同梱しています。ロゴは各ブランドの識別に使用し、商標は各権利者に帰属します。

- Porsche、BMW、Škodaはメーカー公式の画像を使用しています。[Porsche Design System](https://designsystem.porsche.com/v3/components/crest/configurator/)・[BMW Japan](https://www.bmw.co.jp/ja/index.html)・[Škoda Storyboard](https://www.skoda-storyboard.com/en/company-logo/)
- Ferrari、Ford、スバルなどのカラー画像には、現行・歴代の車両エンブレムも使用しています。[VehicleSpecsのロゴコレクション](https://github.com/vehiclespecs/brand-logos/tree/3f0929e70e0a9a2a502063edc4b3e5c0146cba74)・[BYDのロゴ（Wikimedia Commons）](https://commons.wikimedia.org/wiki/File:BYD_Auto_2022_logo.svg)
- Simple Icons v16.39.0のアイコンを使用しています。[Simple Icons](https://github.com/simple-icons/simple-icons)・[利用に関する注意事項](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md)
- Wikimedia Commonsの画像を使用しています。[トヨタ](https://commons.wikimedia.org/wiki/File:Toyota_logo_(Red).svg)・[Jaguar（Kai xzzrs、CC0）](https://commons.wikimedia.org/wiki/File:Jaguar-cars-logo-svgrepo-com.svg)・[ダイハツ](https://commons.wikimedia.org/wiki/File:Daihatsu_symbol.svg)・[Lexus](https://commons.wikimedia.org/wiki/File:Lexus.svg)・[Mercedes-Benz](https://commons.wikimedia.org/wiki/File:Mercedes-Benz_free_logo.svg)

## セットアップ

依存関係をインストールして Expo アプリを起動します。

```sh
cd mobile
npm install
npm run android
```

その他のよく使うコマンド:

```sh
npm run ios
npm run web
npx expo prebuild
```

Android Studio でビルドしたい場合は、`npx expo prebuild` を実行してから `mobile/android/` を開きます。

Firebase Analytics と Crashlytics の接続、開発ビルド、ダッシュボードでの確認は [Firebase 設定ガイド](docs/firebase-setup.md) を参照してください。

## QA

手動 QA 項目は `codex/QA.md` にあります。主な確認観点は以下です。

- Android、iOS、Web で起動できる
- 空データ時の表示が正しい
- 給油・整備の CRUD が動作する
- 初回給油の燃費が未表示になる
- 過去日の期限が「期限切れ」表示になる
- 未来日の期限が「残りX日」表示になる
- 通知権限と通知 ON/OFF が正しく動作する
- 月間分析の合計とグラフがデータに応じて更新される

## 開発メモ

- Expo アプリは `mobile/` 配下にあります。npm コマンドは `mobile/` で実行してください。
- `package-lock.json` の取得元 URL は public npm registry を使います。
- Expo prebuild で生成される native フォルダは、基本的に直接編集しないでください。
- Feature 実装は既存の `domain / data / usecases / ui` 構成に合わせてください。
