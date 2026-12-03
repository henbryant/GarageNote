import { useState } from 'react';
import { Alert } from 'react-native';
import { Field } from '../../../shared/components/Controls';
import { DateWheelField } from '../../../shared/components/DateWheelField';
import { RecordForm } from '../../../shared/components/RecordForm';
import { isDateOnly, localDateString } from '../../../shared/utils/date';
import { MaintenanceLog, MaintenanceLogInput } from '../domain/types';

export const MaintenanceLogForm = ({ item, save, onSaved }: {
  item?: MaintenanceLog;
  save: (input: MaintenanceLogInput) => Promise<void>;
  onSaved: () => void;
}) => {
  const [date, setDate] = useState<string | null>(() => item ? item.date : localDateString());
  const [maintenanceType, setMaintenanceType] = useState(item?.maintenanceType ?? '');
  const [mileage, setMileage] = useState(item?.mileage == null ? '' : String(item.mileage));
  const [cost, setCost] = useState(item ? String(item.cost) : '');
  const [memo, setMemo] = useState(item?.memo ?? '');
  const [photoUri, setPhotoUri] = useState(item?.photoUri ?? '');

  const onSave = async () => {
    const mileageValue = mileage.trim() ? Number(mileage) : null;
    const costValue = Number(cost);
    if (date && !isDateOnly(date)) {
      Alert.alert('日付を確認してください', '整備日を選び直してください。');
      return false;
    }
    if (!maintenanceType.trim() || !cost.trim() || !Number.isFinite(costValue) || costValue < 0 ||
        (mileageValue !== null && (!Number.isFinite(mileageValue) || mileageValue <= 0))) {
      Alert.alert('入力を確認してください', '整備内容と 0 円以上の金額を入力してください。走行距離は空欄でも保存できます。');
      return false;
    }
    await save({
      date,
      maintenanceType: maintenanceType.trim(),
      mileage: mileageValue,
      cost: costValue,
      memo: memo || null,
      photoUri: photoUri || null,
    });
    return true;
  };

  return (
    <RecordForm onSave={onSave} onSaved={onSaved}>
      <DateWheelField value={date} onChange={setDate} onClear={() => setDate(null)} />
      <Field label="整備内容" placeholder="例 オイル交換" value={maintenanceType} onChangeText={setMaintenanceType} />
      <Field label="走行距離 (km・任意)" placeholder="例 42500" value={mileage} onChangeText={setMileage} keyboardType="decimal-pad" />
      <Field label="金額 (円)" placeholder="例 8000" value={cost} onChangeText={setCost} keyboardType="decimal-pad" />
      <Field label="メモ（任意）" value={memo} onChangeText={setMemo} multiline />
      <Field label="写真 URI（任意）" value={photoUri} onChangeText={setPhotoUri} autoCapitalize="none" autoCorrect={false} />
    </RecordForm>
  );
};
