import { launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode } from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Alert, Keyboard, StyleSheet, Text, View } from 'react-native';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { Button, Field } from '../../../shared/components/Controls';
import { colors, ui } from '../../../shared/theme';
import { HomePhoto } from '../../dashboard/ui/HomePhoto';

export const HomeAppearanceSettings = () => {
  const { homeVehicleName, homePhotoReference, setHomeVehicleName, setHomePhoto } = useSettingsStore();
  const [draftName, setDraftName] = useState(homeVehicleName);
  const [savingName, setSavingName] = useState(false);
  const [updatingPhoto, setUpdatingPhoto] = useState(false);
  const photoOperationInProgress = useRef(false);

  const saveName = async () => {
    const name = draftName.trim();
    setSavingName(true);
    try {
      await setHomeVehicleName(name);
      setDraftName(name);
      Keyboard.dismiss();
    } catch {
      Alert.alert('表示名を保存できませんでした', 'もう一度お試しください。');
    } finally {
      setSavingName(false);
    }
  };

  const changePhoto = async (operation: () => Promise<void>) => {
    if (photoOperationInProgress.current) return;
    photoOperationInProgress.current = true;
    setUpdatingPhoto(true);
    try {
      await operation();
    } catch {
      Alert.alert('ホーム画像を変更できませんでした', '別の画像を選ぶか、もう一度お試しください。');
    } finally {
      photoOperationInProgress.current = false;
      setUpdatingPhoto(false);
    }
  };

  const choosePhoto = async () => {
    Keyboard.dismiss();
    const result = await launchImageLibraryAsync({
      mediaTypes: ['images'],
      quality: 0.8,
      preferredAssetRepresentationMode: UIImagePickerPreferredAssetRepresentationMode.Compatible,
    });
    if (!result.canceled && result.assets[0]) await setHomePhoto(result.assets[0].uri);
  };

  return (
    <View style={[ui.card, styles.card]}>
      <Text accessibilityRole="header" style={ui.section}>ホームの表示</Text>
      <Field
        label="愛車の表示名"
        placeholder="例 シビック Type R"
        value={draftName}
        onChangeText={setDraftName}
        editable={!savingName}
      />
      <Text style={ui.muted}>空欄で保存すると「GarageNote」に戻ります。</Text>
      <Button
        label={savingName ? '保存中…' : '表示名を保存'}
        variant="secondary"
        disabled={savingName || draftName.trim() === homeVehicleName}
        onPress={() => void saveName()}
      />
      <View style={styles.photoSection}>
        <HomePhoto style={styles.preview} accessibilityLabel="ホーム画像のプレビュー" />
        <Button
          label={updatingPhoto ? '画像を変更中…' : 'ホーム画像を選ぶ'}
          variant="secondary"
          disabled={updatingPhoto}
          onPress={() => void changePhoto(choosePhoto)}
        />
        {!!homePhotoReference && (
          <Button
            label="既定の画像に戻す"
            variant="secondary"
            disabled={updatingPhoto}
            onPress={() => void changePhoto(() => setHomePhoto(null))}
          />
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { gap: 10 },
  photoSection: { gap: 10, marginTop: 5, paddingTop: 15, borderTopWidth: 1, borderTopColor: colors.line },
  preview: { width: '100%', height: 152, borderRadius: 15, backgroundColor: colors.soft },
});
