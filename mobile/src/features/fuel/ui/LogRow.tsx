import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { IconTile } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
import { colors, ui } from '../../../shared/theme';
import { formatDate, formatMileage, formatNumber, formatYen } from '../../../shared/utils/format';
import { FuelLog } from '../domain/types';
import { MaintenanceLog } from '../../maintenance/domain/types';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { describeFuelEfficiency } from './fuelEfficiency';

export type RecordItem = FuelLog | MaintenanceLog;

export const recordKey = (item: RecordItem) => `${'fuelAmount' in item ? 'fuel' : 'service'}-${item.id}`;

export const compareLogs = (a: RecordItem, b: RecordItem) =>
  (b.date ?? '').localeCompare(a.date ?? '') || b.createdAt.localeCompare(a.createdAt);

export const LogRow = ({ item, navigation, compact = false }: {
  item: RecordItem;
  navigation: NativeStackNavigationProp<RootStackParamList>;
  compact?: boolean;
}) => {
  const isFuel = 'fuelAmount' in item;
  const fuelUnit = useSettingsStore((state) => state.fuelUnit);
  const name = isFuel ? describeFuelEfficiency(item, fuelUnit).title : item.maintenanceType;
  const mileage = formatMileage(isFuel ? item.tripDistance ?? item.mileage : item.mileage);
  const metrics = [isFuel ? `${formatNumber(item.fuelAmount)} L` : null, mileage].filter(Boolean).join(' · ');
  const amount = formatYen(isFuel ? item.fuelCost : item.cost);
  const tone = isFuel ? 'fuel' : 'service';
  const date = formatDate(item.date);
  const metadata = metrics && compact ? `${date} · ${metrics}` : date;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={[isFuel ? '給油' : '整備', name, date, metrics, amount].filter(Boolean).join('、')}
      onPress={() => isFuel
        ? navigation.navigate('FuelLogDetail', { id: item.id })
        : navigation.navigate('MaintenanceLogDetail', { id: item.id })}
      style={({ pressed }) => [ui.card, styles.row, compact && styles.compact, pressed && ui.pressed]}
    >
      <IconTile icon={tone} tone={tone} />
      <View style={ui.grow}>
        <Text style={ui.label}>{name}</Text>
        <Text style={ui.muted}>{metadata}</Text>
        {!compact && metrics ? <Text style={ui.muted}>{metrics}</Text> : null}
      </View>
      <Text style={[ui.label, styles.amount]}>{amount}</Text>
      <Icon name="right" color={colors.muted} size={15} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 13 },
  compact: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14, gap: 8 },
  amount: { flexShrink: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
