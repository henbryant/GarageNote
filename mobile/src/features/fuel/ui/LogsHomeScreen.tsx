import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { useCallback, useEffect, useMemo, useRef, useState, type ComponentRef } from 'react';
import { Alert, BackHandler, FlatList, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { useMaintenanceStore } from '../../../app/store/useMaintenanceStore';
import { RootStackParamList } from '../../../app/navigation/types';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { exportBackup } from '../../recordImport/usecases/transferBackup';
import { EmptyState, PageTitle, Segments } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { compareLogs, LogRow, recordKey } from './LogRow';
import { RecordActions } from './RecordActions';

const filters = [
  { value: 'all', label: 'すべて' },
  { value: 'fuel', label: '給油', icon: 'fuel', tone: 'fuel' },
  { value: 'service', label: '整備', icon: 'service', tone: 'service' },
] as const;

const menuWidth = 158;

export const LogsHomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { items: fuel, load: loadFuel } = useFuelStore();
  const { items: maintenance, load: loadMaintenance } = useMaintenanceStore();
  const [filter, setFilter] = useState<(typeof filters)[number]['value']>('all');
  const [menu, setMenu] = useState<{ left: number; top: number }>();
  const [exporting, setExporting] = useState(false);
  const frame = useRef<ComponentRef<typeof View>>(null);
  const menuButton = useRef<ComponentRef<typeof View>>(null);
  const closeMenu = useCallback(() => setMenu(undefined), []);

  useFocusEffect(
    useCallback(() => {
      void loadFuel();
      void loadMaintenance();
      return closeMenu;
    }, [closeMenu, loadFuel, loadMaintenance]),
  );

  useEffect(() => {
    if (!menu) return;
    const subscription = BackHandler.addEventListener('hardwareBackPress', () => {
      closeMenu();
      return true;
    });
    return () => subscription.remove();
  }, [closeMenu, menu]);

  const openMenu = () => {
    if (!frame.current) return;
    menuButton.current?.measureLayout(frame.current, (x, y, width, height) => {
      setMenu({ left: Math.max(0, x + width - menuWidth), top: y + height + 6 });
    });
  };

  const shareBackup = async () => {
    closeMenu();
    setExporting(true);
    try {
      await exportBackup();
    } catch {
      Alert.alert('出力できませんでした', '端末の空き容量を確認して、もう一度お試しください。');
    } finally {
      setExporting(false);
    }
  };

  const logs = useMemo(
    () => [...(filter === 'service' ? [] : fuel), ...(filter === 'fuel' ? [] : maintenance)].sort(compareLogs),
    [filter, fuel, maintenance],
  );

  return (
    <Screen edges="tab" scroll={false}>
      <View ref={frame} collapsable={false} onLayout={closeMenu} style={ui.grow}>
        <View style={ui.grow} accessibilityElementsHidden={!!menu} importantForAccessibility={menu ? 'no-hide-descendants' : 'auto'}>
          <FlatList
            style={ui.grow}
            contentContainerStyle={[ui.page, styles.list]}
            data={logs}
            keyExtractor={recordKey}
            renderItem={({ item }) => <LogRow item={item} navigation={navigation} compact />}
            ItemSeparatorComponent={() => <View style={styles.separator} />}
            ListHeaderComponent={
              <View style={styles.header}>
                <PageTitle title="記録">
                  {Platform.OS !== 'web' && (
                    <Pressable
                      ref={menuButton}
                      accessibilityRole="button"
                      accessibilityLabel="記録の取り込みと出力"
                      accessibilityState={{ expanded: !!menu, busy: exporting, disabled: exporting }}
                      disabled={exporting}
                      onPress={openMenu}
                      style={({ pressed }) => [styles.menuButton, (pressed || exporting) && ui.pressed]}
                    >
                      <Icon name="notebook" color={colors.olive} />
                    </Pressable>
                  )}
                </PageTitle>
                <Segments options={filters} selected={filter} onSelect={setFilter} />
              </View>
            }
            ListEmptyComponent={<EmptyState icon="logs" title="該当する記録がありません" />}
          />
          <RecordActions navigation={navigation} />
        </View>
        {menu && (
          <View style={StyleSheet.absoluteFill} accessibilityViewIsModal onAccessibilityEscape={closeMenu}>
            <Pressable
              style={StyleSheet.absoluteFill}
              accessibilityRole="button"
              accessibilityLabel="メニューを閉じる"
              onPress={closeMenu}
            />
            <View accessibilityRole="menu" style={[styles.menu, menu]}>
              <Pressable
                accessibilityRole="menuitem"
                onPress={() => {
                  closeMenu();
                  navigation.navigate('RecordImport');
                }}
                style={({ pressed }) => [styles.menuItem, pressed && ui.pressed]}
              >
                <Text style={ui.label}>記録の取り込み</Text>
              </Pressable>
              <Pressable
                accessibilityRole="menuitem"
                onPress={shareBackup}
                style={({ pressed }) => [styles.menuItem, styles.menuDivider, pressed && ui.pressed]}
              >
                <Text style={ui.label}>記録の出力</Text>
              </Pressable>
            </View>
          </View>
        )}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  list: { gap: 0 },
  header: { gap: 13, marginBottom: 12 },
  separator: { height: 4 },
  menuButton: { width: 48, height: 48, borderRadius: 14, backgroundColor: colors.soft, alignItems: 'center', justifyContent: 'center' },
  menu: {
    position: 'absolute', width: menuWidth, borderRadius: 15, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface,
    elevation: 6, shadowColor: colors.ink, shadowOffset: { width: 0, height: 4 }, shadowOpacity: 0.15, shadowRadius: 9,
  },
  menuItem: { minHeight: 48, justifyContent: 'center', paddingHorizontal: 16, paddingVertical: 10 },
  menuDivider: { borderTopWidth: 1, borderTopColor: colors.line },
});
