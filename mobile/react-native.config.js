const { enabled } = require('./firebase.config');

module.exports = {
  dependencies: enabled ? {} : {
    '@react-native-firebase/app': { platforms: { ios: null, android: null } },
    '@react-native-firebase/analytics': { platforms: { ios: null, android: null } },
    '@react-native-firebase/crashlytics': { platforms: { ios: null, android: null } },
  },
};
