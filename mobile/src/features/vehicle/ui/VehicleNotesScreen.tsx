import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useCallback, useRef, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { Alert, Image, Linking, StyleSheet, Text, View } from 'react-native';
import type { RootStackParamList } from '../../../app/navigation/types';
import { Button, EmptyState } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { formatNumber } from '../../../shared/utils/format';
import { findVehicleBrand } from '../data/vehicleBrands';
import { findCatalogVehicleForProfile } from '../data/vehicleCatalog';
import { VehicleRepository } from '../data/VehicleRepository';
import { type VehicleProfile, vehicleTitle } from '../domain/vehicleProfile';
import { specificationFields, specificationsForProfile } from '../domain/vehicleSpecifications';
import { VehicleBrandLogo } from './VehicleBrandLogo';

export const VehicleNotesScreen = ({ navigation }: NativeStackScreenProps<RootStackParamList, 'VehicleNotes'>) => {
  const [profiles, setProfiles] = useState<VehicleProfile[]>();
  const [failed, setFailed] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const [deleting, setDeleting] = useState<string>();
  const deletionInProgress = useRef(false);

  const remove = async (id: string) => {
    if (deletionInProgress.current) return;
    deletionInProgress.current = true;
    setDeleting(id);
    try {
      await VehicleRepository.remove(id);
      setProfiles((current) => current?.filter((profile) => profile.id !== id));
      setAttempt((current) => current + 1);
    } catch {
      Alert.alert('削除できませんでした', 'もう一度お試しください。');
    } finally {
      deletionInProgress.current = false;
      setDeleting(undefined);
    }
  };

  useFocusEffect(useCallback(() => {
    let active = true;
    setFailed(false);
    void VehicleRepository.list().then((rows) => {
      if (active) setProfiles(rows);
    }).catch(() => {
      if (active) setFailed(true);
    });
    return () => { active = false; };
  }, [attempt]));

  if (failed || !profiles) {
    return (
      <Screen>
        <EmptyState icon="car" title={failed ? '車両資料を読み込めませんでした' : '読み込み中…'} />
        {failed && <Button label="再試行" variant="secondary" onPress={() => setAttempt(attempt + 1)} />}
      </Screen>
    );
  }

  return (
    <Screen>
      <Button label="車両資料を追加" icon="plus" onPress={() => navigation.navigate('VehicleForm')} />
      {profiles.length === 0 && <EmptyState icon="car" title="車両資料はありません" />}
      {profiles.map((profile) => {
        const title = vehicleTitle(profile);
        const brand = findVehicleBrand(profile.manufacturer, title);
        const catalog = findCatalogVehicleForProfile(profile);
        const sources = catalog ? [catalog.source, ...(catalog.additionalSources ?? [])] : [];
        const specifications = specificationsForProfile(profile.specifications, catalog?.specifications, catalog?.backfillFields);
        const displacementLiters = profile.displacementLiters ?? catalog?.displacementLiters;
        const specs = [
          { label: 'メーカー', value: profile.manufacturer },
          { label: '車種', value: profile.model },
          { label: '年式', value: profile.year === null ? null : `${profile.year}年` },
          { label: 'グレード・型式', value: profile.grade },
          { label: 'エンジン・動力方式', value: profile.powertrain },
          {
            label: '排気量',
            value: displacementLiters == null ? null : `${formatNumber(displacementLiters)} L（${formatNumber(displacementLiters * 1000)} cc）`,
          },
          { label: '車両仕様', value: catalog?.specifications?.transmission ? undefined : catalog?.configuration },
          ...specificationFields.map(({ key, label }) => ({ label, value: specifications[key] })),
        ];
        const adjusted = specificationFields.some(({ key }) => (
          catalog?.specifications?.[key] !== undefined && catalog.specifications[key] !== specifications[key]
        ));

        return (
          <View key={profile.id} style={[ui.card, styles.profile]}>
            <View style={ui.row}>
              <VehicleBrandLogo source={brand?.logo} />
              <Text accessibilityRole="header" style={[ui.section, ui.grow]}>{title}</Text>
            </View>
            {profile.photoUri && (
              <Image
                source={{ uri: profile.photoUri }}
                resizeMode="contain"
                style={styles.photo}
                accessibilityLabel="車両資料の画像"
                accessible
              />
            )}
            {specs.some(({ value }) => value) && <View style={styles.specifications}>
              {specs.map(({ label, value }) => value ? (
                <View key={label} style={styles.specification}>
                  <Text style={[ui.muted, styles.specificationLabel]}>{label}</Text>
                  <Text style={[ui.label, ui.grow]} selectable>{value}</Text>
                </View>
              ) : null)}
            </View>}
            {profile.notes && <Text style={ui.muted} selectable>{profile.notes}</Text>}
            {adjusted && <Text style={ui.muted}>現在の参照資料と異なる諸元が保存されています。</Text>}
            {sources.map((source) => (
              <Button key={source.url} label={source.label} variant="secondary" onPress={() => {
                void Linking.openURL(source.url).catch(() => Alert.alert('資料を開けませんでした', '通信状況をご確認ください。'));
              }} />
            ))}
            <Button label="編集する" variant="secondary" disabled={deleting === profile.id} onPress={() => navigation.navigate('VehicleForm', { id: profile.id })} />
            <Button
              label={deleting === profile.id ? '削除中…' : '車両資料を削除'}
              variant="danger"
              disabled={deleting !== undefined}
              onPress={() => Alert.alert('車両資料を削除しますか？', `「${title}」を削除すると元に戻せません。`, [
                { text: 'キャンセル', style: 'cancel' },
                { text: '削除', style: 'destructive', onPress: () => void remove(profile.id) },
              ])}
            />
          </View>
        );
      })}
    </Screen>
  );
};

const styles = StyleSheet.create({
  profile: { gap: 12 },
  photo: { width: '100%', height: 145, borderRadius: 12 },
  specifications: { gap: 1 },
  specification: { flexDirection: 'row', alignItems: 'baseline', gap: 12, paddingVertical: 8, borderBottomWidth: StyleSheet.hairlineWidth, borderBottomColor: colors.line },
  specificationLabel: { flexBasis: '43%' },
});
