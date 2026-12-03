import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { RootStackParamList } from '../../../app/navigation/types';
import { useExpirationStore } from '../../../app/store/useExpirationStore';
import { Field, Segments } from '../../../shared/components/Controls';
import { RecordForm } from '../../../shared/components/RecordForm';
import { ui } from '../../../shared/theme';
import { isDateOnly } from '../../../shared/utils/date';
import { ExpirationType } from '../domain/types';
import { expirationTypes } from './expirationPresentation';

export const ExpirationEditScreen = ({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'ExpirationEdit'>) => {
  const { items, load, upsert } = useExpirationStore();
  const [type, setType] = useState<ExpirationType>(route.params?.type ?? 'vehicleInspection');
  const [drafts, setDrafts] = useState<Partial<Record<ExpirationType, string>>>({});
  const date = drafts[type] ?? items.find((item) => item.type === type)?.expirationDate ?? '';

  useEffect(() => { void load(); }, [load]);

  const onSave = async () => {
    if (!isDateOnly(date.trim())) {
      Alert.alert('期限日を確認してください', 'YYYY-MM-DD 形式で入力してください。');
      return false;
    }
    await upsert(type, date.trim());
    return true;
  };

  return (
    <RecordForm onSave={onSave} onSaved={() => { if (navigation.isFocused()) navigation.goBack(); }}>
      <View style={{ gap: 7 }}>
        <Text style={ui.label}>期限の種類</Text>
        <Segments options={expirationTypes} selected={type} onSelect={setType} />
      </View>
      <Field
        label="期限日"
        placeholder="YYYY-MM-DD"
        value={date}
        onChangeText={(value) => setDrafts((current) => ({ ...current, [type]: value }))}
      />
    </RecordForm>
  );
};
