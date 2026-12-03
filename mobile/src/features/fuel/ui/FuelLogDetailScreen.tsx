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

  const efficiency = item.fuelEfficiency;
  const efficiencyText = efficiency && efficiency > 0
    ? fuelUnit === 'kmPerL'
      ? `${efficiencyFormat.format(efficiency)} km/L`
      : `${efficiencyFormat.format(100 / efficiency)} L/100 km`
    : '未計測';

  return (
    <RecordDetails
      kind="fuel"
      title={fuelLabels[item.fuelType]}
      date={item.date}
      cost={item.fuelCost}
      fields={[
        { label: '走行距離', value: `${formatNumber(item.mileage)} km` },
        { label: '給油量', value: `${formatNumber(item.fuelAmount)} L` },
        { label: '燃費', value: efficiencyText },
      ]}
      onEdit={() => navigation.navigate('FuelLogEdit', { id })}
      onDelete={async () => {
        await remove(id);
        navigation.goBack();
      }}
    />
  );
};
