import { useEffect } from 'react';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { EmptyState } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { FuelLogForm } from './FuelLogForm';

export const FuelLogEditScreen = ({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'FuelLogEdit'>) => {
  const { id } = route.params;
  const { items, load, loading, update } = useFuelStore();
  const item = items.find((log) => log.id === id);

  useEffect(() => {
    if (!item) void load();
  }, [item, load]);

  if (!item) {
    return <Screen><EmptyState icon="logs" title={loading ? '読み込み中…' : '記録が見つかりません'} /></Screen>;
  }

  return <FuelLogForm key={id} item={item} save={(input) => update(id, input)} onSaved={() => { if (navigation.isFocused()) navigation.goBack(); }} />;
};
