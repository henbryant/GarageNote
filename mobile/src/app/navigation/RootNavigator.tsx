import { DefaultTheme, NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { CarNewsArticleScreen } from '../../features/dashboard/ui/CarNewsArticleScreen';
import { SettingsHomeScreen } from '../../features/settings/ui/SettingsHomeScreen';
import { VehicleNotesScreen } from '../../features/vehicle/ui/VehicleNotesScreen';
import { VehicleFormScreen } from '../../features/vehicle/ui/VehicleFormScreen';
import { colors } from '../../shared/theme';
import { MainTabs } from './MainTabs';
import { RootStackParamList } from './types';
import { RecordImportScreen } from '../../features/recordImport/ui/RecordImportScreen';
import { FuelLogCreateScreen } from '../../features/fuel/ui/FuelLogCreateScreen';
import { FuelLogDetailScreen } from '../../features/fuel/ui/FuelLogDetailScreen';
import { FuelLogEditScreen } from '../../features/fuel/ui/FuelLogEditScreen';
import { MaintenanceLogCreateScreen } from '../../features/maintenance/ui/MaintenanceLogCreateScreen';
import { MaintenanceLogDetailScreen } from '../../features/maintenance/ui/MaintenanceLogDetailScreen';
import { MaintenanceLogEditScreen } from '../../features/maintenance/ui/MaintenanceLogEditScreen';
import { ExpirationEditScreen } from '../../features/expiration/ui/ExpirationEditScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

const theme = {
  ...DefaultTheme,
  colors: {
    ...DefaultTheme.colors,
    background: colors.background,
    card: colors.surface,
    text: colors.ink,
    border: colors.line,
    primary: colors.olive,
  },
};

export const RootNavigator = () => {
  return (
    <NavigationContainer theme={theme}>
      <Stack.Navigator
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerTintColor: colors.ink,
          headerTitleStyle: { fontWeight: '700' },
          headerShadowVisible: false,
          headerBackButtonDisplayMode: 'minimal',
        }}
      >
        <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
        <Stack.Screen name="Settings" component={SettingsHomeScreen} options={{ title: '設定' }} />
        <Stack.Screen name="CarNewsArticle" component={CarNewsArticleScreen} options={{ title: 'Car Watch' }} />
        <Stack.Screen name="VehicleNotes" component={VehicleNotesScreen} options={{ title: '車両資料' }} />
        <Stack.Screen
          name="VehicleForm"
          component={VehicleFormScreen}
          options={({ route }) => ({ title: route.params?.id ? '車両資料を編集' : '車両資料を追加' })}
        />
        <Stack.Screen name="RecordImport" component={RecordImportScreen} options={{ title: '記録の取り込み' }} />
        <Stack.Screen name="FuelLogDetail" component={FuelLogDetailScreen} options={{ title: '給油詳細' }} />
        <Stack.Screen name="FuelLogCreate" component={FuelLogCreateScreen} options={{ title: '給油を追加' }} />
        <Stack.Screen name="FuelLogEdit" component={FuelLogEditScreen} options={{ title: '給油を編集' }} />
        <Stack.Screen name="MaintenanceLogDetail" component={MaintenanceLogDetailScreen} options={{ title: '整備詳細' }} />
        <Stack.Screen
          name="MaintenanceLogCreate"
          component={MaintenanceLogCreateScreen}
          options={{ title: '整備を追加' }}
        />
        <Stack.Screen
          name="MaintenanceLogEdit"
          component={MaintenanceLogEditScreen}
          options={{ title: '整備を編集' }}
        />
        <Stack.Screen name="ExpirationEdit" component={ExpirationEditScreen} options={{ title: '期限を編集' }} />
      </Stack.Navigator>
    </NavigationContainer>
  );
};
