import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { FlatList, StyleSheet, View } from 'react-native';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { useMaintenanceStore } from '../../../app/store/useMaintenanceStore';
import { RootStackParamList } from '../../../app/navigation/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { EmptyState, PageTitle, Segments } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { ui } from '../../../shared/theme';
import { compareLogs, LogRow, recordKey } from './LogRow';
import { RecordActions } from './RecordActions';

const filters = [
  { value: 'all', label: 'すべて' },
  { value: 'fuel', label: '給油', icon: 'fuel', tone: 'fuel' },
  { value: 'service', label: '整備', icon: 'service', tone: 'service' },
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
    <Screen edges="tab" scroll={false} footer={<RecordActions navigation={navigation} />}>
      <FlatList
        style={styles.scroll}
        contentContainerStyle={[ui.page, styles.list]}
        data={logs}
        keyExtractor={recordKey}
        renderItem={({ item }) => <LogRow item={item} navigation={navigation} compact />}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListHeaderComponent={
          <View style={styles.header}>
            <PageTitle title="記録" />
            <Segments options={filters} selected={filter} onSelect={setFilter} />
          </View>
        }
        ListEmptyComponent={<EmptyState icon="logs" title="該当する記録がありません" />}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  list: { gap: 0 },
  header: { gap: 13, marginBottom: 12 },
  separator: { height: 4 },
});
