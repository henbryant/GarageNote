import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { RootStackParamList } from '../../../app/navigation/types';
import { useExpirationStore } from '../../../app/store/useExpirationStore';
import { Segments } from '../../../shared/components/Controls';
import { DateWheelField } from '../../../shared/components/DateWheelField';
import { RecordForm } from '../../../shared/components/RecordForm';
import { ui } from '../../../shared/theme';
import { isDateOnly } from '../../../shared/utils/date';
import { ExpirationType } from '../domain/types';
import { expirationTypes } from './expirationPresentation';

export const ExpirationEditScreen = ({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'ExpirationEdit'>) => {
  const { items, load, upsert } = useExpirationStore();
  const [type, setType] = useState<ExpirationType>(route.params?.type ?? 'vehicleInspection');
  const [drafts, setDrafts] = useState<Partial<Record<ExpirationType, string>>>({});
  const date = drafts[type] ?? items.find((item) => item.type === type)?.expirationDate ?? null;

  useEffect(() => { void load(); }, [load]);

  const onSave = async () => {
    if (!date || !isDateOnly(date)) {
      Alert.alert('期限日を確認してください', 'ホイールから期限日を選択してください。');
      return false;
    }
    if (!await upsert(type, date)) {
      Alert.alert('期限は保存しました', '通知の予約を更新できませんでした。もう一度「保存する」を押すと再試行できます。');
      return false;
    }
    return true;
  };

  return (
    <RecordForm onSave={onSave} onSaved={() => { if (navigation.isFocused()) navigation.goBack(); }}>
      <View style={{ gap: 7 }}>
        <Text style={ui.label}>期限の種類</Text>
        <Segments options={expirationTypes} selected={type} onSelect={setType} />
      </View>
      <DateWheelField
        fieldLabel="期限日"
        value={date}
        onChange={(value) => setDrafts((current) => ({ ...current, [type]: value }))}
      />
    </RecordForm>
  );
};
