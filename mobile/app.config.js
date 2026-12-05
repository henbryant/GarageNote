const firebase = require('./firebase.config');

module.exports = ({ config }) => {
  if (!firebase.enabled) return config;

  return {
    ...config,
    ios: {
      ...config.ios,
      googleServicesFile: firebase.iosServicesFile,
      infoPlist: {
        ...config.ios?.infoPlist,
        FIREBASE_ANALYTICS_COLLECTION_ENABLED: false,
        FirebaseCrashlyticsCollectionEnabled: false,
      },
    },
    android: {
      ...config.android,
      googleServicesFile: firebase.androidServicesFile,
      blockedPermissions: [
        ...(config.android?.blockedPermissions ?? []),
        'com.google.android.gms.permission.AD_ID',
      ],
    },
    plugins: [
      ...(config.plugins ?? []),
      '@react-native-firebase/app',
      ['@react-native-firebase/analytics', { ios: { withoutAdIdSupport: true } }],
      '@react-native-firebase/crashlytics',
      ['expo-build-properties', { ios: { useFrameworks: 'dynamic' } }],
    ],
    extra: {
      ...config.extra,
      firebaseMonitoring: true,
      firebaseTestCrash: process.env.GARAGENOTE_FIREBASE_TEST_CRASH === '1',
    },
  };
};
