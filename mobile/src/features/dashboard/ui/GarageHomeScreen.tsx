import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { MainTabParamList, RootStackParamList } from '../../../app/navigation/types';
import { useAnalyticsStore } from '../../../app/store/useAnalyticsStore';
import { useExpirationStore } from '../../../app/store/useExpirationStore';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { useMaintenanceStore } from '../../../app/store/useMaintenanceStore';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { EmptyState, IconTile } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { isDateOnly, localDateString } from '../../../shared/utils/date';
import { formatDate, formatYen } from '../../../shared/utils/format';
import { DeadlineBadge } from '../../expiration/ui/DeadlineBadge';
import { expirationTypes } from '../../expiration/ui/expirationPresentation';
import { compareLogs, LogRow, recordKey } from '../../fuel/ui/LogRow';
import { RecordActions } from '../../fuel/ui/RecordActions';
import { HomePhoto } from './HomePhoto';

export const GarageHomeScreen = ({ navigation }: BottomTabScreenProps<MainTabParamList, 'HomeTab'>) => {
  const stack = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const { summary, summaryStatus, loadSummary } = useAnalyticsStore();
  const { items: deadlines, load: loadDeadlines } = useExpirationStore();
  const { items: fuel, load: loadFuel } = useFuelStore();
  const { items: maintenance, load: loadMaintenance } = useMaintenanceStore();
  const vehicleName = useSettingsStore((state) => state.homeVehicleName);

  const today = localDateString();
  const month = today.slice(0, 7);

  useFocusEffect(
    useCallback(() => {
      void loadSummary(month);
      void loadDeadlines();
      void loadFuel();
      void loadMaintenance();
    }, [month, loadSummary, loadDeadlines, loadFuel, loadMaintenance]),
  );

  const monthSummary = summary?.month === month ? summary : null;
  const amountText = monthSummary ? formatYen(monthSummary.totalCost) : '—';
  const amountDescription = monthSummary
    ? amountText
    : summaryStatus === 'error' ? '集計できませんでした' : '集計中';
  const ordered = deadlines.filter(({ expirationDate }) => isDateOnly(expirationDate))
    .sort((a, b) => a.expirationDate.localeCompare(b.expirationDate));
  const priorityDeadline = ordered[0] ?? deadlines[0];
  const overdue = priorityDeadline && isDateOnly(priorityDeadline.expirationDate) && priorityDeadline.expirationDate < today;
  const deadlineType = expirationTypes.find(({ value }) => value === priorityDeadline?.type);
  const recent = [...fuel, ...maintenance].sort(compareLogs).slice(0, 3);

  return (
    <Screen edges="tab" footer={<RecordActions navigation={stack} />}>
      <View style={ui.row}>
        <View style={styles.brandIcon}><Icon name="car" color={colors.lime} /></View>
        <Text accessibilityRole="header" style={[ui.title, ui.grow]}>{vehicleName || 'GarageNote'}</Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="設定"
          onPress={() => stack.navigate('Settings')}
          style={({ pressed }) => [styles.settings, pressed && ui.pressed]}
        >
          <Icon name="settings" />
        </Pressable>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`今月の支出 ${amountDescription}。分析を開く`}
        onPress={() => navigation.navigate('AnalyticsTab')}
        style={({ pressed }) => [styles.hero, pressed && ui.pressed]}
      >
        <HomePhoto style={styles.heroImage} />
        <View style={[ui.row, styles.heroFooter]}>
          <View style={ui.grow}>
            <Text style={styles.heroLabel}>{Number(month.slice(5))}月の支出</Text>
            <Text style={[ui.money, styles.heroAmount]}>{amountText}</Text>
            {!monthSummary && summaryStatus === 'error' && <Text style={styles.heroLabel}>集計できませんでした</Text>}
          </View>
          <View style={styles.heroArrow}><Icon name="arrow" size={19} /></View>
        </View>
      </Pressable>

      <View style={styles.group}>
        <Text accessibilityRole="header" style={ui.section}>{overdue ? '対応が必要な期限' : '直近の期限'}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => {
            if (priorityDeadline) {
              stack.navigate('ExpirationEdit', { type: priorityDeadline.type });
            } else {
              navigation.navigate('ExpirationTab');
            }
          }}
          style={({ pressed }) => [ui.card, ui.row, pressed && ui.pressed]}
        >
          <IconTile icon={deadlineType?.icon ?? 'calendar'} />
          <View style={ui.grow}>
            <Text style={ui.label}>{deadlineType?.label ?? '期限を設定'}</Text>
            <Text style={ui.muted}>{priorityDeadline ? formatDate(priorityDeadline.expirationDate) : '車検・保険・タイヤ交換'}</Text>
          </View>
          {priorityDeadline && <DeadlineBadge date={priorityDeadline.expirationDate} />}
          <Icon name="right" size={16} color={colors.muted} />
        </Pressable>
      </View>

      <View style={styles.group}>
        <View style={ui.row}>
          <Text accessibilityRole="header" style={[ui.section, ui.grow]}>最近の記録</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => navigation.navigate('LogsTab')}
            style={({ pressed }) => [styles.more, pressed && ui.pressed]}
          >
            <Text style={styles.moreText}>すべて見る</Text>
            <Icon name="right" color={colors.olive} size={14} />
          </Pressable>
        </View>
        {recent.length ? recent.map((item) => (
          <LogRow key={recordKey(item)} item={item} navigation={stack} />
        )) : <EmptyState icon="logs" title="記録はまだありません" description="給油や整備を記録すると、ここに表示されます。" />}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  brandIcon: { width: 43, height: 43, borderRadius: 14, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.ink },
  settings: { width: 46, height: 46, borderRadius: 15, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  hero: { backgroundColor: '#1B2118', borderRadius: 24, overflow: 'hidden' },
  heroImage: { width: '100%', height: 152 },
  heroFooter: { paddingHorizontal: 18, paddingVertical: 13, backgroundColor: '#232C1E' },
  heroLabel: { color: '#D9E6CD', fontSize: 13, fontWeight: '700' },
  heroAmount: { color: '#FFFFFF' },
  heroArrow: { backgroundColor: colors.lime, width: 39, height: 39, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  group: { gap: 8 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  moreText: { color: colors.olive, fontWeight: '700', fontSize: 13 },
});
