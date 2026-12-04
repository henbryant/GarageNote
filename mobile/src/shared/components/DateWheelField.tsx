import { useMemo, useRef, useState } from 'react';
import {
  FlatList, Keyboard, Modal, Pressable, StyleSheet, Text, useWindowDimensions, View,
} from 'react-native';
import { colors, ui } from '../theme';
import { daysInMonth, isDateOnly, localDateString } from '../utils/date';
import { formatDate } from '../utils/format';
import { Button } from './Controls';
import { Icon } from './Icon';

type DateParts = { year: number; month: number; day: number };

const splitDate = (date: string): DateParts => {
  const [year, month, day] = date.split('-').map(Number);
  return { year, month, day };
};

const toDateString = ({ year, month, day }: DateParts) =>
  `${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;

const DateWheel = ({ unit, first, count, value, rowHeight, onChange }: {
  unit: '年' | '月' | '日';
  first: number;
  count: number;
  value: number;
  rowHeight: number;
  onChange: (value: number) => void;
}) => {
  const list = useRef<FlatList<number>>(null);
  const initialIndex = useRef(value - first);
  const current = useRef(value);
  const options = useMemo(() => Array.from({ length: count }, (_, index) => first + index), [count, first]);
  const clampOption = (next: number) => Math.max(first, Math.min(first + count - 1, next));

  const select = (next: number) => {
    if (current.current === next) return;
    current.current = next;
    onChange(next);
  };

  const moveTo = (next: number) => {
    const bounded = clampOption(next);
    list.current?.scrollToOffset({ offset: (bounded - first) * rowHeight, animated: false });
    select(bounded);
  };

  return (
    <View
      style={styles.wheel}
      accessible
      accessibilityRole="adjustable"
      accessibilityLabel={unit}
      accessibilityValue={{ min: first, max: first + count - 1, now: value, text: `${value}${unit}` }}
      accessibilityActions={[{ name: 'increment' }, { name: 'decrement' }]}
      onAccessibilityAction={({ nativeEvent: { actionName } }) => moveTo(current.current + (actionName === 'increment' ? 1 : -1))}
    >
      <View
        pointerEvents="none"
        style={[styles.selectionBand, { top: rowHeight, height: rowHeight }]}
      />
      <FlatList
        ref={list}
        data={options}
        keyExtractor={String}
        style={{ height: rowHeight * 3 }}
        contentContainerStyle={{ paddingVertical: rowHeight }}
        getItemLayout={(_, index) => ({ index, length: rowHeight, offset: index * rowHeight })}
        initialScrollIndex={initialIndex.current}
        renderItem={({ item }) => (
          <Pressable
            importantForAccessibility="no"
            style={[styles.option, { height: rowHeight }]}
            onPress={() => moveTo(item)}
          >
            <Text style={[styles.optionText, item === value && styles.selectedText]}>{item}{unit}</Text>
          </Pressable>
        )}
        onScroll={({ nativeEvent }) => {
          const index = Math.round(nativeEvent.contentOffset.y / rowHeight);
          select(clampOption(first + index));
        }}
        scrollEventThrottle={16}
        snapToInterval={rowHeight}
        decelerationRate="fast"
        showsVerticalScrollIndicator={false}
        bounces={false}
        overScrollMode="never"
      />
    </View>
  );
};

const DateWheelDialog = ({ initialDate, onClose, onChange, onClear }: {
  initialDate: string | null;
  onClose: () => void;
  onChange: (value: string) => void;
  onClear?: () => void;
}) => {
  const today = localDateString();
  const thisYear = Number(today.slice(0, 4));
  const [initial] = useState(() => splitDate(initialDate && isDateOnly(initialDate) ? initialDate : today));
  const [draft, setDraft] = useState(initial);
  const { fontScale } = useWindowDimensions();
  const rowHeight = Math.max(48, Math.ceil(fontScale * 34));
  const firstYear = Math.min(thisYear - 100, initial.year);
  const lastYear = Math.max(thisYear + 10, initial.year);
  const dayCount = daysInMonth(draft.year, draft.month);
  // 短い月を通過しても希望日を保持し、表示と確定時だけ月末に丸める。
  const day = Math.min(draft.day, dayCount);

  const changePart = (part: keyof DateParts, value: number) => {
    setDraft((current) => ({ ...current, [part]: value }));
  };

  const confirm = (value: string) => {
    onChange(value);
    onClose();
  };

  return (
    <Modal transparent animationType="fade" onRequestClose={onClose} supportedOrientations={['portrait', 'landscape']}>
      <View style={styles.overlay}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} accessible={false} />
        <View style={[ui.card, styles.dialog]} accessibilityViewIsModal>
          <Text accessibilityRole="header" style={ui.section}>日付を選択</Text>
          <View style={styles.wheels}>
            <DateWheel unit="年" first={firstYear} count={lastYear - firstYear + 1} value={draft.year} rowHeight={rowHeight} onChange={(v) => changePart('year', v)} />
            <DateWheel unit="月" first={1} count={12} value={draft.month} rowHeight={rowHeight} onChange={(v) => changePart('month', v)} />
            <DateWheel key={dayCount} unit="日" first={1} count={dayCount} value={day} rowHeight={rowHeight} onChange={(v) => changePart('day', v)} />
          </View>
          <Button label="この日付にする" onPress={() => confirm(toDateString({ ...draft, day }))} />
          <View style={styles.footer}>
            <View style={ui.grow}><Button label="キャンセル" variant="secondary" onPress={onClose} /></View>
            {onClear && <View style={ui.grow}><Button label="日付なし" variant="secondary" onPress={() => {
              onClear();
              onClose();
            }} /></View>}
          </View>
        </View>
      </View>
    </Modal>
  );
};

export const DateWheelField = ({ value, onChange, onClear, fieldLabel, showToday = true }: {
  value: string | null;
  onChange: (date: string) => void;
  onClear?: () => void;
  fieldLabel?: string;
  showToday?: boolean;
}) => {
  const [open, setOpen] = useState(false);
  const label = value ? formatDate(value) : '未設定';
  const isToday = showToday && value === localDateString();
  return (
    <View style={styles.field}>
      <Text style={ui.label}>{fieldLabel ?? (onClear ? '日付（任意）' : '日付')}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`日付を選択、${isToday ? '今日、' : ''}${label}`}
        onPress={() => {
          Keyboard.dismiss();
          setOpen(true);
        }}
        style={({ pressed }) => [ui.row, styles.fieldButton, pressed && ui.pressed]}
      >
        <Icon name="calendar" color={colors.olive} size={19} />
        <View style={ui.grow}>
          <Text style={ui.muted}>日付を選択{isToday ? ' · 今日' : ''}</Text>
          <Text style={value ? ui.label : ui.muted}>{label}</Text>
        </View>
        <Icon name="right" color={colors.muted} size={15} />
      </Pressable>
      {open && <DateWheelDialog initialDate={value} onClose={() => setOpen(false)} onChange={onChange} onClear={onClear} />}
    </View>
  );
};

const styles = StyleSheet.create({
  field: { gap: 7 },
  fieldButton: { minHeight: 48, padding: 11, borderRadius: 13, borderWidth: 1, borderColor: colors.line, backgroundColor: colors.background },
  overlay: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20, backgroundColor: '#1A211666' },
  dialog: { width: '100%', maxWidth: 420, gap: 13 },
  wheels: { flexDirection: 'row', gap: 6 },
  wheel: { flex: 1, minWidth: 0 },
  selectionBand: { position: 'absolute', left: 0, right: 0, borderRadius: 10, backgroundColor: colors.soft },
  option: { justifyContent: 'center', alignItems: 'center' },
  optionText: { color: colors.muted, fontSize: 16, fontVariant: ['tabular-nums'] },
  selectedText: { color: colors.ink, fontWeight: '800' },
  footer: { flexDirection: 'row', gap: 8 },
});
