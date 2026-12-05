import { Image, StyleSheet, View, type ImageSourcePropType } from 'react-native';
import { Icon } from '../../../shared/components/Icon';
import { colors } from '../../../shared/theme';

export const VehicleBrandLogo = ({ source }: { source?: ImageSourcePropType }) => (
  <View style={styles.tile} accessible={false} importantForAccessibility="no-hide-descendants">
    {source
      ? <Image source={source} style={styles.logo} resizeMode="contain" accessible={false} />
      : <Icon name="car" color={colors.muted} size={22} />}
  </View>
);

const styles = StyleSheet.create({
  tile: {
    width: 44,
    height: 44,
    borderRadius: 10,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.line,
    alignItems: 'center',
    justifyContent: 'center',
  },
  logo: { width: 34, height: 34 },
});
