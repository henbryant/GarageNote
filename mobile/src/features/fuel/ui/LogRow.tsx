import { Pressable, StyleSheet, Text, View } from 'react-native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { IconTile } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
import { colors, ui } from '../../../shared/theme';
import { formatDate, formatNumber, formatYen } from '../../../shared/utils/format';
import { FuelLog } from '../domain/types';
import { MaintenanceLog } from '../../maintenance/domain/types';
import { fuelLabels } from './fuelLabels';

export type RecordItem = FuelLog | MaintenanceLog;

export const compareLogs = (a: RecordItem, b: RecordItem) =>
  (b.date ?? '').localeCompare(a.date ?? '') || b.createdAt.localeCompare(a.createdAt);

export const LogRow = ({ item, navigation, compact = false }: {
  item: RecordItem;
  navigation: NativeStackNavigationProp<RootStackParamList>;
  compact?: boolean;
}) => {
  const isFuel = 'fuelAmount' in item;
  const name = isFuel ? fuelLabels[item.fuelType] : item.maintenanceType;
  const mileage = item.mileage === null ? null : `${formatNumber(item.mileage)} km`;
  const metrics = [isFuel ? `${formatNumber(item.fuelAmount)} L` : null, mileage].filter(Boolean).join(' · ');
  const amount = formatYen(isFuel ? item.fuelCost : item.cost);
  const tone = isFuel ? 'fuel' : 'service';
  const category = isFuel ? '給油' : '整備';
  const date = formatDate(item.date);
  const categoryColor = isFuel ? colors.fuelSoft : colors.serviceSoft;

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => isFuel
        ? navigation.navigate('FuelLogDetail', { id: item.id })
        : navigation.navigate('MaintenanceLogDetail', { id: item.id })}
      style={({ pressed }) => [ui.card, styles.row, compact && styles.compact, pressed && ui.pressed]}
    >
      <IconTile icon={tone} tone={tone} />
      <View style={ui.grow}>
        {compact ? (
          <>
            <View style={styles.heading}>
              <Text style={[styles.category, { color: colors[tone], backgroundColor: categoryColor }]}>{category}</Text>
              <Text style={[ui.label, styles.name]}>{name}</Text>
            </View>
            <Text style={ui.muted}>{metrics ? `${date} · ${metrics}` : date}</Text>
          </>
        ) : (
          <>
            <Text style={ui.label}>{name}</Text>
            <Text style={ui.muted}>{date}</Text>
            {metrics ? <Text style={ui.muted}>{metrics}</Text> : null}
          </>
        )}
      </View>
      <Text style={[ui.label, styles.amount]}>{amount}</Text>
      <Icon name="right" color={colors.muted} size={15} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 13 },
  compact: { paddingVertical: 6, paddingHorizontal: 10, borderRadius: 14, gap: 8 },
  heading: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  name: { flexShrink: 1 },
  category: { fontSize: 11, fontWeight: '800', borderRadius: 5, overflow: 'hidden', paddingHorizontal: 4, paddingVertical: 2 },
  amount: { flexShrink: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
