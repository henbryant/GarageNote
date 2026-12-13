import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import { useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';
import type { RootStackParamList } from '../../../app/navigation/types';
import { Button } from '../../../shared/components/Controls';
import { Screen } from '../../../shared/components/Screen';
import { colors, ui } from '../../../shared/theme';
import { isCarNewsPublisherUrl } from '../data/carNews';

export const CarNewsArticleScreen = ({ route, navigation }: NativeStackScreenProps<RootStackParamList, 'CarNewsArticle'>) => {
  const { url } = route.params;
  const validUrl = isCarNewsPublisherUrl(url);
  const [loadFailed, setLoadFailed] = useState(false);

  return (
    <Screen scroll={false}>
      {validUrl && !loadFailed ? (
        <WebView
          source={{ uri: url }}
          originWhitelist={['*']}
          onShouldStartLoadWithRequest={({ url: nextUrl, isTopFrame }) => (
            isTopFrame === false ? nextUrl === 'about:blank' || nextUrl.startsWith('https://') : isCarNewsPublisherUrl(nextUrl)
          )}
          onOpenWindow={({ nativeEvent: { targetUrl } }) => {
            if (isCarNewsPublisherUrl(targetUrl)) navigation.push('CarNewsArticle', { url: targetUrl });
          }}
          allowFileAccess={false}
          mixedContentMode="never"
          startInLoadingState
          renderLoading={() => (
            <View style={[StyleSheet.absoluteFill, styles.status]}>
              <ActivityIndicator accessibilityLabel="記事を読み込み中" color={colors.olive} />
            </View>
          )}
          onError={() => setLoadFailed(true)}
          onHttpError={() => setLoadFailed(true)}
        />
      ) : (
        <View style={styles.status}>
          <Text accessibilityRole="alert" style={[ui.label, styles.message]}>記事を開けませんでした。</Text>
          {validUrl && <Button label="再読み込み" variant="secondary" onPress={() => setLoadFailed(false)} />}
        </View>
      )}
    </Screen>
  );
};

const styles = StyleSheet.create({
  status: { flex: 1, justifyContent: 'center', padding: 20, gap: 12, backgroundColor: colors.background },
  message: { textAlign: 'center' },
});
