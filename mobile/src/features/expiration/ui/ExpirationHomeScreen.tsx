import { useFocusEffect, useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useCallback } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { RootStackParamList } from '../../../app/navigation/types';
import { useExpirationStore } from '../../../app/store/useExpirationStore';
import { IconTile, PageTitle } from '../../../shared/components/Controls';
import { Icon } from '../../../shared/components/Icon';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { formatDate } from '../../../shared/utils/format';
import { DeadlineBadge } from './DeadlineBadge';
import { expirationTypes } from './expirationPresentation';

export const ExpirationHomeScreen = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { items, load } = useExpirationStore();

  useFocusEffect(useCallback(() => { void load(); }, [load]));

  const entries = expirationTypes.map((type) => ({
    ...type,
    item: items.find((item) => item.type === type.value),
  })).sort((a, b) => (a.item?.expirationDate ?? '9999').localeCompare(b.item?.expirationDate ?? '9999'));

  return (
    <Screen edges="tab">
      <PageTitle title="期限" />
      <View style={styles.list}>
        {entries.map(({ value, label, icon, item }) => (
          <Pressable
            key={value}
            accessibilityRole="button"
            onPress={() => navigation.navigate('ExpirationEdit', { type: value })}
            style={({ pressed }) => [ui.card, styles.card, pressed && ui.pressed]}
          >
            <View style={ui.row}>
              <IconTile icon={icon} />
              <View style={ui.grow}>
                <Text style={ui.label}>{label}</Text>
                <Text style={ui.muted}>{item ? formatDate(item.expirationDate) : 'タップして期限を設定'}</Text>
              </View>
              <DeadlineBadge date={item?.expirationDate} />
              <Icon name="right" color={colors.muted} size={15} />
            </View>
            {item && <Text style={[ui.muted, styles.reminder]}>リマインド予定日　{formatDate(item.reminderDate)}</Text>}
          </Pressable>
        ))}
      </View>
    </Screen>
  );
};

const styles = StyleSheet.create({
  list: { gap: 10 },
  card: { gap: 11 },
  reminder: { borderTopColor: colors.line, borderTopWidth: 1, paddingTop: 10 },
});
