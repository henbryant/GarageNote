import { isRunningInExpoGo } from 'expo';
import Constants from 'expo-constants';
import { Platform } from 'react-native';

export const monitoringAvailable = (
  (Platform.OS === 'ios' || Platform.OS === 'android')
  && !isRunningInExpoGo()
  && Constants.expoConfig?.extra?.firebaseMonitoring === true
);

export const testCrashAvailable = monitoringAvailable && Constants.expoConfig?.extra?.firebaseTestCrash === true;

// Expo GoとFirebaseなしのビルドではネイティブモジュールを読み込まない。
const loadAnalytics = () => require('@react-native-firebase/analytics') as typeof import('@react-native-firebase/analytics');
const loadCrashlytics = () => require('@react-native-firebase/crashlytics') as typeof import('@react-native-firebase/crashlytics');

export const discardPendingCrashReports = async () => {
  const { deleteUnsentReports, getCrashlytics } = loadCrashlytics();
  await deleteUnsentReports(getCrashlytics());
};

export const applyMonitoringPreference = async (allowed: boolean, resetAnalytics = false) => {
  const results = await Promise.allSettled([
    (async () => {
      const { getAnalytics, setAnalyticsCollectionEnabled, resetAnalyticsData } = loadAnalytics();
      const analytics = getAnalytics();
      await setAnalyticsCollectionEnabled(analytics, allowed);
      if (resetAnalytics) await resetAnalyticsData(analytics);
    })(),
    (async () => {
      const { getCrashlytics, setCrashlyticsCollectionEnabled } = loadCrashlytics();
      await setCrashlyticsCollectionEnabled(getCrashlytics(), allowed);
      if (!allowed) await discardPendingCrashReports();
    })(),
  ]);

  const failure = results.find((result) => result.status === 'rejected');
  if (failure) throw failure.reason;
};

export const triggerTestCrash = () => {
  const { crash, getCrashlytics } = loadCrashlytics();
  crash(getCrashlytics());
};
