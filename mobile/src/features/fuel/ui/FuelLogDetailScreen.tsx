import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { RootStackParamList } from '../../../app/navigation/types';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { EmptyState } from '../../../shared/components/Controls';
import { RecordDetails } from '../../../shared/components/RecordDetails';
import { Screen } from '../../../shared/components/Screen';
import { formatMileage, formatNumber } from '../../../shared/utils/format';
import { describeFuelEfficiency } from './fuelEfficiency';
import { fuelLabels } from './fuelLabels';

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

  const { title, secondaryReading } = describeFuelEfficiency(item, fuelUnit);
  const fields = [
    { label: '前回の満タン給油からの走行距離', value: formatMileage(item.tripDistance) ?? '未記録' },
    { label: '給油量', value: `${formatNumber(item.fuelAmount)} L` },
    { label: '燃料種別', value: fuelLabels[item.fuelType] },
  ];
  if (item.mileage !== null) fields.push({ label: '総走行距離', value: `${formatNumber(item.mileage)} km` });
  if (secondaryReading) fields.push({ label: 'メーター燃費', value: secondaryReading });
  if (item.unitPrice != null) fields.push({ label: '単価', value: `${formatNumber(item.unitPrice)} 円/L` });
  return (
    <RecordDetails
      kind="fuel"
      title={title}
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
