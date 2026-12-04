import { useEffect, useState } from 'react';
import * as SplashScreen from 'expo-splash-screen';
import { AppState } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { RootNavigator } from './src/app/navigation/RootNavigator';
import { bootstrapApp } from './src/app/bootstrap';
import { useSettingsStore } from './src/app/store/useSettingsStore';

void SplashScreen.preventAutoHideAsync().catch((error) => {
  console.error('Failed to keep the splash screen visible:', error);
});

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    // App起動時の初期化（DB/通知/通知同期）
    let appIsReady = false;
    const showApp = () => {
      if (appIsReady) return;
      appIsReady = true;
      setIsReady(true);
      void SplashScreen.hideAsync().catch((error) => {
        console.error('Failed to hide the splash screen:', error);
      });
    };

    const initialize = async () => {
      try {
        await bootstrapApp(showApp);
      } catch (error) {
        console.error('Failed to initialize GarageNote:', error);
        showApp();
      }
    };

    void initialize();
  }, []);

  useEffect(() => {
    if (!isReady) return;
    const subscription = AppState.addEventListener('change', (state) => {
      if (state === 'active') {
        void useSettingsStore.getState().refreshPermissionStatus().catch((error) => {
          console.error('Failed to refresh notification permissions:', error);
        });
      }
    });
    return () => subscription.remove();
  }, [isReady]);

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      {isReady && <RootNavigator />}
    </GestureHandlerRootView>
  );
}
