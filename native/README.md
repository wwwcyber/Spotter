# Spotter native Android app (Capacitor)

Capacitor wraps the built web page in an Android app. One project makes one app per channel (Gradle flavors):

| Flavor | App name | Package | Web build packaged |
|---|---|---|---|
| alpha | Spotter App Alpha | `io.github.wwwcyber.spotter.alpha` | `alpha/index.html` |
| dev | Spotter App Dev | `io.github.wwwcyber.spotter.dev` | `dev/index.html` (not built yet) |

The two can sit on the phone side by side. Each has its own storage, separate from the web links, so data moves in with Settings → backup file → restore (merge or replace).

## What the app adds over the web page

- `window.SPOTTER_CH` tells the page its channel (the path is just `/` inside the app). `01-core.js` reads it; `isNative` is true in the app.
- Sleep from Health Connect (`src/js/12c-health.js`, plugin `@capgo/capacitor-health`): a Health Connect card under "Log sleep" on the Week page. Only sleep read access is requested; the manifest removes every other health permission the plugin declares. Imported nights are `src:'imported'`; nights entered by hand are never overwritten. It imports on start and whenever the app comes back to the front (at most every 20 minutes).
- Backup files go through `@capacitor/filesystem` and `@capacitor/share` (the Android share sheet), since the WebView has no download or Web Share.
- No service worker in the app; the page ships inside the APK.
- `viewport-fit=cover` is dropped by `prep.py`, so the page sits between the status bar and the gesture bar.

## Building

CI does it: `.github/workflows/android-alpha.yml` runs on every push to `main` that changes `alpha/index.html` or `native/`, and on demand (Actions → "Android app (alpha)" → Run workflow). The APK is under Artifacts on the run's page.

By hand (needs Node 22+, JDK 21 and the Android SDK):

```
python3 build.py                 # alpha web build
python3 native/prep.py alpha     # copy it into native/www
cd native && npm ci && npx cap sync android
cd android && ./gradlew assembleAlphaDebug
```

Signing: Android installs an update only when it is signed with the same key as the installed app. CI uses the repository secret `SPOTTER_DEBUG_KEYSTORE` (base64 of a debug keystore) when it exists, and otherwise keeps the key from its first run in the Actions cache. A cache unused for 7 days is dropped; the next APK then needs the old app uninstalled first (back up first).

Icons and splash images come from the web icons: `python3 -I native/icons.py . native/android/app/src/main/res` (needs Pillow).

Versions: Capacitor 8.3.8 (Capacitor 9's command-line tool needs Node 24). minSdk 26 (Health Connect's minimum).
