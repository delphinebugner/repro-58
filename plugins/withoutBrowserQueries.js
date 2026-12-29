// Simulates an Android 11+ device where the app cannot see any browser through
// package visibility (seen in production on a Galaxy S22, Android 13, after a
// reboot): queryIntentActivities returns no browser, but startActivity still
// reaches one.
//
// Browser <queries> reach the merged AndroidManifest.xml from two places:
// - Expo's app template: <intent> VIEW + BROWSABLE + https, in the app manifest;
// - library manifests: expo-web-browser declares an <intent> for
//   android.support.customtabs.action.CustomTabsService.
//
// The plugin replaces the app's own <queries> with a single
// <queries tools:node="removeAll" />. That manifest merger marker drops every
// <queries> element, the libraries' included, from the merged manifest.
const { withAndroidManifest } = require('expo/config-plugins');

module.exports = function withoutBrowserQueries(config) {
  return withAndroidManifest(config, (config) => {
    const manifest = config.modResults.manifest;
    // The tools: markers need the namespace on <manifest>.
    manifest.$['xmlns:tools'] = 'http://schemas.android.com/tools';
    manifest.queries = [{ $: { 'tools:node': 'removeAll' } }];
    return config;
  });
};
