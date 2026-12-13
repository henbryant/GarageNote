import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useEffect, useState } from 'react';
import { Alert, Keyboard, Text } from 'react-native';
import type { RootStackParamList } from '../../../app/navigation/types';
import { Button, EmptyState, Field } from '../../../shared/components/Controls';
import { RecordForm } from '../../../shared/components/RecordForm';
import { Screen } from '../../../shared/components/Screen';
import { ui } from '../../../shared/theme';
import { catalogForVehicle, findCatalogVehicleForProfile, type CatalogVehicle } from '../data/vehicleCatalog';
import { VehicleRepository } from '../data/VehicleRepository';
import type { VehicleProfile } from '../domain/vehicleProfile';
import { cleanSpecifications, specificationFields, specificationsForProfile, withoutCatalogDefaults, type VehicleSpecifications } from '../domain/vehicleSpecifications';
import { VehicleCatalogPicker } from './VehicleCatalogPicker';

const textOrNull = (value: string) => value.trim() || null;

const emptySpecificationDraft = { stored: null, edits: {} };

const vehicleFields = (profile?: VehicleProfile) => ({
  name: profile?.name ?? '',
  manufacturer: profile?.manufacturer ?? '',
  model: profile?.model ?? '',
  year: profile?.year?.toString() ?? '',
  grade: profile?.grade ?? '',
  powertrain: profile?.powertrain ?? '',
  displacementLiters: profile?.displacementLiters?.toString() ?? '',
  notes: profile?.notes ?? '',
});

