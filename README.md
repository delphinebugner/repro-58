# repro-58: expo-web-browser refuses to open a URL when no browser is visible to the app (Android)

> **This branch applies the proposed fix** (patch-package + buildFromSource): `openAuthSessionAsync`
> now opens a Chrome Custom Tab instead of failing with `ERR_NO_MATCHING_ACTIVITY`.
>
> - [`patches/expo-web-browser+58.1.0.patch`](patches/expo-web-browser+58.1.0.patch): when
>   `canResolveIntent` is false, `openBrowserAsync` launches the Custom Tab anyway, and throws
>   `NoMatchingActivityException` only when `startActivity` itself finds no activity
>   (`ActivityNotFoundException`). `npm install` applies it through the `postinstall` script.
> - `package.json` sets `expo.autolinking.android.buildFromSource: ["expo-web-browser"]`: Expo links
>   expo-web-browser as a prebuilt AAR by default, which would ignore the patched sources.
>
> The unpatched repro is on [`main`](https://github.com/delphinebugner/repro-58/tree/main).

Minimal Expo SDK 58 app (`expo` 58.1.x, `expo-web-browser` 58.1.0) reproducing an Android bug in `expo-web-browser`.

## The bug

On Android, `WebBrowser.openBrowserAsync` (and `openAuthSessionAsync`, which calls it) first asks
`PackageManager.queryIntentActivities` for a browser that can handle the Custom Tabs intent. When that
returns nothing, it throws `NoMatchingActivityException`:

```
ERR_NO_MATCHING_ACTIVITY: No matching browser activity found
```

Since Android 11, `queryIntentActivities` only returns packages visible to the calling app
([package visibility](https://developer.android.com/training/package-visibility)), but `startActivity`
is not filtered by package visibility. So when the app cannot see any browser, expo-web-browser refuses
to open a URL that `Linking.openURL` opens fine.

In production we hit this on a Samsung Galaxy S22 (Android 13) whose package visibility state broke after
a reboot: the app's `<queries>` were in its manifest, but no browser was visible to it.

## How the repro simulates it

The config plugin [`plugins/withoutBrowserQueries.js`](plugins/withoutBrowserQueries.js) removes every
`<queries>` entry from the merged `AndroidManifest.xml` with the manifest merger marker
`<queries tools:node="removeAll" />`. That covers Expo's app template entry (`VIEW` + `BROWSABLE` +
`https`) and the library ones, including expo-web-browser's `CustomTabsService` intent. The app then
cannot see any browser, like the affected device.

## Run it

Use an Android 11+ (API 30+) emulator or device with Chrome installed.

```sh
npm install
npx expo prebuild -p android --clean
npx expo run:android
```

Then tap the two buttons:

| Button | Calls | Result |
| --- | --- | --- |
| `openAuthSessionAsync` | `WebBrowser.openAuthSessionAsync('https://expo.dev', 'myapp://redirect')` | `ERR_NO_MATCHING_ACTIVITY: ... No matching browser activity found`, no browser opens |
| `Linking.openURL` | `Linking.openURL('https://expo.dev')` | Chrome opens expo.dev |

To check that the app cannot see Chrome, run this right after a fresh install:

```sh
adb shell dumpsys package queries
```

`com.delphinebugner.repro58` must not be listed as able to see `com.android.chrome`. If Chrome has ever
launched the app (for example through the `myapp://` redirect), Android lets the app see Chrome from
then on; reinstall the app to reset that.
