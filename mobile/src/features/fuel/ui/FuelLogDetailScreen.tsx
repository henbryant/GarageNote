import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { RootStackParamList } from '../../../app/navigation/types';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { EmptyState } from '../../../shared/components/Controls';
import { RecordDetails } from '../../../shared/components/RecordDetails';
import { Screen } from '../../../shared/components/Screen';
import { formatNumber } from '../../../shared/utils/format';
import { fuelLabels } from './fuelLabels';

const efficiencyFormat = new Intl.NumberFormat('ja-JP', { maximumFractionDigits: 2 });

export const FuelLogDetailScreen = ({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'FuelLogDetail'>) => {
  const { id } = route.params;
  const { items, load, loading, remove } = useFuelStore();
  const fuelUnit = useSettingsStore((state) => state.fuelUnit);
  const item = items.find((log) => log.id === id);

  useEffect(() => {
    if (!item) void load();
  }, [item, load]);

  if (!item) {
    return <Screen><EmptyState icon="fuel" title={loading ? '読み込み中…' : '給油記録が見つかりません'} /></Screen>;
  }

  const formatEfficiency = (efficiency?: number | null) => {
    if (!efficiency || efficiency <= 0) return '未計測';
    return fuelUnit === 'kmPerL'
      ? `${efficiencyFormat.format(efficiency)} km/L`
      : `${efficiencyFormat.format(100 / efficiency)} L/100 km`;
  };
  const fields = [
    { label: '走行距離', value: item.mileage === null ? '未記録' : `${formatNumber(item.mileage)} km` },
    { label: '給油量', value: `${formatNumber(item.fuelAmount)} L` },
    { label: '燃費（満タン法）', value: formatEfficiency(item.fuelEfficiency) },
  ];
  if (item.meterEfficiency != null) fields.push({ label: 'メーター燃費', value: formatEfficiency(item.meterEfficiency) });
  if (item.unitPrice != null) fields.push({ label: '単価', value: `${formatNumber(item.unitPrice)} 円/L` });
  return (
    <RecordDetails
      kind="fuel"
      title={fuelLabels[item.fuelType]}
      date={item.date}
      cost={item.fuelCost}
      fields={fields}
      onEdit={() => navigation.navigate('FuelLogEdit', { id })}
      onDelete={async () => {
        await remove(id);
        navigation.goBack();
      }}
    />
  );
};
