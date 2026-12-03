import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Platform, StyleSheet, View } from 'react-native';
import { GarageHomeScreen } from '../../features/dashboard/ui/GarageHomeScreen';
import { LogsHomeScreen } from '../../features/fuel/ui/LogsHomeScreen';
import { ExpirationHomeScreen } from '../../features/expiration/ui/ExpirationHomeScreen';
import { MonthlyAnalyticsScreen } from '../../features/analytics/ui/MonthlyAnalyticsScreen';
import { Icon, IconName } from '../../shared/components/Icon';
import { colors } from '../../shared/theme';
import { MainTabParamList } from './types';

const Tab = createBottomTabNavigator<MainTabParamList>();
const isIOS = Platform.OS === 'ios';
const iconSize = isIOS ? 23 : 21;

const icons: Record<keyof MainTabParamList, IconName> = {
  HomeTab: 'home',
  LogsTab: 'logs',
  ExpirationTab: 'calendar',
  AnalyticsTab: 'chart',
};

export const MainTabs = () => (
  <Tab.Navigator
    screenOptions={({ route }) => ({
      headerShown: false,
      tabBarActiveTintColor: colors.olive,
      tabBarInactiveTintColor: colors.muted,
      tabBarLabelStyle: styles.label,
      tabBarStyle: styles.bar,
      tabBarItemStyle: styles.item,
      tabBarIcon: ({ focused, color }) => (
        <View style={[styles.icon, focused && styles.active]}>
          <Icon name={icons[route.name]} color={color} size={iconSize} />
        </View>
      ),
    })}
  >
    <Tab.Screen name="HomeTab" component={GarageHomeScreen} options={{ title: 'ホーム' }} />
    <Tab.Screen name="LogsTab" component={LogsHomeScreen} options={{ title: '記録' }} />
    <Tab.Screen name="ExpirationTab" component={ExpirationHomeScreen} options={{ title: '期限' }} />
    <Tab.Screen name="AnalyticsTab" component={MonthlyAnalyticsScreen} options={{ title: '分析' }} />
  </Tab.Navigator>
);

const styles = StyleSheet.create({
  bar: { backgroundColor: colors.surface, borderTopColor: colors.line },
  item: { paddingVertical: 3 },
  label: { fontSize: isIOS ? 13 : 11, fontWeight: '700' },
  icon: { width: 42, height: iconSize + 4, alignItems: 'center', justifyContent: 'center', borderRadius: 10 },
  active: { backgroundColor: colors.soft },
});
