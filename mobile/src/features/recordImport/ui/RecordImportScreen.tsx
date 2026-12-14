import { usePreventRemove } from '@react-navigation/native';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useRef, useState } from 'react';
import { Alert, FlatList, Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import type { RootStackParamList } from '../../../app/navigation/types';
import { syncExpirationNotifications } from '../../../app/notifications/syncExpirationNotifications';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { Button, IconTile } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { formatDate, formatNumber, formatYen } from '../../../shared/utils/format';
import { fuelLabels } from '../../fuel/ui/fuelLabels';
import type { DataBackup } from '../domain/backup';
import { importPrompt } from '../domain/records';
import { previewImport, saveImport, type ImportChange } from '../usecases/importRecords';
import { restoreBackup, selectBackup } from '../usecases/transferBackup';

const PreviewRow = ({ item }: { item: ImportChange }) => {
  const fuel = 'fuelAmount' in item;
  const details = fuel
    ? [
        fuelLabels[item.fuelType],
        item.wasPartialFill && '部分給油',
        `${formatNumber(item.fuelAmount)} L`,
        item.unitPrice != null && `${formatNumber(item.unitPrice)} 円/L`,
        item.tripDistance != null && `給油間 ${formatNumber(item.tripDistance)} km`,
        item.reportedEfficiency != null && `満タン法 ${formatNumber(item.reportedEfficiency)} km/L`,
        item.meterEfficiency != null && `メーター ${formatNumber(item.meterEfficiency)} km/L`,
      ]
    : [item.maintenanceType, item.memo];
  if (item.mileage != null) details.push(`総走行距離 ${formatNumber(item.mileage)} km`);
  const checkCost = fuel && !item.existingId && item.unitPrice != null && Math.abs(item.unitPrice * item.fuelAmount - item.fuelCost) > 1;
  const tone = fuel ? 'fuel' : 'service';
  return (
    <View style={[ui.card, ui.row, styles.record]}>
      <IconTile icon={tone} tone={tone} />
      <View style={ui.grow}>
        {item.existingId && <Text style={ui.muted}>登録済みの給油に燃費を補完</Text>}
        <Text style={ui.label}>{formatDate(item.date)}　{formatYen(fuel ? item.fuelCost : item.cost)}</Text>
        <Text style={ui.muted}>{details.filter(Boolean).join(' · ')}</Text>
        {checkCost && <Text style={styles.warning}>単価 × 給油量と支払額に差があります。割引や入力内容を確認してください。</Text>}
      </View>
    </View>
  );
};

export const RecordImportScreen = ({ navigation }: NativeStackScreenProps<RootStackParamList, 'RecordImport'>) => {
  const [showPrompt, setShowPrompt] = useState(false);
  const [copied, setCopied] = useState(false);
  const [text, setText] = useState('');
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof previewImport>>>();
  const [backup, setBackup] = useState<DataBackup | null>(null);
  const [operation, setOperation] = useState<'backup' | 'records'>();
  const inFlight = useRef(false);
  const busy = operation !== undefined;
  usePreventRemove(busy, () => {});

  const copyPrompt = async () => {
    try {
      const clipboard = await import('expo-clipboard');
      if (await clipboard.setStringAsync(importPrompt)) {
        setCopied(true);
        return;
      }
    } catch {
      // クリップボードが使えない場合も本文から選択できるようにする。
    }
    setShowPrompt(true);
    Alert.alert('コピーできませんでした', 'プロンプトの本文を長押ししてコピーしてください。');
  };

  const paste = async () => {
    try {
      const clipboard = await import('expo-clipboard');
      const value = await clipboard.getStringAsync();
      if (value.trim()) {
        setText(value);
        return;
      }
    } catch {
      // OSの貼り付け操作を案内する。
    }
    Alert.alert('貼り付けできませんでした', 'AIの回答をコピーし、入力欄を長押しして貼り付けてください。');
  };

  const submit = async () => {
    if (inFlight.current) return;
    Keyboard.dismiss();
    inFlight.current = true;
    setOperation('records');
    try {
      if (!preview) {
        const result = await previewImport(text);
        if (result.records.length === 0) {
          Alert.alert('すべて登録済みです', `${result.skipped}件の記録が重複しています。`);
        } else {
          setPreview(result);
        }
        return;
      }
      const saved = await saveImport(preview.records);
      Alert.alert('取り込み完了', `給油・整備の記録に${saved}件反映しました。`, [
        { text: '記録に戻る', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      if (preview) {
        Alert.alert('保存できませんでした', '時間をおいてもう一度お試しください。');
      } else {
        Alert.alert('取り込み内容を確認してください', error instanceof Error ? error.message : 'もう一度お試しください。');
      }
    } finally {
      inFlight.current = false;
      setOperation(undefined);
    }
  };

  const importBackup = async () => {
    if (inFlight.current) return;
    Keyboard.dismiss();
    inFlight.current = true;
    setOperation('backup');
    try {
      if (!backup) {
        setBackup(await selectBackup());
        return;
      }
      const added = await restoreBackup(backup);
      const refreshed = await useSettingsStore.getState().loadPreferences()
        .then(() => syncExpirationNotifications(() => useSettingsStore.getState().notificationsEnabled))
        .then(() => true)
        .catch(() => false);
      setBackup(null);
      const summary = `給油・整備・期限・車両資料を${added}件追加しました。`;
      Alert.alert('取り込み完了', refreshed ? summary : `${summary}\n設定と通知を反映するにはアプリを再起動してください。`, [
        { text: '記録に戻る', onPress: () => navigation.goBack() },
      ]);
    } catch (error) {
      if (backup) {
        Alert.alert('取り込めませんでした', 'ファイルと端末の空き容量を確認して、もう一度お試しください。');
      } else {
        Alert.alert('ファイルを読み込めませんでした', error instanceof Error ? error.message : 'もう一度お試しください。');
      }
    } finally {
      inFlight.current = false;
      setOperation(undefined);
    }
  };

  if (backup) {
    const { tables } = backup;
    return (
      <Screen footer={
        <View style={styles.actions}>
          <Button label="戻る" variant="secondary" disabled={busy} onPress={() => setBackup(null)} />
          <View style={ui.grow}>
            <Button label={busy ? '取り込み中…' : 'このバックアップを取り込む'} disabled={busy} onPress={importBackup} />
          </View>
        </View>
      }>
        <View style={[ui.card, styles.group]}>
          <Text style={ui.section}>バックアップの内容</Text>
          <Text style={ui.muted}>出力日 {new Date(backup.exportedAt).toLocaleDateString('ja-JP')}</Text>
          <Text style={ui.label}>給油 {tables.fuel_logs.length}件　整備 {tables.maintenance_logs.length}件</Text>
          <Text style={ui.label}>期限 {tables.expiration_items.length}件　車両資料 {tables.vehicles.length}件</Text>
          {(tables.app_settings.length > 0 || backup.homePhoto) && (
            <Text style={ui.label}>{[tables.app_settings.length > 0 && 'アプリの設定', backup.homePhoto && 'ホーム画像'].filter(Boolean).join('・')}</Text>
          )}
          <Text style={ui.muted}>同じ記録や設定がある場合は、この端末の内容を優先します。</Text>
        </View>
      </Screen>
    );
  }

  if (preview) {
    return (
      <Screen scroll={false} footer={
        <View style={styles.actions}>
          <Button label="修正する" variant="secondary" disabled={busy} onPress={() => setPreview(undefined)} />
          <View style={ui.grow}>
            <Button label={busy ? '保存中…' : `${preview.records.length}件を取り込む`} disabled={busy} onPress={submit} />
          </View>
        </View>
      }>
        <FlatList
          contentContainerStyle={[ui.page, styles.list]}
          data={preview.records}
          keyExtractor={(_, index) => String(index)}
          renderItem={({ item }) => <PreviewRow item={item} />}
          ListHeaderComponent={
            <View style={styles.group}>
              <Text style={ui.section}>給油 {preview.fuelCount}件　整備 {preview.maintenanceCount}件</Text>
              {preview.updates > 0 && (
                <Text style={ui.label}>燃費の補完 {preview.updates}件　新規追加 {preview.records.length - preview.updates}件</Text>
              )}
              {preview.skipped > 0 && <Text style={ui.muted}>登録済み・回答内の重複 {preview.skipped}件を除外しました。</Text>}
              <Text style={ui.muted}>元の記録と件数、日付、金額、給油間の距離が合っているか確認してください。</Text>
            </View>
          }
        />
      </Screen>
    );
  }

  return (
    <Screen keyboard>
      <View style={[ui.card, styles.group]}>
        <Text style={ui.section}>バックアップから取り込む</Text>
        <Text style={ui.muted}>以前の端末でGarageNoteから出力したファイルを選んでください。</Text>
        <Button label={operation === 'backup' ? '確認中…' : 'バックアップファイルを選ぶ'} variant="secondary" disabled={busy} onPress={importBackup} />
      </View>
      <View style={[ui.card, styles.group]}>
        <Text style={ui.section}>1. 過去の記録を整える</Text>
        <Text style={ui.muted}>プロンプトをコピーし、給油・整備の記録と一緒にChatGPTやGeminiに送ってください。氏名や車両番号などは送信前に取り除いてください。</Text>
        <Button label={copied ? 'もう一度コピー' : 'プロンプトをコピー'} variant="secondary" icon="notebook" disabled={busy} onPress={copyPrompt} />
        {copied && <Text accessibilityLiveRegion="polite" style={ui.muted}>プロンプトをコピーしました。</Text>}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: showPrompt }}
          hitSlop={8}
          onPress={() => setShowPrompt(!showPrompt)}
        >
          <Text style={styles.link}>{showPrompt ? 'プロンプトを閉じる' : 'プロンプトを見る'}</Text>
        </Pressable>
        {showPrompt && <Text selectable style={ui.muted}>{importPrompt}</Text>}
      </View>
      <View style={[ui.card, styles.group]}>
        <Text style={ui.section}>2. AIの回答を貼り付ける</Text>
        <Text style={ui.muted}>回答のコード枠にあるコピーボタンで、記録をまとめてコピーしてください。</Text>
        <TextInput
          accessibilityLabel="AIの回答"
          placeholder="ここに回答のJSONを貼り付けてください"
          placeholderTextColor={colors.muted}
          multiline
          smartInsertDelete={false}
          autoCorrect={false}
          autoCapitalize="none"
          spellCheck={false}
          editable={!busy}
          style={styles.input}
          value={text}
          onChangeText={setText}
        />
        <Button label="クリップボードから貼り付け" variant="secondary" disabled={busy} onPress={paste} />
        <Text style={ui.muted}>同じ記録は自動で除外し、登録済みの給油は空欄の燃費だけを補います。</Text>
      </View>
      <Button label={operation === 'records' ? '確認中…' : '取り込み内容を確認'} disabled={busy || !text.trim()} onPress={submit} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  group: { gap: 12 },
  warning: { ...ui.muted, color: colors.warning },
  link: { color: colors.olive, textAlign: 'center', fontSize: 14, fontWeight: '600', paddingVertical: 5 },
  input: {
    height: 138, padding: 12, borderWidth: 1, borderColor: colors.line, borderRadius: 13, fontSize: 15,
    backgroundColor: colors.background, color: colors.ink, textAlignVertical: 'top',
  },
  list: { gap: 10 },
  record: { padding: 12 },
  actions: { flexDirection: 'row', gap: 10, padding: 12, borderTopWidth: 1, borderColor: colors.line },
});
