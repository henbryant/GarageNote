import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { FuelLogForm } from './FuelLogForm';

export const FuelLogCreateScreen = ({ navigation }: NativeStackScreenProps<RootStackParamList, 'FuelLogCreate'>) => {
  const create = useFuelStore((state) => state.create);
  return <FuelLogForm save={create} onSaved={() => { if (navigation.isFocused()) navigation.goBack(); }} />;
};
