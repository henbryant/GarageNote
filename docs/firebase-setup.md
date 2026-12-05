# GarageNote の Firebase 設定

Firebase Analytics はアクティブユーザーとセッションを集計し、Crashlytics はクラッシュと影響を受けた端末を確認するために使います。給油、整備、期限、車両資料は SQLite に保存し、これらの記録を Analytics のイベントや Crashlytics のログに添付する処理はありません。Firebase SDK は同意後に利用状況や診断情報を収集します。

## 1. Firebase Console で両OSを登録する

1. [Firebase Console](https://console.firebase.google.com/) で GarageNote 用のプロジェクトを作り、Google Analytics を有効にします。検証イベントを本番の集計から分けたい場合は、検証用プロジェクトでも同じ手順を行います。
2. プロジェクトの設定から iOS アプリを追加し、Bundle ID に `com.henbryant.mobile` を指定します。`GoogleService-Info.plist` をダウンロードします。
3. 同じプロジェクトに Android アプリを追加し、パッケージ名に `com.henbryant.mobile` を指定します。`google-services.json` をダウンロードします。
4. 両方のファイルを `mobile/` に配置します。ジョブで別の場所に置く場合は、ファイルのパスを環境変数 `GOOGLE_SERVICE_INFO_PLIST` と `GOOGLE_SERVICES_JSON` に渡せます。CI のビルド環境では `GARAGENOTE_ENABLE_FIREBASE=1` を指定すると、ファイルが不足したビルドを防げます。

[Apple アプリの追加](https://firebase.google.com/docs/ios/setup) · [Android アプリの追加](https://firebase.google.com/docs/android/setup)

## 2. Firebase を含むネイティブビルドを作る

Xcode と iOS Simulator、Android SDK とエミュレータを用意します。既存の開発ビルドを更新するときも、Firebase のネイティブ SDK を組み込むために再ビルドします。

```sh
cd mobile
npm ci
GARAGENOTE_ENABLE_FIREBASE=1 npx expo prebuild
GARAGENOTE_ENABLE_FIREBASE=1 npx expo run:ios
GARAGENOTE_ENABLE_FIREBASE=1 npx expo run:android
```

開発ビルドがインストール済みなら、JavaScript の変更は `npm run start:dev` で確認できます。普段の Expo Go は `npm start` で起動でき、Firebase の送信テストは開発ビルドで行います。接続先を切り替えるときは、設定ファイルを入れ替えてネイティブプロジェクトを再生成・再ビルドします。

Expo Go とネイティブ開発ビルドは別の保存領域を使います。Expo Go にある給油・整備の記録を開発ビルドで使う場合は、別途データの移行が必要です。

[Expo の Firebase ガイド](https://docs.expo.dev/guides/using-firebase/)

## 3. 同意の切り替えと Analytics を確認する

1. Firebase 対応ビルドを起動し、ホーム右上の設定から「利用状況とクラッシュの共有」を開きます。初期状態はオフです。オンにして再起動し、選択が保持されることを確認します。
2. iOS は Xcode の Scheme の実行引数に `-FIRDebugEnabled` を追加します。Android は `adb shell setprop debug.firebase.analytics.app com.henbryant.mobile` を実行してアプリを開きます。
3. Firebase Console の Analytics の DebugView で対象端末を選び、`session_start` や `user_engagement` などの自動イベントを確認します。確認後、iOS は `-FIRDebugDisabled`、Android は `adb shell setprop debug.firebase.analytics.app .none.` でデバッグモードを解除します。
4. 共有をオフにして再起動し、新しいイベントが送られないことを確認します。Crashlytics の収集停止は次回起動時に反映されます。
5. 日常の集計は Google Analytics の「レポート → エンゲージメント → 概要」にある「期間別のユーザー アクティビティ」の **1日** 系列を見ます。これが DAU です。必要に応じてアプリの比較を追加し、iOS と Android を確認します。共有を許可した利用者が集計対象で、通常レポートは DebugView より反映に時間がかかります。

[DebugView の設定](https://firebase.google.com/docs/analytics/debugview) · [エンゲージメント概要](https://support.google.com/analytics/answer/13391283) · [アクティブユーザーの定義](https://support.google.com/analytics/answer/12253918)

## 4. Crashlytics の受信を確認する

公開するビルドと区別できる検証用のリリースビルドを作ります。下のコマンドはシミュレータ・エミュレータで試す例です。既存の内部配布フローがある場合は、同じ環境変数を検証ビルドに設定できます。

```sh
cd mobile
GARAGENOTE_ENABLE_FIREBASE=1 GARAGENOTE_FIREBASE_TEST_CRASH=1 npx expo run:ios --configuration Release
GARAGENOTE_ENABLE_FIREBASE=1 GARAGENOTE_FIREBASE_TEST_CRASH=1 npx expo run:android --variant release
```

1. アプリをホーム画面から開き、設定で共有をオンにします。
2. 設定に表示される「テストクラッシュを発生」を押し、終了したアプリを開き直します。iOS は Xcode のデバッガを外した状態でクラッシュさせます。
3. Firebase Console の Crashlytics で iOS・Android それぞれのテストクラッシュとスタックトレースを確認します。開発クライアントのエラー画面がクラッシュを捕捉する場合は、通常のリリースビルドで確認します。
4. 公開用ビルドでは `GARAGENOTE_FIREBASE_TEST_CRASH` を設定せず、設定にテストボタンが出ないことを確認します。プライバシーポリシーと App Store Connect の App Privacy、Google Play のデータ セーフティには、実際に使う SDK と収集範囲を反映します。

[Crashlytics のテスト手順 iOS](https://firebase.google.com/docs/crashlytics/ios/test-implementation) · [Android](https://firebase.google.com/docs/crashlytics/android/test-implementation) · [App Store のデータ申告](https://firebase.google.com/docs/ios/app-store-data-collection) · [Google Play のデータ申告](https://firebase.google.com/docs/android/play-data-disclosure)
