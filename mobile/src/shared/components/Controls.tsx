import { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View } from 'react-native';
import { colors, ui } from '../theme';
import { Icon, IconName } from './Icon';

export const PageTitle = ({ title, children }: PropsWithChildren<{ title: string }>) => (
  <View style={[ui.row, styles.pageTitle]}>
    <Text accessibilityRole="header" style={[ui.title, ui.grow]}>{title}</Text>
    {children}
  </View>
);

export const IconTile = ({ icon, tone = 'olive' }: { icon: IconName; tone?: 'olive' | 'fuel' | 'service' }) => {
  const backgroundColor = { olive: colors.soft, fuel: colors.fuelSoft, service: colors.serviceSoft }[tone];
  return <View style={[styles.tile, { backgroundColor }]}><Icon name={icon} color={colors[tone]} /></View>;
};

type ButtonProps = {
  label: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'danger';
  disabled?: boolean;
};

export const Button = ({ label, onPress, icon, variant = 'primary', disabled = false }: ButtonProps) => {
  const tone = {
    primary: { backgroundColor: colors.lime, color: colors.ink },
    secondary: { backgroundColor: colors.soft, color: colors.olive },
    danger: { backgroundColor: colors.dangerSoft, color: colors.danger },
  }[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor: tone.backgroundColor }, (pressed || disabled) && ui.pressed]}
    >
      {icon && <Icon name={icon} color={tone.color} size={19} />}
      <Text style={[ui.label, { color: tone.color }]}>{label}</Text>
    </Pressable>
  );
};

export const Segments = <T extends string>({
  options, selected, onSelect,
}: {
  options: readonly { value: T; label: string }[];
  selected: T;
  onSelect: (value: T) => void;
}) => (
  <View style={styles.segments}>
    {options.map(({ value, label }) => (
      <Pressable
        key={value}
        accessibilityRole="button"
        accessibilityState={{ selected: selected === value }}
        onPress={() => onSelect(value)}
        style={({ pressed }) => [styles.segment, selected === value && styles.selected, pressed && ui.pressed]}
      >
        <Text style={[ui.label, selected === value ? styles.selectedText : styles.segmentText]}>{label}</Text>
      </Pressable>
    ))}
  </View>
);

export const Field = ({ label, ...props }: TextInputProps & { label: string }) => (
  <View style={styles.field}>
    <Text style={ui.label}>{label}</Text>
    <TextInput
      {...props}
      accessibilityLabel={label}
      placeholderTextColor={colors.muted}
      selectionColor={colors.olive}
      style={[styles.input, props.multiline && styles.multiline]}
    />
  </View>
);

export const EmptyState = ({ icon, title, description }: { icon: IconName; title: string; description?: string }) => (
  <View style={[ui.card, styles.empty]}>
    <IconTile icon={icon} />
    <Text style={ui.label}>{title}</Text>
    {description && <Text style={[ui.muted, styles.center]}>{description}</Text>}
  </View>
);

const styles = StyleSheet.create({
  pageTitle: { minHeight: 50 },
  tile: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  button: { minHeight: 49, borderRadius: 15, paddingHorizontal: 14, paddingVertical: 10, flexDirection: 'row', justifyContent: 'center', alignItems: 'center', gap: 7 },
  segments: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colors.soft, padding: 4, borderRadius: 15, gap: 3 },
  segment: { flex: 1, minWidth: 76, minHeight: 44, padding: 6, borderRadius: 11, alignItems: 'center', justifyContent: 'center' },
  selected: { backgroundColor: colors.olive },
  selectedText: { color: colors.surface, textAlign: 'center' },
  segmentText: { color: colors.olive, textAlign: 'center' },
  field: { gap: 7 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: 13, color: colors.ink, backgroundColor: colors.background, paddingHorizontal: 13, paddingVertical: 11, minHeight: 48, fontSize: 16 },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  empty: { alignItems: 'center', paddingVertical: 22, gap: 8 },
  center: { textAlign: 'center' },
});