const VehicleForm = ({ profile, onSaved }: { profile?: VehicleProfile; onSaved: () => void }) => {
  const [catalog, setCatalog] = useState(() => profile && findCatalogVehicleForProfile(profile));
  const [draft, setDraft] = useState(() => ({
    ...vehicleFields(profile),
    displacementLiters: (profile?.displacementLiters ?? catalog?.displacementLiters)?.toString() ?? '',
  }));
  const [specificationDraft, setSpecificationDraft] = useState<{
    stored: VehicleSpecifications | null;
    edits: VehicleSpecifications;
  }>(() => ({ ...emptySpecificationDraft, stored: profile?.specifications ?? null }));
  const [showSpecifications, setShowSpecifications] = useState(false);
  const [pickerOpen, setPickerOpen] = useState(false);
  const edit = (field: keyof typeof draft) => (value: string) => setDraft((current) => ({ ...current, [field]: value }));

  const selectVehicle = (vehicle: CatalogVehicle) => {
    setDraft((current) => ({
      ...current,
      manufacturer: vehicle.manufacturer,
      model: vehicle.model,
      year: vehicle.year?.toString() ?? '',
      grade: vehicle.grade ?? '',
      powertrain: vehicle.powertrain ?? '',
      displacementLiters: vehicle.displacementLiters?.toString() ?? '',
    }));
    setCatalog(vehicle);
    setSpecificationDraft(emptySpecificationDraft);
    setShowSpecifications(!!vehicle.specifications && Object.keys(vehicle.specifications).length > 0);
    setPickerOpen(false);
  };

  const enterManually = (manufacturer: string, model?: string) => {
    if (manufacturer !== draft.manufacturer.trim() || (model !== undefined && model !== draft.model.trim())) {
      setDraft((current) => ({ ...vehicleFields(), manufacturer, model: model ?? '', name: current.name, notes: current.notes }));
      setCatalog(undefined);
      setSpecificationDraft(emptySpecificationDraft);
    }
    setPickerOpen(false);
  };

  const year = textOrNull(draft.year.normalize('NFKC'));
  const displacement = draft.displacementLiters.normalize('NFKC').trim();
  const liters = displacement ? Number(displacement) : null;

  // 資料の出典は、保存する仕様がカタログと一致するときだけ紐づける。
  const identity = {
    manufacturer: textOrNull(draft.manufacturer),
    model: textOrNull(draft.model),
    year: year === null ? null : Number(year),
    grade: textOrNull(draft.grade),
    powertrain: textOrNull(draft.powertrain),
    displacementLiters: liters,
  };
  const source = catalogForVehicle(identity, catalog);
  const sameVariant = source === catalog || (source && catalog
    && source.manufacturer === catalog.manufacturer && source.model === catalog.model && source.grade === catalog.grade);
  // 別の車両に変更した場合も、ユーザーが入力した諸元は保持する。
  const stored = sameVariant ? specificationDraft.stored : withoutCatalogDefaults(specificationDraft.stored, catalog?.specifications);
  const specifications = {
    ...specificationsForProfile(stored, source?.specifications, source?.backfillFields),
    ...specificationDraft.edits,
  };

  const save = async () => {
    const name = textOrNull(draft.name);
    const notes = draft.notes.trim() ? draft.notes : null;
    if (!name && !identity.model && !(profile && (notes || profile.photoUri))) {
      Alert.alert('車両を確認してください', '車種か表示名を入力してください。');
      return false;
    }
    if (year && !/^[1-9]\d{3}$/.test(year)) {
      Alert.alert('年式を確認してください', '西暦4桁で入力してください。');
      return false;
    }
    if (liters !== null && (!/^(?:\d+(?:\.\d*)?|\.\d+)$/.test(displacement) || !Number.isFinite(liters) || liters <= 0)) {
      Alert.alert('排気量を確認してください', 'L単位の正の数を入力してください。分からない場合は空欄で保存できます。');
      return false;
    }

    const valuesToSave = source?.backfillFields ? { ...stored, ...specificationDraft.edits } : specifications;
    await VehicleRepository.save({
      ...identity, name, notes,
      catalogId: source?.id ?? null,
      specifications: cleanSpecifications(valuesToSave, source?.backfillFields ?? catalog?.backfillFields),
    }, profile?.id);
    return true;
  };

  return (
    <RecordForm onSave={save} onSaved={onSaved}>
      <Button
        label="車種一覧から選ぶ"
        variant="secondary"
        icon="car"
        onPress={() => {
          Keyboard.dismiss();
          setPickerOpen(true);
        }}
      />
      <Text style={ui.muted}>
        {source ? `参照資料：${source.source.label}。お車の仕様を確認して保存してください。` : '一覧にない車は、下の欄に直接入力できます。'}
      </Text>
      {source?.configuration && <Text style={ui.muted}>{source.configuration}</Text>}
      <Field label="メーカー" placeholder="例 Porsche" value={draft.manufacturer} onChangeText={edit('manufacturer')} />
      <Field label="車種" placeholder="例 Panamera" value={draft.model} onChangeText={edit('model')} />
      <Field label="年式（西暦）" placeholder="例 2018" value={draft.year} onChangeText={edit('year')} keyboardType="number-pad" />
      <Field label="グレード・型式" placeholder="例 4 Sport Turismo" value={draft.grade} onChangeText={edit('grade')} />
      <Field label="動力方式" placeholder="例 ガソリン" value={draft.powertrain} onChangeText={edit('powertrain')} />
      <Field
        label="排気量 (L)"
        placeholder={source?.displacementLiters?.toString() ?? '例 3.0'}
        value={draft.displacementLiters}
        onChangeText={edit('displacementLiters')}
        keyboardType="decimal-pad"
      />
      <Field label="表示名（任意）" placeholder="未入力の場合はメーカー・車種などを表示" value={draft.name} onChangeText={edit('name')} />
      <Field label="メモ（任意）" value={draft.notes} onChangeText={edit('notes')} multiline />
      <Button
        label={showSpecifications ? '詳細諸元を閉じる' : '詳細諸元を表示・編集'}
        variant="secondary"
        onPress={() => setShowSpecifications((shown) => !shown)}
      />
      {showSpecifications && specificationFields.map(({ key, label, placeholder }) => (
        <Field
          key={key}
          label={label}
          placeholder={placeholder}
          value={specifications[key] ?? ''}
          onChangeText={(value) => setSpecificationDraft((current) => ({ ...current, edits: { ...current.edits, [key]: value } }))}
        />
      ))}
      {pickerOpen && <VehicleCatalogPicker onSelect={selectVehicle} onManual={enterManually} onClose={() => setPickerOpen(false)} />}
    </RecordForm>
  );
};

export const VehicleFormScreen = ({ navigation, route }: NativeStackScreenProps<RootStackParamList, 'VehicleForm'>) => {
  const id = route.params?.id;
  const [profile, setProfile] = useState<VehicleProfile | null>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!id) return;
    let active = true;
    setProfile(undefined);
    setFailed(false);
    void VehicleRepository.get(id).then((result) => {
      if (active) setProfile(result);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [id, attempt]);

  if (id && profile?.id !== id) {
    return (
      <Screen>
        <EmptyState icon="car" title={failed ? '車両資料を読み込めませんでした' : profile === null ? '車両資料が見つかりません' : '読み込み中…'} />
        {failed && <Button label="再試行" variant="secondary" onPress={() => setAttempt(attempt + 1)} />}
      </Screen>
    );
  }

  return (
    <VehicleForm
      key={id ?? 'new'}
      profile={id ? profile ?? undefined : undefined}
      onSaved={() => { if (navigation.isFocused()) navigation.goBack(); }}
    />
  );
};
