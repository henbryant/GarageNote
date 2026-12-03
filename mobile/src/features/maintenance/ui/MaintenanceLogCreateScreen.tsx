import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { useMaintenanceStore } from '../../../app/store/useMaintenanceStore';
import { MaintenanceLogForm } from './MaintenanceLogForm';

export const MaintenanceLogCreateScreen = ({ navigation }: NativeStackScreenProps<RootStackParamList, 'MaintenanceLogCreate'>) => {
  const create = useMaintenanceStore((state) => state.create);
  return <MaintenanceLogForm save={create} onSaved={() => { if (navigation.isFocused()) navigation.goBack(); }} />;
};
