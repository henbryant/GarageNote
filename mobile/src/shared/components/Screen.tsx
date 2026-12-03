import { PropsWithChildren } from 'react';
import { Platform, ScrollView, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, ui } from '../theme';

type ScreenProps = PropsWithChildren<{
  style?: ViewStyle;
  edges?: 'tab' | 'stack';
  scroll?: boolean;
  keyboard?: boolean;
}>;

export const Screen = ({ children, style, edges = 'stack', scroll = true, keyboard = false }: ScreenProps) => {
  const content = scroll ? (
    <ScrollView
      contentContainerStyle={ui.page}
      keyboardShouldPersistTaps="handled"
      keyboardDismissMode="on-drag"
      automaticallyAdjustKeyboardInsets={keyboard && Platform.OS === 'ios'}
    >
      {children}
    </ScrollView>
  ) : children;

  return (
    <SafeAreaView edges={edges === 'tab' ? ['top', 'left', 'right'] : ['bottom', 'left', 'right']} style={[styles.fill, style]}>
      {content}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  fill: { flex: 1, backgroundColor: colors.background },
});
