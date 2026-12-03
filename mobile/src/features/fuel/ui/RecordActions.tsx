import type { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Platform, StyleSheet, View } from 'react-native';
import type { RootStackParamList } from '../../../app/navigation/types';
import { Button } from '../../../shared/components/Controls';
import { colors, ui } from '../../../shared/theme';

const actions = [
  { kind: 'fuel', label: '給油＋', route: 'FuelLogCreate' },
  { kind: 'service', label: '整備＋', route: 'MaintenanceLogCreate' },
] as const;

export const RecordActions = ({ navigation }: {
  navigation: NativeStackNavigationProp<RootStackParamList>;
}) => (
  <View style={styles.bar}>
    <View style={[ui.page, ui.row, styles.actions]}>
      {actions.map(({ kind, label, route }) => (
        <View key={kind} style={ui.grow}>
          <Button icon={kind} label={label} variant={kind} labelStyle={styles.label} onPress={() => navigation.navigate(route)} />
        </View>
      ))}
    </View>
  </View>
);

const styles = StyleSheet.create({
  bar: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: '#D2DACB',
    boxShadow: '0 -4px 12px rgba(26, 33, 22, 0.1)',
    zIndex: 1,
  },
  label: Platform.OS === 'ios' ? { fontSize: 17 } : {},
  actions: { alignItems: 'stretch', paddingTop: 10, paddingBottom: 10 },
});
