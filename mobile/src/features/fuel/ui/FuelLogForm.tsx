import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { Field, Segments } from '../../../shared/components/Controls';
import { DateWheelField } from '../../../shared/components/DateWheelField';
import { RecordForm } from '../../../shared/components/RecordForm';
import { ui } from '../../../shared/theme';
import { isDateOnly, localDateString } from '../../../shared/utils/date';
import { FuelLog, FuelLogInput, FuelType } from '../domain/types';
import { fuelOptions } from './fuelLabels';

export const FuelLogForm = ({ item, save, onSaved }: {
  item?: FuelLog;
  save: (input: FuelLogInput) => Promise<void>;
  onSaved: () => void;
}) => {
  const [date, setDate] = useState(() => item?.date ?? localDateString());
  const [mileage, setMileage] = useState(item?.mileage == null ? '' : String(item.mileage));
  const [fuelAmount, setFuelAmount] = useState(item ? String(item.fuelAmount) : '');
  const [fuelCost, setFuelCost] = useState(item ? String(item.fuelCost) : '');
  const [fuelType, setFuelType] = useState<FuelType>(() => item?.fuelType ?? useSettingsStore.getState().defaultFuelType);

  const onSave = async () => {
    const mileageValue = mileage.trim() ? Number(mileage) : null;
    const fuelAmountValue = Number(fuelAmount);
    const fuelCostValue = Number(fuelCost);
    if (!isDateOnly(date)) {
      Alert.alert('日付を確認してください', '給油日を選び直してください。');
      return false;
    }
    if ((mileageValue !== null && (!Number.isFinite(mileageValue) || mileageValue <= 0)) ||
        ![fuelAmountValue, fuelCostValue].every((value) => Number.isFinite(value) && value > 0)) {
      Alert.alert('入力を確認してください', '給油量と金額には正の数を入力してください。走行距離は空欄でも保存できます。');
      return false;
    }
    await save({ date, mileage: mileageValue, fuelAmount: fuelAmountValue, fuelCost: fuelCostValue, fuelType });
    return true;
  };

  return (
    <RecordForm onSave={onSave} onSaved={onSaved}>
      <DateWheelField value={date} onChange={setDate} />
      <View style={{ gap: 7 }}>
        <Text style={ui.label}>燃料種別</Text>
        <Segments options={fuelOptions} selected={fuelType} onSelect={setFuelType} />
      </View>
      <Field label="走行距離 (km・任意)" placeholder="例 42500" value={mileage} onChangeText={setMileage} keyboardType="decimal-pad" />
      <Field label="給油量 (L)" placeholder="例 35.5" value={fuelAmount} onChangeText={setFuelAmount} keyboardType="decimal-pad" />
      <Field label="金額 (円)" placeholder="例 6000" value={fuelCost} onChangeText={setFuelCost} keyboardType="decimal-pad" />
    </RecordForm>
  );
};
