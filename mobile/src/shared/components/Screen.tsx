import type { PropsWithChildren, ReactNode } from 'react';
import { Platform, ScrollView, StyleSheet, ViewStyle } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { colors, ui } from '../theme';

type ScreenProps = PropsWithChildren<{
  style?: ViewStyle;
  edges?: 'tab' | 'stack';
  scroll?: boolean;
  keyboard?: boolean;
  footer?: ReactNode;
}>;

export const Screen = ({ children, style, edges = 'stack', scroll = true, keyboard = false, footer }: ScreenProps) => {
  const content = scroll ? (
    <ScrollView
      style={styles.scroll}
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
      {footer}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  scroll: { flex: 1 },
  fill: { flex: 1, backgroundColor: colors.background },
});
