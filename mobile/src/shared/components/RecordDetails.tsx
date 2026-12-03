import { Alert, StyleSheet, Text, View } from 'react-native';
import { colors, ui } from '../theme';
import { formatDate, formatYen } from '../utils/format';
import { Button, IconTile } from './Controls';
import { Screen } from './Screen';

type RecordDetailsProps = {
  kind: 'fuel' | 'service';
  title: string;
  date: string | null;
  cost: number;
  fields: { label: string; value: string }[];
  onEdit: () => void;
  onDelete: () => Promise<void>;
};

export const RecordDetails = ({ kind, title, date, cost, fields, onEdit, onDelete }: RecordDetailsProps) => (
  <Screen>
    <View style={[ui.card, styles.summary]}>
      <View style={ui.row}>
        <IconTile icon={kind} tone={kind} />
        <View style={ui.grow}>
          <Text style={ui.section}>{title}</Text>
          <Text style={ui.muted}>{formatDate(date)}</Text>
        </View>
      </View>
      <Text style={ui.money}>{formatYen(cost)}</Text>
    </View>
    <View style={[ui.card, styles.fields]}>
      {fields.map(({ label, value }) => (
        <View key={label} style={styles.field}>
          <Text style={ui.muted}>{label}</Text>
          <Text style={ui.label} selectable>{value}</Text>
        </View>
      ))}
    </View>
    <Button label="記録を編集" onPress={onEdit} />
    <Button label="記録を削除" variant="danger" onPress={() => {
      Alert.alert('記録を削除しますか？', '削除した記録は元に戻せません。', [
        { text: 'キャンセル', style: 'cancel' },
        {
          text: '削除',
          style: 'destructive',
          onPress: () => void onDelete().catch(() => Alert.alert('削除できませんでした', 'もう一度お試しください。')),
        },
      ]);
    }} />
  </Screen>
);

const styles = StyleSheet.create({
  summary: { gap: 12, backgroundColor: colors.soft, borderColor: colors.soft },
  fields: { gap: 13 },
  field: { gap: 3 },
});
