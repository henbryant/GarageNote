import { useFocusEffect } from '@react-navigation/native';
import { useCallback, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useAnalyticsStore } from '../../../app/store/useAnalyticsStore';
import { Button, EmptyState, PageTitle } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { localDateString } from '../../../shared/utils/date';
import { formatYen } from '../../../shared/utils/format';
import { PieChart } from './components/PieChart';

const chartFuel = '#557642';
const chartService = '#AC793E';

export const MonthlyAnalyticsScreen = () => {
  const { series, seriesStatus, loadSeries } = useAnalyticsStore();
  const [selectedMonth, setSelectedMonth] = useState<string>();
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) =>
    localDateString(new Date(now.getFullYear(), now.getMonth() - 5 + index, 1)).slice(0, 7),
  );
  const from = `${months[0]}-01`;
  const to = localDateString(new Date(now.getFullYear(), now.getMonth() + 1, 0));

  const refresh = useCallback(() => { void loadSeries({ from, to }); }, [from, to, loadSeries]);
  useFocusEffect(refresh);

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

  const activeMonth = selectedMonth && months.includes(selectedMonth) ? selectedMonth : months[5];
  const rows = months.map((month) => {
    const data = series.find((item) => item.month === month);
    return {
      month,
      fuel: data?.fuelCostTotal ?? 0,
      service: data?.maintenanceCostTotal ?? 0,
      total: data?.totalCost ?? 0,
    };
  });
  const active = rows[months.indexOf(activeMonth)];
  const scale = Math.max(1, ...rows.map(({ total }) => total));
  const slices = [
    { label: '給油', value: active.fuel, color: chartFuel },
    { label: '整備', value: active.service, color: chartService },
  ];

  return (
    <Screen edges="tab">
      <PageTitle title="分析" />
      <View style={[ui.card, styles.overview]}>
        <Text style={styles.overviewLabel}>{activeMonth.slice(0, 4)}年{Number(activeMonth.slice(5))}月の支出</Text>
        <Text style={[ui.money, styles.overviewAmount]}>{formatYen(active.total)}</Text>
      </View>
      <View style={[ui.card, styles.card]}>
        <Text accessibilityRole="header" style={ui.section}>支出の内訳</Text>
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
      <View style={[ui.card, styles.card]}>
        <Text accessibilityRole="header" style={ui.section}>直近6か月の推移</Text>
        <View style={styles.chart}>
          {rows.map(({ month, total }) => {
            const selected = month === activeMonth;
            return (
              <Pressable
                key={month}
                accessibilityRole="button"
                accessibilityLabel={`${month.slice(0, 4)}年${Number(month.slice(5))}月、${formatYen(total)}`}
                accessibilityState={{ selected }}
                onPress={() => setSelectedMonth(month)}
                style={({ pressed }) => [styles.column, selected && styles.activeColumn, pressed && ui.pressed]}
              >
                <View style={styles.track}>
                  <View style={[styles.bar, { height: Math.max(3, total / scale * 75) }, selected && styles.activeBar]} />
                </View>
                <Text style={[ui.muted, styles.monthLabel, selected && styles.activeLabel]}>{Number(month.slice(5))}月</Text>
              </Pressable>
            );
          })}
        </View>
        <Text style={ui.muted}>月を選択すると、その月の内訳を表示します。</Text>
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  overview: { backgroundColor: colors.ink, borderColor: colors.ink, padding: 20, gap: 4 },
  overviewLabel: { color: '#D9E6CD', fontSize: 14, fontWeight: '700' },
  overviewAmount: { color: colors.lime },
  card: { gap: 14 },
  legend: { gap: 10 },
  dot: { width: 9, height: 9, borderRadius: 5 },
  chart: { flexDirection: 'row', gap: 2 },
  column: { flex: 1, minWidth: 0, borderRadius: 10, paddingVertical: 7, alignItems: 'center', gap: 6 },
  activeColumn: { backgroundColor: colors.soft },
  track: { height: 75, justifyContent: 'flex-end', alignItems: 'center', width: '100%' },
  bar: { width: '47%', maxWidth: 28, backgroundColor: '#9EAF8D', borderRadius: 6 },
  activeBar: { backgroundColor: colors.olive },
  monthLabel: { fontSize: 12, textAlign: 'center' },
  activeLabel: { color: colors.olive, fontWeight: '800' },
});
