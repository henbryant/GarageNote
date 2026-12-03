import { useState } from 'react';
import { Alert, Text, View } from 'react-native';
import { Field, Segments } from '../../../shared/components/Controls';
import { RecordForm } from '../../../shared/components/RecordForm';
import { ui } from '../../../shared/theme';
import { isDateOnly, localDateString } from '../../../shared/utils/date';
import { FuelLog, FuelLogInput, FuelType } from '../domain/types';
import { fuelLabels } from './fuelLabels';

const fuelTypes = (Object.keys(fuelLabels) as FuelType[]).map((value) => ({ value, label: fuelLabels[value] }));

export const FuelLogForm = ({ item, save, onSaved }: {
  item?: FuelLog;
  save: (input: FuelLogInput) => Promise<void>;
  onSaved: () => void;
}) => {
  const [date, setDate] = useState(item?.date ?? localDateString());
  const [mileage, setMileage] = useState(item ? String(item.mileage) : '');
  const [fuelAmount, setFuelAmount] = useState(item ? String(item.fuelAmount) : '');
  const [fuelCost, setFuelCost] = useState(item ? String(item.fuelCost) : '');
  const [fuelType, setFuelType] = useState<FuelType>(item?.fuelType ?? 'regular');

  const onSave = async () => {
    const mileageValue = Number(mileage);
    const fuelAmountValue = Number(fuelAmount);
    const fuelCostValue = Number(fuelCost);
    if (!isDateOnly(date.trim())) {
      Alert.alert('日付を確認してください', 'YYYY-MM-DD 形式で入力してください。');
      return false;
    }
    if (![mileageValue, fuelAmountValue, fuelCostValue].every((value) => Number.isFinite(value) && value > 0)) {
      Alert.alert('入力を確認してください', '走行距離、給油量、金額に 0 より大きい数値を入力してください。');
      return false;
    }
    await save({ date: date.trim(), mileage: mileageValue, fuelAmount: fuelAmountValue, fuelCost: fuelCostValue, fuelType });
    return true;
  };

  return (
    <RecordForm onSave={onSave} onSaved={onSaved}>
      <Field label="日付" placeholder="YYYY-MM-DD" value={date} onChangeText={setDate} />
      <View style={{ gap: 7 }}>
        <Text style={ui.label}>燃料種別</Text>
        <Segments options={fuelTypes} selected={fuelType} onSelect={setFuelType} />
      </View>
      <Field label="走行距離 (km)" placeholder="例 42500" value={mileage} onChangeText={setMileage} keyboardType="decimal-pad" />
      <Field label="給油量 (L)" placeholder="例 35.5" value={fuelAmount} onChangeText={setFuelAmount} keyboardType="decimal-pad" />
      <Field label="金額 (円)" placeholder="例 6000" value={fuelCost} onChangeText={setFuelCost} keyboardType="decimal-pad" />
    </RecordForm>
  );
};
