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
- 記録では給油と整備を時系列で一覧し、種別で絞り込めます。日付は年・月・日のホイールで選択します。
- 期限では車検・保険・タイヤ交換の期限とリマインド予定日を確認できます。
- 分析では月別と年別の推移を切り替え、給油・整備の内訳、年間維持費、年間燃料代、月平均を確認できます。

設定はホーム右上から開きます。設定、車両資料、詳細、追加、編集の画面は Root Stack Navigator で管理します。

「設定 → 車両資料」では、日本向けの内蔵カタログからメーカー、車種、年式・グレードを選び、補完された情報を確認して保存できます。メーカー一覧は日本車・外車で切り替えられ、外車はブランドの発祥国で絞り込めます。対応するブランドのロゴはメーカー一覧と保存済みの車両資料に表示します。一覧にない車は手入力で登録できます。

### 車種一覧の出典と更新

- 日本仕様は国土交通省の[自動車燃費一覧](https://www.mlit.go.jp/jidosha/jidosha_mn10_000002.html)（2023〜2025年末掲載）をGarageNoteで加工しています。掲載年と型式を表示し、資料に記載のない車両の年式は空欄にします。[国土交通省の利用条件](https://www.mlit.go.jp/link.html)
- 一部の車種はメーカー公式資料で補完しています。アプリ内の選択結果から各資料を参照できます。

内蔵ファイルは次のコマンドで再生成できます。元ファイルの保存先に任意の作業用ディレクトリを指定します。

```sh
python3 scripts/build-vehicle-catalog.py /tmp/garagenote-catalog-sources --download
```

### ブランドロゴの出典

画像はオフライン表示用にPNGへ変換し、アプリに同梱しています。ロゴは各ブランドの識別に使用し、商標は各権利者に帰属します。

- Simple Icons v16.39.0のアイコンを使用しています。[Simple Icons](https://github.com/simple-icons/simple-icons)・[利用に関する注意事項](https://github.com/simple-icons/simple-icons/blob/develop/DISCLAIMER.md)
- Wikimedia CommonsのCC0素材を使用しています。AbarthとAlfa Romeoはバッジ写真をトリミングしています。[Abarth（Daderot）](https://commons.wikimedia.org/wiki/File:Abarth_logo_-_London,_UK_-_DSC05173.jpg)・[Alfa Romeo（Corvettec6r）](https://commons.wikimedia.org/wiki/File:Alfa_Romeo_Giulietta_2012_rear_logo.jpg)・[Jaguar（Kai xzzrs）](https://commons.wikimedia.org/wiki/File:Jaguar-cars-logo-svgrepo-com.svg)
- Wikimedia Commonsのパブリックドメイン素材を使用しています。[ダイハツ](https://commons.wikimedia.org/wiki/File:Daihatsu_symbol.svg)・[Land Rover](https://commons.wikimedia.org/wiki/File:Land_Rover_2023.svg)・[Lexus](https://commons.wikimedia.org/wiki/File:Lexus.svg)・[Mercedes-Benz](https://commons.wikimedia.org/wiki/File:Mercedes-Benz_free_logo.svg)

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
