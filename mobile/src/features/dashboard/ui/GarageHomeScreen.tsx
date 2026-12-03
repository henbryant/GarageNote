import { useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { MainTabParamList, RootStackParamList } from '../../../app/navigation/types';
import { useAnalyticsStore } from '../../../app/store/useAnalyticsStore';
import { useExpirationStore } from '../../../app/store/useExpirationStore';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { useMaintenanceStore } from '../../../app/store/useMaintenanceStore';
import { Button, EmptyState, IconTile } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { isDateOnly, localDateString } from '../../../shared/utils/date';
import { formatDate, formatYen } from '../../../shared/utils/format';
import { DeadlineBadge } from '../../expiration/ui/DeadlineBadge';
import { expirationTypes } from '../../expiration/ui/expirationPresentation';
import { compareLogs, LogRow } from '../../fuel/ui/LogRow';

const garageHero = require('../../../../assets/garage-hero.jpg');

export const GarageHomeScreen = ({ navigation }: BottomTabScreenProps<MainTabParamList, 'HomeTab'>) => {
  const stack = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const { summary, summaryStatus, loadSummary } = useAnalyticsStore();
  const { items: deadlines, load: loadDeadlines } = useExpirationStore();
  const { items: fuel, load: loadFuel } = useFuelStore();
  const { items: maintenance, load: loadMaintenance } = useMaintenanceStore();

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
  const nearest = ordered.find(({ expirationDate }) => expirationDate >= today) ?? ordered.at(-1) ?? deadlines[0];
  const deadlineType = expirationTypes.find(({ value }) => value === nearest?.type);
  const recent = [...fuel, ...maintenance].sort(compareLogs).slice(0, 3);

  return (
    <Screen edges="tab">
      <View style={ui.row}>
        <View style={styles.brandIcon}><Icon name="car" color={colors.lime} /></View>
        <Text accessibilityRole="header" style={[ui.title, ui.grow]}>GarageNote</Text>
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
        <Image source={garageHero} style={styles.heroImage} resizeMode="cover" />
        <View style={[ui.row, styles.heroFooter]}>
          <View style={ui.grow}>
            <Text style={styles.heroLabel}>{Number(month.slice(5))}月の支出</Text>
            <Text style={[ui.money, styles.heroAmount]}>{amountText}</Text>
            {!monthSummary && summaryStatus === 'error' && <Text style={styles.heroLabel}>集計できませんでした</Text>}
          </View>
          <View style={styles.heroArrow}><Icon name="arrow" size={19} /></View>
        </View>
      </Pressable>

      <View style={[ui.row, styles.actions]}>
        <View style={ui.grow}><Button icon="fuel" label="給油を記録" onPress={() => stack.navigate('FuelLogCreate')} /></View>
        <View style={ui.grow}><Button icon="service" label="整備を記録" variant="secondary" onPress={() => stack.navigate('MaintenanceLogCreate')} /></View>
      </View>

      <View style={styles.group}>
        <Text accessibilityRole="header" style={ui.section}>直近の期限</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => navigation.navigate('ExpirationTab')}
          style={({ pressed }) => [ui.card, ui.row, pressed && ui.pressed]}
        >
          <IconTile icon={deadlineType?.icon ?? 'calendar'} />
          <View style={ui.grow}>
            <Text style={ui.label}>{deadlineType?.label ?? '期限を設定'}</Text>
            <Text style={ui.muted}>{nearest ? formatDate(nearest.expirationDate) : '車検・保険・タイヤ交換'}</Text>
          </View>
          {nearest && <DeadlineBadge date={nearest.expirationDate} />}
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
          <LogRow key={`${'fuelAmount' in item ? 'fuel' : 'service'}-${item.id}`} item={item} navigation={stack} />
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
  actions: { alignItems: 'stretch' },
  group: { gap: 8 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  moreText: { color: colors.olive, fontWeight: '700', fontSize: 13 },
});
