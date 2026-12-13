import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';
import { Icon } from '../../../shared/components/Icon';
import { colors, ui } from '../../../shared/theme';
import { carNewsSource, type CarNewsArticle, type CarNewsThumbnail } from '../data/carNews';

const newsDate = new Intl.DateTimeFormat('ja-JP', { month: 'long', day: 'numeric', timeZone: 'Asia/Tokyo' });

export const CarNewsRow = ({ article, thumbnail, onPress }: {
  article: CarNewsArticle;
  thumbnail?: CarNewsThumbnail;
  onPress: () => void;
}) => {
  const [failedThumbnail, setFailedThumbnail] = useState<CarNewsThumbnail>();

  return (
    <Pressable
      accessibilityRole="link"
      accessibilityHint="アプリ内で記事を開きます"
      onPress={onPress}
      style={({ pressed }) => [ui.row, styles.row, pressed && ui.pressed]}
    >
      {thumbnail && thumbnail !== failedThumbnail && (
        <Image
          source={thumbnail}
          style={styles.thumbnail}
          resizeMode="cover"
          accessible={false}
          onError={() => setFailedThumbnail(thumbnail)}
        />
      )}
      <View style={[ui.grow, styles.content]}>
        <Text style={ui.label}>{article.title}</Text>
        <Text style={ui.muted}>{carNewsSource} · {newsDate.format(article.publishedAt)}</Text>
      </View>
      <Icon name="right" size={16} color={colors.olive} />
    </Pressable>
  );
};

const styles = StyleSheet.create({
  row: { minHeight: 64, paddingHorizontal: 5, paddingVertical: 12, borderBottomWidth: 1, borderBottomColor: colors.line },
  thumbnail: { width: '44%', aspectRatio: 3 / 2, borderRadius: 10, backgroundColor: colors.soft },
  content: { gap: 4 },
});
