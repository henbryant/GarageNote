import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../../app/navigation/types';
import { useFocusEffect } from '@react-navigation/native';
import { useCallback } from 'react';
import { Alert, AppState, Linking, StyleSheet, Switch, Text, View } from 'react-native';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { fuelOptions } from '../../fuel/ui/fuelLabels';
import { Button, IconTile, Segments } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';

const fuelUnits = [
  { value: 'kmPerL', label: 'km/L' },
  { value: 'lPer100km', label: 'L/100 km' },
] as const;

export const SettingsHomeScreen = ({ navigation }: NativeStackScreenProps<RootStackParamList, 'Settings'>) => {
  const {
    notificationsEnabled, fuelUnit, permissionStatus, setFuelUnit, setNotificationsEnabled,
    refreshPermissionStatus, defaultFuelType, setDefaultFuelType,
  } = useSettingsStore();

  useFocusEffect(useCallback(() => {
    void refreshPermissionStatus();
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') void refreshPermissionStatus();
    });
    return () => subscription.remove();
  }, [refreshPermissionStatus]));
  const permitted = permissionStatus === 'granted';

  return (
    <Screen>
      <View style={[ui.card, styles.card]}>
        <View style={ui.row}>
          <IconTile icon="bell" />
          <View style={ui.grow}>
            <Text style={ui.label}>期限リマインド</Text>
            <Text style={ui.muted}>期限の30日前に通知</Text>
          </View>
          <Switch
            accessibilityLabel="期限リマインド"
            disabled={!permitted}
            value={permitted && notificationsEnabled}
            onValueChange={(value) => void setNotificationsEnabled(value)}
            trackColor={{ false: colors.line, true: colors.olive }}
          />
        </View>
        {!permitted && (
          <View style={styles.permission}>
            <Text style={styles.warning}>通知を受け取るには、端末設定で通知を許可してください。</Text>
            <Button label="端末設定を開く" variant="secondary" onPress={() => void Linking.openSettings()} />
          </View>
        )}
      </View>

      <View style={[ui.card, styles.card]}>
        <Text accessibilityRole="header" style={ui.section}>既定の燃料種別</Text>
        <Segments
          options={fuelOptions}
          selected={defaultFuelType}
          onSelect={(type) => void setDefaultFuelType(type).catch(() => {
            Alert.alert('設定を保存できませんでした', 'もう一度お試しください。');
          })}
        />
        <Text style={ui.muted}>給油を新しく記録するときの初期値です。</Text>
      </View>

      <View style={[ui.card, styles.card]}>
        <Text accessibilityRole="header" style={ui.section}>燃費の表示単位</Text>
        <Segments options={fuelUnits} selected={fuelUnit} onSelect={setFuelUnit} />
      </View>
      <Button label="車両資料" icon="car" variant="secondary" onPress={() => navigation.navigate('VehicleNotes')} />
    </Screen>
  );
};

const styles = StyleSheet.create({
  card: { gap: 13 },
  permission: { gap: 9, borderTopWidth: 1, borderTopColor: colors.line, paddingTop: 12 },
  warning: { color: colors.warning, fontSize: 13 },
});
