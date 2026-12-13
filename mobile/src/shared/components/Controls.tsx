import { PropsWithChildren } from 'react';
import { Pressable, StyleSheet, Text, TextInput, TextInputProps, View, type StyleProp, type TextStyle } from 'react-native';
import { colors, ui } from '../theme';
import { Icon, IconName } from './Icon';

export const PageTitle = ({ title, children }: PropsWithChildren<{ title: string }>) => (
  <View style={[ui.row, styles.pageTitle]}>
    <Text accessibilityRole="header" style={[ui.title, ui.grow]}>{title}</Text>
    {children}
  </View>
);

const recordTones = {
  fuel: { color: colors.olive, backgroundColor: colors.fuelTint },
  service: { color: colors.serviceInk, backgroundColor: colors.serviceTint },
};

type RecordTone = keyof typeof recordTones;

export const IconTile = ({ icon, tone = 'olive' }: { icon: IconName; tone?: 'olive' | RecordTone }) => {
  const palette = tone === 'olive' ? { color: colors.olive, backgroundColor: colors.soft } : recordTones[tone];
  return <View style={[styles.tile, { backgroundColor: palette.backgroundColor }]}><Icon name={icon} color={palette.color} /></View>;
};

type ButtonProps = {
  label: string;
  accessibilityLabel?: string;
  onPress: () => void;
  icon?: IconName;
  variant?: 'primary' | 'secondary' | 'danger' | RecordTone;
  disabled?: boolean;
  labelStyle?: StyleProp<TextStyle>;
};

const buttonTones = {
  primary: { backgroundColor: colors.lime, color: colors.ink },
  secondary: { backgroundColor: colors.soft, color: colors.olive },
  danger: { backgroundColor: colors.dangerSoft, color: colors.danger },
  ...recordTones,
};

export const Button = ({ label, accessibilityLabel, onPress, icon, variant = 'primary', disabled = false, labelStyle }: ButtonProps) => {
  const { backgroundColor, color } = buttonTones[variant];

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      accessibilityState={{ disabled }}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => [styles.button, { backgroundColor }, (pressed || disabled) && ui.pressed]}
    >
      {icon && <Icon name={icon} color={color} size={19} />}
      <Text style={[ui.label, styles.buttonLabel, labelStyle, { color }]}>{label}</Text>
    </Pressable>
  );
};

export const Segments = <T extends string>({
  options, selected, onSelect,
}: {
  options: readonly { value: T; label: string; icon?: IconName; tone?: RecordTone }[];
  selected: T;
  onSelect: (value: T) => void;
}) => (
  <View style={styles.segments}>
    {options.map(({ value, label, icon, tone }) => {
      const active = selected === value;
      const palette = tone ? recordTones[tone] : undefined;
      const backgroundColor = active ? palette?.color ?? colors.olive : palette?.backgroundColor;
      const color = active ? colors.surface : palette?.color ?? colors.olive;

      return (
        <Pressable
          key={value}
          accessibilityRole="button"
          accessibilityLabel={label}
          accessibilityState={{ selected: active }}
          onPress={() => onSelect(value)}
          style={({ pressed }) => [styles.segment, { backgroundColor }, pressed && ui.pressed]}
        >
          {icon && <Icon name={icon} color={color} size={19} />}
          <Text style={[ui.label, styles.segmentText, { color }]}>{label}</Text>
        </Pressable>
      );
    })}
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
  buttonLabel: { flexShrink: 1, textAlign: 'center' },
  segments: { flexDirection: 'row', flexWrap: 'wrap', backgroundColor: colors.soft, padding: 4, borderRadius: 15, gap: 3 },
  segment: { flex: 1, minWidth: 76, minHeight: 44, padding: 6, borderRadius: 11, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  segmentText: { flexShrink: 1, includeFontPadding: false, textAlign: 'center' },
  field: { gap: 7 },
  input: { borderWidth: 1, borderColor: colors.line, borderRadius: 13, color: colors.ink, backgroundColor: colors.background, paddingHorizontal: 13, paddingVertical: 11, minHeight: 48, fontSize: 16 },
  multiline: { minHeight: 88, textAlignVertical: 'top' },
  empty: { alignItems: 'center', paddingVertical: 22, gap: 8 },
  center: { textAlign: 'center' },
});
