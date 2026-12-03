import { useEffect } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { useMaintenanceStore } from '../../../app/store/useMaintenanceStore';
import { EmptyState } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { MaintenanceLogForm } from './MaintenanceLogForm';

export const MaintenanceLogEditScreen = ({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'MaintenanceLogEdit'>) => {
  const { id } = route.params;
  const { items, load, loading, update } = useMaintenanceStore();
  const item = items.find((log) => log.id === id);

  useEffect(() => {
    if (!item) void load();
  }, [item, load]);

  if (!item) {
    return <Screen><EmptyState icon="logs" title={loading ? '読み込み中…' : '記録が見つかりません'} /></Screen>;
  }

  return <MaintenanceLogForm key={id} item={item} save={(input) => update(id, input)} onSaved={() => { if (navigation.isFocused()) navigation.goBack(); }} />;
};
