import { useState } from 'react';
import { Image, type ImageProps } from 'react-native';
import { useSettingsStore } from '../../../app/store/useSettingsStore';
import { getHomePhotoUri } from '../../../infrastructure/storage/homePhotoStorage';

const defaultPhoto = require('../../../../assets/garage-hero.jpg');

export const HomePhoto = ({ style, accessibilityLabel }: Pick<ImageProps, 'style' | 'accessibilityLabel'>) => {
  const reference = useSettingsStore((state) => state.homePhotoReference);
  const uri = getHomePhotoUri(reference);
  const [failedUri, setFailedUri] = useState<string>();
  const showCustomImage = uri && uri !== failedUri;

  return (
    <Image
      source={showCustomImage ? { uri } : defaultPhoto}
      style={style}
      resizeMode="cover"
      accessible={Boolean(accessibilityLabel)}
      accessibilityLabel={accessibilityLabel}
      onError={showCustomImage ? () => setFailedUri(uri) : undefined}
    />
  );
};
