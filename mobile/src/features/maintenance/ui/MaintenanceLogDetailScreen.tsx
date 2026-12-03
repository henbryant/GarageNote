import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect } from 'react';
import { RootStackParamList } from '../../../app/navigation/types';
import { useMaintenanceStore } from '../../../app/store/useMaintenanceStore';
import { EmptyState } from '../../../shared/components/Controls';
import { RecordDetails } from '../../../shared/components/RecordDetails';
import { Screen } from '../../../shared/components/Screen';
import { formatMileage } from '../../../shared/utils/format';

export const MaintenanceLogDetailScreen = ({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'MaintenanceLogDetail'>) => {
  const { id } = route.params;
  const { items, load, loading, remove } = useMaintenanceStore();
  const item = items.find((log) => log.id === id);

  useEffect(() => {
    if (!item) void load();
  }, [item, load]);

  if (!item) {
    return <Screen><EmptyState icon="service" title={loading ? '読み込み中…' : '整備記録が見つかりません'} /></Screen>;
  }

  const fields = [{ label: '走行距離', value: formatMileage(item.mileage) ?? '未記録' }];
  if (item.memo) fields.push({ label: 'メモ', value: item.memo });
  if (item.photoUri) fields.push({ label: '写真 URI', value: item.photoUri });

  return (
    <RecordDetails
      kind="service"
      title={item.maintenanceType}
      date={item.date}
      cost={item.cost}
      fields={fields}
      onEdit={() => navigation.navigate('MaintenanceLogEdit', { id })}
      onDelete={async () => {
        await remove(id);
        navigation.goBack();
      }}
    />
  );
};
