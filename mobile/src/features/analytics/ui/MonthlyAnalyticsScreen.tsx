import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAnalyticsStore } from '../../../app/store/useAnalyticsStore';
import { Button, EmptyState, PageTitle, Segments } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { localDateString } from '../../../shared/utils/date';
import { formatYen } from '../../../shared/utils/format';
import { buildSpendingPeriods, estimateAnnualFuel, monthlySpendingAverage } from '../domain/spendingPeriods';
import { PieChart } from './components/PieChart';
import { SpendingTrend } from './components/SpendingTrend';

const modes = [
  { value: 'monthly', label: '月別' },
  { value: 'yearly', label: '年別' },
] as const;

const YearButton = ({ previous, onPress }: { previous?: boolean; onPress?: () => void }) => (
  <Pressable
    accessibilityRole="button"
    accessibilityLabel={previous ? '前の年' : '次の年'}
    accessibilityState={{ disabled: !onPress }}
    disabled={!onPress}
    onPress={onPress}
    style={({ pressed }) => [styles.yearButton, !onPress && styles.disabled, pressed && ui.pressed]}
  >
    <View style={previous && styles.previous}><Icon name="right" size={17} color={colors.olive} /></View>
  </Pressable>
);

const MonthlyAverage = ({ amount }: { amount?: number }) => (
  <Text style={ui.muted}>月平均　<Text style={styles.average}>{amount === undefined ? '—' : formatYen(amount)}</Text></Text>
);

export const MonthlyAnalyticsScreen = () => {
  const { series, seriesStatus, loadSeries } = useAnalyticsStore();
  const [mode, setMode] = useState<(typeof modes)[number]['value']>('monthly');
  const [selectedYear, setSelectedYear] = useState<string>();
  const [selectedMonth, setSelectedMonth] = useState<string>();
  const today = localDateString();
  const currentYear = today.slice(0, 4);
  const currentMonth = today.slice(0, 7);

  const refresh = useCallback(() => { void loadSeries({ from: '0001-01-01', to: today }); }, [today, loadSeries]);
  useFocusEffect(refresh);

  const { years, monthsFor } = useMemo(() => buildSpendingPeriods(series, today), [series, today]);
  const annualFuelEstimate = useMemo(() => estimateAnnualFuel(series, today), [series, today]);

  if (seriesStatus !== 'ready') {
    const failed = seriesStatus === 'error';
    return (
      <Screen edges="tab">
        <PageTitle title="分析" />
        <EmptyState icon="chart" title={failed ? '支出を読み込めませんでした' : '集計中…'} />
        {failed && <Button label="再試行" variant="secondary" onPress={refresh} />}
      </Screen>
    );
  }

  const selectedYearIndex = years.findIndex(({ key }) => key === selectedYear);
  const yearIndex = selectedYearIndex < 0 ? years.length - 1 : selectedYearIndex;
  const annual = years[yearIndex];
  const current = annual.key === currentYear;
  const average = monthlySpendingAverage(series, annual.key, today);
  const months = monthsFor(annual.key);
  const month = months.find(({ key, future }) => key === selectedMonth && !future)
    ?? (annual.key === currentYear ? months[Number(currentMonth.slice(5)) - 1] : months.findLast(({ total }) => total > 0) ?? months[0]);
  const monthly = mode === 'monthly';
  const active = monthly ? month : annual;
  const slices = [
    { label: '給油', value: active.fuel, color: colors.fuel },
    { label: '整備', value: active.service, color: colors.service },
  ];

  return (
    <Screen edges="tab">
      <PageTitle title="分析" />
      <Segments options={modes} selected={mode} onSelect={setMode} />

      <View style={[ui.card, styles.card]}>
        <View style={ui.row}>
          <Text accessibilityRole="header" style={[ui.section, ui.grow]}>{monthly ? '月別の推移' : '年別の推移'}</Text>
          {monthly && (
            <View style={styles.yearControl}>
              <YearButton previous onPress={yearIndex > 0 ? () => setSelectedYear(years[yearIndex - 1].key) : undefined} />
              <Text style={ui.label}>{annual.label}</Text>
              <YearButton onPress={yearIndex < years.length - 1 ? () => setSelectedYear(years[yearIndex + 1].key) : undefined} />
            </View>
          )}
        </View>
        <SpendingTrend
          key={monthly ? annual.key : 'yearly'}
          periods={monthly ? months : years}
          selected={active.key}
          onSelect={monthly ? setSelectedMonth : setSelectedYear}
        />
        <Text style={ui.muted}>
          {monthly ? '横にスワイプして12か月を表示。月を選んで内訳を確認できます。' : '年を選んで内訳を確認できます。'}
        </Text>
      </View>

      <View style={[ui.card, styles.card]}>
        <View>
          <Text accessibilityRole="header" style={ui.section}>
            {monthly ? `${annual.label}${month.label}の支出` : `${annual.label}の維持費`}
          </Text>
          <Text style={ui.money}>{formatYen(active.total)}</Text>
          {!monthly && <MonthlyAverage amount={average?.total} />}
        </View>
        <View style={ui.row}>
          <PieChart slices={slices} />
          <View style={[ui.grow, styles.legend]}>
            {slices.map(({ label, value, color }) => (
              <View key={label} style={ui.row}>
                <View style={[styles.dot, { backgroundColor: color }]} />
                <Text style={[ui.muted, ui.grow]}>{label}</Text>
                <Text style={ui.label}>{formatYen(value)}</Text>
              </View>
            ))}
          </View>
        </View>
      </View>

      <View style={[ui.card, styles.card, styles.annual]}>
        {monthly && (
          <View style={styles.cost}>
            <Text accessibilityRole="header" style={ui.section}>{annual.label}の維持費</Text>
            <Text style={styles.costAmount}>{formatYen(annual.total)}</Text>
            <MonthlyAverage amount={average?.total} />
          </View>
        )}
        <View style={styles.cost}>
          <Text accessibilityRole="header" style={monthly ? ui.label : ui.section}>
            年間燃料代{current ? 'の目安' : ''}
          </Text>
          <Text style={styles.costAmount}>
            {!current ? formatYen(annual.fuel) : annualFuelEstimate === null ? '—' : formatYen(annualFuelEstimate)}
          </Text>
          <MonthlyAverage amount={average?.fuel} />
        </View>
        <Text style={ui.muted}>
          {current
            ? annualFuelEstimate === null
              ? '月平均は先月まで。燃料代の目安は給油を記録した月が2か月以上で表示します。'
              : '月平均は先月まで。燃料代の目安はその月平均の12倍です。'
            : '月平均は年間実績を12か月で割った金額です。'}
        </Text>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  card: { gap: 12 },
  yearControl: { flexDirection: 'row', alignItems: 'center', gap: 4 },
  yearButton: { width: 44, height: 44, alignItems: 'center', justifyContent: 'center', borderRadius: 12, backgroundColor: colors.soft },
  previous: { transform: [{ rotate: '180deg' }] },
  disabled: { opacity: 0.4 },
  legend: { gap: 10 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  average: { color: colors.olive, fontWeight: '700', fontVariant: ['tabular-nums'] },
  annual: { backgroundColor: colors.soft, borderColor: colors.soft },
  cost: { gap: 3 },
  costAmount: { color: colors.ink, fontWeight: '800', fontSize: 23, fontVariant: ['tabular-nums'] },
});
