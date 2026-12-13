import { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { ActivityIndicator, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { MainTabParamList, RootStackParamList } from '../../../app/navigation/types';
import { useAnalyticsStore } from '../../../app/store/useAnalyticsStore';
import { useExpirationStore } from '../../../app/store/useExpirationStore';
import { useFuelStore } from '../../../app/store/useFuelStore';
import { useMaintenanceStore } from '../../../app/store/useMaintenanceStore';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { Button, EmptyState, IconTile } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { isDateOnly, localDateString } from '../../../shared/utils/date';
import { formatDate, formatYen } from '../../../shared/utils/format';
import { DeadlineBadge } from '../../expiration/ui/DeadlineBadge';
import { expirationTypes } from '../../expiration/ui/expirationPresentation';
import { compareLogs, LogRow, recordKey } from '../../fuel/ui/LogRow';
import { RecordActions } from '../../fuel/ui/RecordActions';
import { catalogSearchText, findVehicleBrand } from '../../vehicle/data/vehicleBrands';
import { VehicleRepository } from '../../vehicle/data/VehicleRepository';
import { vehicleTitle, type VehicleProfile } from '../../vehicle/domain/vehicleProfile';
import { VehicleBrandLogo } from '../../vehicle/ui/VehicleBrandLogo';
import { CarNewsRow } from './CarNewsRow';
import { HomePhoto } from './HomePhoto';
import { useCarNews } from './useCarNews';

const brandForProfile = (profile: VehicleProfile) => findVehicleBrand(profile.manufacturer, vehicleTitle(profile));

const homeVehicleBrand = (name: string, profiles: VehicleProfile[]) => {
  const searchName = catalogSearchText(name);
  if (!searchName) return undefined;

  const matchingProfiles = profiles.filter(({ name, manufacturer, model, grade }) => (
    [name, model, [model, grade].filter(Boolean).join(' '), [manufacturer, model, grade].filter(Boolean).join(' ')]
      .some((label) => label && catalogSearchText(label) === searchName)
  ));
  const matchingBrands = new Set(matchingProfiles.map(brandForProfile));
  const matchingBrand = matchingBrands.size === 1 ? matchingBrands.values().next().value : undefined;
  return matchingBrand ?? findVehicleBrand(null, name) ?? (profiles.length === 1 ? brandForProfile(profiles[0]) : undefined);
};

export const GarageHomeScreen = ({ navigation }: BottomTabScreenProps<MainTabParamList, 'HomeTab'>) => {
  const stack = navigation.getParent<NativeStackNavigationProp<RootStackParamList>>();
  const { summary, summaryStatus, loadSummary } = useAnalyticsStore();
  const { items: deadlines, load: loadDeadlines } = useExpirationStore();
  const { items: fuel, load: loadFuel } = useFuelStore();
  const { items: maintenance, load: loadMaintenance } = useMaintenanceStore();
  const vehicleName = useSettingsStore((state) => state.homeVehicleName);
  const [vehicles, setVehicles] = useState<VehicleProfile[]>([]);
  const brand = homeVehicleBrand(vehicleName, vehicles);
  const news = useCarNews();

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

  useFocusEffect(useCallback(() => {
    if (!vehicleName) return;
    let active = true;
    void VehicleRepository.list().then((profiles) => {
      if (active) setVehicles(profiles);
    }).catch(() => {
      if (active) setVehicles([]);
    });
    return () => { active = false; };
  }, [vehicleName]));

  const monthSummary = summary?.month === month ? summary : null;
  const amountText = monthSummary ? formatYen(monthSummary.totalCost) : '—';
  const amountDescription = monthSummary
    ? amountText
    : summaryStatus === 'error' ? '集計できませんでした' : '集計中';
  const [priorityDeadline] = deadlines.filter(({ expirationDate }) => isDateOnly(expirationDate))
    .sort((a, b) => a.expirationDate.localeCompare(b.expirationDate));
  const overdue = priorityDeadline && priorityDeadline.expirationDate < today;
  const deadlineType = expirationTypes.find(({ value }) => value === priorityDeadline?.type);
  const recent = [...fuel, ...maintenance].sort(compareLogs).slice(0, 3);
  const hasNews = news.articles.length > 0;
  const newsError = (
    <View style={styles.newsStatus}>
      <Text accessibilityRole="alert" style={ui.muted}>
        {hasNews ? '自動車関連ニュースを更新できませんでした。' : '自動車関連ニュースを取得できませんでした。'}
      </Text>
      <Button label="再読み込み" variant="secondary" onPress={() => void news.refresh()} />
    </View>
  );

  const header = (
    <View style={styles.header}>
      <View style={ui.row}>
        {brand?.logo ? <VehicleBrandLogo source={brand.logo} /> : null}
        <Text
          accessibilityRole="header"
          accessibilityLabel={brand?.logo ? `${vehicleName}、${brand.aliases[0]}` : undefined}
          style={[ui.title, ui.grow]}
        >
          {vehicleName || 'GarageNote'}
        </Text>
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
        <HomePhoto style={[StyleSheet.absoluteFill, styles.heroImage]} />
        <View style={[ui.row, styles.heroFooter]}>
          <View style={ui.grow}>
            <Text style={[styles.heroLabel, styles.heroTextShadow]}>{Number(month.slice(5))}月の支出</Text>
            <Text style={[ui.money, styles.heroAmount, styles.heroTextShadow]}>{amountText}</Text>
            {!monthSummary && summaryStatus === 'error' && <Text style={[styles.heroLabel, styles.heroTextShadow]}>集計できませんでした</Text>}
          </View>
          <View style={styles.heroArrow}><Icon name="arrow" size={19} /></View>
        </View>
      </Pressable>

      {priorityDeadline && (
        <View style={styles.group}>
          <Text accessibilityRole="header" style={ui.section}>{overdue ? '対応が必要な期限' : '直近の期限'}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => stack.navigate('ExpirationEdit', { type: priorityDeadline.type })}
            style={({ pressed }) => [ui.card, ui.row, pressed && ui.pressed]}
          >
            <IconTile icon={deadlineType?.icon ?? 'calendar'} />
            <View style={ui.grow}>
              <Text style={ui.label}>{deadlineType?.label ?? '期限'}</Text>
              <Text style={ui.muted}>{formatDate(priorityDeadline.expirationDate)}</Text>
            </View>
            <DeadlineBadge date={priorityDeadline.expirationDate} />
            <Icon name="right" size={16} color={colors.muted} />
          </Pressable>
        </View>
      )}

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
      <View style={styles.group}>
        <Text accessibilityRole="header" style={ui.section}>自動車関連ニュース</Text>
        {hasNews && news.status === 'error' && newsError}
      </View>
    </View>
  );

  return (
    <Screen edges="tab" scroll={false} footer={<RecordActions navigation={stack} />}>
      <FlatList
        style={styles.scroll}
        contentContainerStyle={[ui.page, styles.list]}
        data={news.articles}
        keyExtractor={(article) => article.id}
        renderItem={({ item }) => (
          <CarNewsRow
            article={item}
            thumbnail={news.thumbnails.get(item.id)}
            onPress={() => stack.navigate('CarNewsArticle', { url: item.url })}
          />
        )}
        ListHeaderComponent={header}
        ListEmptyComponent={news.status === 'loading' ? (
          <View style={[ui.row, styles.newsStatus]}>
            <ActivityIndicator color={colors.olive} />
            <Text accessibilityLiveRegion="polite" style={ui.muted}>自動車関連ニュースを読み込み中…</Text>
          </View>
        ) : news.status === 'error' ? newsError : (
          <Text style={[ui.muted, styles.newsStatus]}>配信中の記事はありません。</Text>
        )}
        ListFooterComponent={hasNews && !news.hasMore ? (
          <Text style={[ui.muted, styles.newsEnd]}>最新の配信分はここまでです。</Text>
        ) : undefined}
        onEndReached={news.loadMore}
        onEndReachedThreshold={0.4}
        onRefresh={news.refresh}
        refreshing={hasNews && news.status === 'loading'}
      />
    </Screen>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  list: { gap: 0 },
  header: { gap: 18, marginBottom: 4 },
  settings: { width: 46, height: 46, borderRadius: 15, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.surface, alignItems: 'center', justifyContent: 'center' },
  hero: { minHeight: 230, justifyContent: 'flex-end', backgroundColor: '#1B2118', borderRadius: 24, overflow: 'hidden' },
  heroImage: { width: '100%', height: '100%' },
  heroFooter: { paddingHorizontal: 18, paddingVertical: 13 },
  heroLabel: { color: '#D9E6CD', fontSize: 13, fontWeight: '700' },
  heroAmount: { color: '#FFFFFF' },
  heroTextShadow: { textShadowColor: '#11170F', textShadowOffset: { width: 0, height: 1 }, textShadowRadius: 4 },
  heroArrow: { backgroundColor: colors.lime, width: 39, height: 39, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  group: { gap: 8 },
  more: { flexDirection: 'row', alignItems: 'center', gap: 4, minHeight: 44 },
  moreText: { color: colors.olive, fontWeight: '700', fontSize: 13 },
  newsStatus: { gap: 8, paddingVertical: 8 },
  newsEnd: { paddingVertical: 14, textAlign: 'center' },
});
