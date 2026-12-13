import { launchImageLibraryAsync, UIImagePickerPreferredAssetRepresentationMode } from 'expo-image-picker';
import { useRef, useState } from 'react';
import { Alert, Keyboard, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { Button, Field } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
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
      <View style={[ui.row, styles.nameRow]}>
        <View style={ui.grow}>
          <Field
            label="愛車の表示名"
            accessibilityHint="空欄で保存するとGarageNoteに戻ります"
            placeholder="GarageNote"
            value={draftName}
            onChangeText={setDraftName}
            editable={!savingName}
          />
        </View>
        <Button
          label={savingName ? '保存中…' : '保存'}
          accessibilityLabel={savingName ? '表示名を保存中' : '表示名を保存'}
          variant="secondary"
          disabled={savingName || draftName.trim() === homeVehicleName}
          onPress={() => void saveName()}
        />
      </View>
      <View style={styles.photoSection}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={updatingPhoto ? 'ホーム画像を変更中' : 'ホーム画像を選ぶ'}
          accessibilityState={{ disabled: updatingPhoto, busy: updatingPhoto }}
          disabled={updatingPhoto}
          onPress={() => void changePhoto(choosePhoto)}
          style={({ pressed }) => [ui.row, styles.photoRow, pressed && ui.pressed]}
        >
          <HomePhoto style={styles.preview} />
          <View style={ui.grow}>
            <Text style={ui.label}>ホーム画像</Text>
            <Text style={ui.muted}>{updatingPhoto ? '変更中…' : '写真を選ぶ'}</Text>
          </View>
          <Icon name="right" size={16} color={colors.olive} />
        </Pressable>
        {!!homePhotoReference && (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: updatingPhoto }}
            disabled={updatingPhoto}
            onPress={() => void changePhoto(() => setHomePhoto(null))}
            style={({ pressed }) => [styles.resetPhoto, (pressed || updatingPhoto) && ui.pressed]}
          >
            <Text style={[ui.muted, styles.resetLabel]}>既定の画像に戻す</Text>
          </Pressable>
        )}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: { gap: 14 },
  nameRow: { alignItems: 'flex-end', gap: 8 },
  photoSection: { paddingTop: 12, borderTopWidth: 1, borderTopColor: colors.line },
  photoRow: { minHeight: 54 },
  preview: { width: 80, height: 54, borderRadius: 10, backgroundColor: colors.soft },
  resetPhoto: { alignSelf: 'flex-end', minHeight: 48, justifyContent: 'center', paddingHorizontal: 4, paddingVertical: 8 },
  resetLabel: { color: colors.olive, fontWeight: '700' },
});
