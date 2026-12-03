import { StyleSheet, Text } from 'react-native';
import { colors } from '../../../shared/theme';
import { deadlineStatus } from './expirationPresentation';

export const DeadlineBadge = ({ date }: { date?: string }) => {
  const { label, tone } = deadlineStatus(date);
  const badge = {
    neutral: { backgroundColor: colors.soft, color: colors.olive },
    warning: { backgroundColor: colors.warningSoft, color: colors.warning },
    danger: { backgroundColor: colors.dangerSoft, color: colors.danger },
  }[tone];

  return <Text style={[styles.badge, badge]}>{label}</Text>;
};

const styles = StyleSheet.create({
  badge: { borderRadius: 10, overflow: 'hidden', fontSize: 12, fontWeight: '700', paddingHorizontal: 8, paddingVertical: 5, flexShrink: 1 },
});
