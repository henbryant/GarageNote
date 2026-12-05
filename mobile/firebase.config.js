const { existsSync } = require('node:fs');
const { resolve } = require('node:path');

const iosServicesFile = process.env.GOOGLE_SERVICE_INFO_PLIST || './GoogleService-Info.plist';
const androidServicesFile = process.env.GOOGLE_SERVICES_JSON || './google-services.json';
const enabled = [iosServicesFile, androidServicesFile].every((file) => existsSync(resolve(__dirname, file)));

if (process.env.GARAGENOTE_ENABLE_FIREBASE === '1' && !enabled) {
  throw new Error('Firebase monitoring requires both GoogleService-Info.plist and google-services.json.');
}

module.exports = { enabled, iosServicesFile, androidServicesFile };
