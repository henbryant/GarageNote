import { StyleSheet } from 'react-native';

export const colors = {
  background: '#F5F6F0',
  surface: '#FFFFFF',
  ink: '#1A2116',
  muted: '#535C4D',
  line: '#E1E6DA',
  olive: '#3D532E',
  soft: '#EAF0E0',
  lime: '#DDF594',
  fuel: '#235A8C',
  fuelSoft: '#DEEDFC',
  service: '#884014',
  serviceSoft: '#FCE6D5',
  danger: '#A02D28',
  dangerSoft: '#FCEAE6',
  warning: '#795017',
  warningSoft: '#FCF0D7',
};

export const ui = StyleSheet.create({
  page: { width: '100%', maxWidth: 620, alignSelf: 'center', paddingHorizontal: 20, paddingTop: 14, paddingBottom: 28, gap: 18 },
  title: { color: colors.ink, fontSize: 32, fontWeight: '800', letterSpacing: -1 },
  section: { color: colors.ink, fontSize: 20, fontWeight: '800' },
  label: { color: colors.ink, fontSize: 15, fontWeight: '700' },
  muted: { color: colors.muted, fontSize: 13, lineHeight: 19 },
  money: { color: colors.ink, fontSize: 34, fontWeight: '800', fontVariant: ['tabular-nums'], letterSpacing: -1 },
  card: { backgroundColor: colors.surface, borderRadius: 21, borderWidth: 1, borderColor: colors.line, padding: 16 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  grow: { flex: 1, minWidth: 0 },
  pressed: { opacity: 0.72 },
});
