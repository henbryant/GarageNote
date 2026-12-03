import { useRef, type ComponentRef } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { colors, ui } from '../../../../shared/theme';
import { formatYen } from '../../../../shared/utils/format';
import { SpendingPeriod } from '../../domain/spendingPeriods';

const columnWidth = 51;
const gap = 5;

export const SpendingTrend = ({
  periods, selected, onSelect,
}: {
  periods: SpendingPeriod[];
  selected: string;
  onSelect: (key: string) => void;
}) => {
  const chart = useRef<ComponentRef<typeof ScrollView>>(null);
  const hasPositioned = useRef(false);
  const peak = Math.max(1, ...periods.map(({ total }) => total));

  return (
    <ScrollView
      ref={chart}
      horizontal
      nestedScrollEnabled
      persistentScrollbar
      contentContainerStyle={styles.chart}
      onContentSizeChange={() => {
        if (hasPositioned.current) return;
        hasPositioned.current = true;
        const index = periods.findIndex(({ key }) => key === selected);
        chart.current?.scrollTo({ x: Math.max(0, index - 4) * (columnWidth + gap), animated: false });
      }}
    >
      {periods.map(({ key, label, total, fuel, service, future }) => {
        const active = key === selected;
        return (
          <Pressable
            key={key}
            disabled={future}
            accessibilityRole="button"
            accessibilityLabel={future ? `${label}、集計前` : `${label}、${formatYen(total)}`}
            accessibilityState={{ selected: active, disabled: future }}
            onPress={() => onSelect(key)}
            style={({ pressed }) => [styles.column, active && styles.activeColumn, pressed && ui.pressed]}
          >
            <View style={styles.track}>
              {total > 0 ? (
                <View style={styles.bar}>
                  <View style={{ height: service / peak * 74, backgroundColor: colors.service }} />
                  <View style={{ height: fuel / peak * 74, backgroundColor: colors.fuel }} />
                </View>
              ) : <View style={[styles.baseline, future && styles.future]} />}
            </View>
            <Text style={[ui.muted, styles.label, active && styles.activeLabel]}>{label}</Text>
          </Pressable>
        );
      })}
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  chart: { gap, minWidth: '100%', paddingBottom: 7 },
  column: { width: columnWidth, borderRadius: 10, paddingVertical: 7, alignItems: 'center', gap: 6 },
  activeColumn: { backgroundColor: colors.soft },
  track: { height: 74, justifyContent: 'flex-end', alignItems: 'center', width: '100%' },
  bar: { width: 24, borderRadius: 5, overflow: 'hidden' },
  baseline: { height: 2, width: 24, backgroundColor: colors.muted, borderRadius: 2 },
  future: { backgroundColor: colors.line },
  label: { fontSize: 12, textAlign: 'center' },
  activeLabel: { color: colors.olive, fontWeight: '800' },
});
