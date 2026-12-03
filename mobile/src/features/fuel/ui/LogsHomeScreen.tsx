import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { useMaintenanceStore } from '../../../app/store/useMaintenanceStore';
import { RootStackParamList } from '../../../app/navigation/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Button, EmptyState, PageTitle, Segments } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { ui } from '../../../shared/theme';
import { compareLogs, LogRow } from './LogRow';

const filters = [
  { value: 'all', label: 'すべて' },
  { value: 'fuel', label: '給油' },
  { value: 'service', label: '整備' },
] as const;

export const LogsHomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { items: fuel, load: loadFuel } = useFuelStore();
  const { items: maintenance, load: loadMaintenance } = useMaintenanceStore();
  const [filter, setFilter] = useState<(typeof filters)[number]['value']>('all');

  useFocusEffect(
    useCallback(() => {
      void loadFuel();
      void loadMaintenance();
    }, [loadFuel, loadMaintenance]),
  );

  const logs = useMemo(
    () => [...(filter === 'service' ? [] : fuel), ...(filter === 'fuel' ? [] : maintenance)].sort(compareLogs),
    [filter, fuel, maintenance],
  );

  return (
    <Screen edges="tab" scroll={false}>
      <FlatList
        contentContainerStyle={[ui.page, styles.list]}
        data={logs}
        keyExtractor={(item) => `${'fuelAmount' in item ? 'fuel' : 'service'}-${item.id}`}
        renderItem={({ item }) => <LogRow item={item} navigation={navigation} compact />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <PageTitle title="記録" />
            <View style={ui.row}>
              <View style={ui.grow}><Button icon="plus" label="給油を追加" onPress={() => navigation.navigate('FuelLogCreate')} /></View>
              <View style={ui.grow}><Button icon="plus" label="整備を追加" variant="secondary" onPress={() => navigation.navigate('MaintenanceLogCreate')} /></View>
            </View>
            <Segments options={filters} selected={filter} onSelect={setFilter} />
          </View>
        }
        ListEmptyComponent={<EmptyState icon="logs" title="該当する記録がありません" />}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  list: { gap: 0 },
  header: { gap: 13, marginBottom: 12 },
  separator: { height: 4 },
});
