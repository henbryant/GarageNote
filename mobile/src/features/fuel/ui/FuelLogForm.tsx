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
  const [tripDistance, setTripDistance] = useState(item?.tripDistance == null ? '' : String(item.tripDistance));
  const [fuelCost, setFuelCost] = useState(item ? String(item.fuelCost) : '');
  const initialUnitPrice = item?.unitPrice ?? (item && item.fuelAmount > 0
    ? Number((item.fuelCost / item.fuelAmount).toFixed(2))
    : null);
  const [unitPrice, setUnitPrice] = useState(initialUnitPrice === null ? '' : String(initialUnitPrice));
  const [fuelType, setFuelType] = useState<FuelType>(() => item?.fuelType ?? useSettingsStore.getState().defaultFuelType);

  const onSave = async () => {
    const tripDistanceValue = tripDistance.trim() ? Number(tripDistance) : null;
    const fuelCostValue = Number(fuelCost);
    const unitPriceValue = Number(unitPrice);
    if (!isDateOnly(date)) {
      Alert.alert('日付を確認してください', '給油日を選び直してください。');
      return false;
    }
    const pricesUnchanged = item && fuelCostValue === item.fuelCost && unitPriceValue === initialUnitPrice;
    // 過去に記録した給油量を保つため、金額か単価が変わった場合だけ再計算する。
    const fuelAmount = pricesUnchanged ? item.fuelAmount : fuelCostValue / unitPriceValue;
    if (tripDistanceValue !== null && (!Number.isFinite(tripDistanceValue) || tripDistanceValue <= 0)) {
      Alert.alert('走行距離を確認してください', '前回の満タン給油からの距離を入力してください。分からない場合は空欄で保存できます。');
      return false;
    }
    if (![fuelAmount, fuelCostValue, unitPriceValue].every((value) => Number.isFinite(value) && value > 0)) {
      Alert.alert('入力を確認してください', '単価と金額には正の数を入力してください。');
      return false;
    }
    await save({
      date,
      tripDistance: tripDistanceValue,
      fuelAmount,
      fuelCost: fuelCostValue,
      unitPrice: pricesUnchanged ? item.unitPrice ?? null : unitPriceValue,
      fuelType,
    });
    return true;
  };

  return (
    <RecordForm onSave={onSave} onSaved={onSaved}>
      <DateWheelField value={date} onChange={setDate} showToday={false} />
      <View style={{ gap: 7 }}>
        <Text style={ui.label}>燃料種別</Text>
        <Segments options={fuelOptions} selected={fuelType} onSelect={setFuelType} />
      </View>
      <View style={{ gap: 7 }}>
        <Field
          label="走行距離(km)"
          placeholder="例 420"
          value={tripDistance}
          onChangeText={setTripDistance}
          keyboardType="decimal-pad"
        />
        <Text style={ui.muted}>燃費を計算するため、前回の満タン給油からの走行距離を入力してください。</Text>
      </View>
      <Field label="単価 (円/L)" placeholder="例 165" value={unitPrice} onChangeText={setUnitPrice} keyboardType="decimal-pad" />
      <Field label="金額 (円)" placeholder="例 6000" value={fuelCost} onChangeText={setFuelCost} keyboardType="decimal-pad" />
      <Text style={ui.muted}>※ 給油量は金額と単価から、燃費は走行距離と給油量から満タン法で自動計算します。</Text>
    </RecordForm>
  );
};
