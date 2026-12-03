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

export const LogRow = ({ item, navigation }: {
  item: RecordItem;
  navigation: NativeStackNavigationProp<RootStackParamList>;
}) => {
  const isFuel = 'fuelAmount' in item;
  const name = isFuel ? fuelLabels[item.fuelType] : item.maintenanceType;
  const mileage = item.mileage === null ? null : `${formatNumber(item.mileage)} km`;
  const metrics = [isFuel ? `${formatNumber(item.fuelAmount)} L` : null, mileage].filter(Boolean).join(' · ');
  const amount = formatYen(isFuel ? item.fuelCost : item.cost);

  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => isFuel
        ? navigation.navigate('FuelLogDetail', { id: item.id })
        : navigation.navigate('MaintenanceLogDetail', { id: item.id })}
      style={({ pressed }) => [ui.card, styles.row, pressed && ui.pressed]}
    >
      <IconTile icon={isFuel ? 'fuel' : 'service'} tone={isFuel ? 'fuel' : 'service'} />
      <View style={ui.grow}>
        <Text style={ui.label}>{name}</Text>
        <Text style={ui.muted}>{formatDate(item.date)}</Text>
        {metrics ? <Text style={ui.muted}>{metrics}</Text> : null}
      </View>
      <Text style={[ui.label, styles.amount]}>{amount}</Text>
      <Icon name="right" color={colors.muted} size={15} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingVertical: 12, paddingHorizontal: 13 },
  amount: { flexShrink: 1, textAlign: 'right', fontVariant: ['tabular-nums'] },
});
