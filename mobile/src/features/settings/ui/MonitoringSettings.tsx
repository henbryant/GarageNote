import { Alert, StyleSheet, Switch, Text, View } from 'react-native';
import { useMonitoringStore } from '../../../app/store/useMonitoringStore';
import {
  monitoringAvailable, testCrashAvailable, triggerTestCrash,
} from '../../../infrastructure/monitoring/firebaseMonitoring';
import { Button } from '../../../shared/components/Controls';
import { colors, ui } from '../../../shared/theme';

export const MonitoringSettings = () => {
  const { allowed, ready, saving, error, requestedChoice, initialize, setAllowed } = useMonitoringStore();
  if (!monitoringAvailable) return null;

  return (
    <View style={[ui.card, styles.card]}>
      <View style={ui.row}>
        <Text accessibilityRole="header" style={[ui.section, ui.grow]}>利用状況とクラッシュの共有</Text>
        <Switch
          accessibilityLabel="利用状況とクラッシュの共有"
          value={allowed}
          disabled={!ready || saving}
          onValueChange={(value) => void setAllowed(value)}
          trackColor={{ false: colors.line, true: colors.olive }}
        />
      </View>
      <Text style={ui.muted}>アプリ改善のため、利用状況とクラッシュの診断情報を Google Firebase に送信します。給油・整備などの記録は端末内に保存されます。</Text>
      {error && (
        <>
          <Text accessibilityRole="alert" style={styles.error}>共有設定を反映できませんでした。もう一度お試しください。</Text>
          <Button
            label="設定を再適用"
            variant="secondary"
            disabled={!ready || saving}
            onPress={() => void (requestedChoice === null ? initialize() : setAllowed(requestedChoice))}
          />
        </>
      )}
      {testCrashAvailable && ready && allowed && !saving && !error && (
        <Button label="テストクラッシュを発生" variant="secondary" onPress={() => Alert.alert(
          'Crashlyticsの送信を確認しますか？',
          'アプリが終了します。再起動するとテストレポートが送信されます。',
          [
            { text: 'キャンセル', style: 'cancel' },
            { text: 'テストを実行', onPress: triggerTestCrash },
          ],
        )} />
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: { gap: 8 },
  error: { color: colors.warning },
});
