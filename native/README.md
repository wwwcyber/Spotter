# Spotter native Android app (Capacitor)

Capacitor wraps the built web page in an Android app. One project makes one app per channel (Gradle flavors):

| Flavor | App name | Package | Web build packaged |
|---|---|---|---|
| alpha | Spotter App Alpha | `io.github.wwwcyber.spotter.alpha` | `alpha/index.html` (not built in CI since 2026-12-11) |
| dev | Spotter App Dev | `io.github.wwwcyber.spotter.dev` | `dev/index.html` (the one Seth installs) |

The two can sit on the phone side by side. Each has its own storage, separate from the web links, so data moves in with Settings → backup file → restore (merge or replace).

## What the app adds over the web page

- A green APP tag beside the channel tag in the top bar marks the app (`#nattag`).
- `window.SPOTTER_CH` tells the page its channel (the path is just `/` inside the app). `01-core.js` reads it; `isNative` is true in the app.
- Health Connect (`src/js/12c-health.js`, plugin `@capgo/capacitor-health`): a Health Connect card under "Log sleep" on the Week page, and the Health page (`src/js/12d-hpage.js`, the Health chip on the Body tab). Reads sleep with stages, weight, steps, distance, floors, heart rate, resting heart rate, HRV, blood oxygen, blood pressure, glucose and mindfulness, plus history past 30 days and background reads (`HealthBgPlugin.java`, since the plugin can't ask for that one). The manifest removes every write permission and every other read the plugin declares. Imported nights are `src:'imported'`; nights entered by hand are never overwritten. It imports on start and whenever the app comes back to the front (at most every 20 minutes).
- Backup files go through `@capacitor/filesystem` and `@capacitor/share` (the Android share sheet), since the WebView has no download or Web Share.
- No service worker in the app; the page ships inside the APK.
- `viewport-fit=cover` is dropped by `prep.py`, so the page sits between the status bar and the gesture bar.

## Building

CI does it: `.github/workflows/android.yml` builds both apps on every push to `main` that changes `dev/index.html`, `alpha/index.html` or `native/`, and on demand (Actions → "Android app" → Run workflow). The APKs are under Artifacts on the run's page: `spotter-app-dev-N` and `spotter-app-alpha-N`. The version code is minutes since 1970, so each build installs over the one before.

A change to the app shows up in Spotter App Dev only once it is in `dev/index.html` (release it to dev as usual, after Seth's yes).

By hand (needs Node 22+, JDK 21 and the Android SDK):

```
python3 build.py                 # alpha web build
python3 native/prep.py alpha     # copy it into native/www
cd native && npm ci && npx cap sync android
cd android && ./gradlew assembleAlphaDebug
```

Signing: Android installs an update only when it is signed with the same key as the installed app. CI writes the repository secret `SPOTTER_DEBUG_KEYSTORE` (base64 of a PKCS12 keystore, alias `androiddebugkey`, passwords `android`, made 2026-12-30) to a temp file and passes it as `-PspotterKeystore`, which `app/build.gradle` uses for the debug signing config. Without the secret each build gets a new key and needs the old app uninstalled first (the old Actions-cache step never saved a key, so builds 25–30 each had their own).

Icons and splash images come from the web icons: `python3 -I native/icons.py . native/android/app/src/main/res` (needs Pillow).
Each flavor can override them with its own channel's icons in `app/src/<flavor>/res` (same mipmap and splash files, plus `values/ic_launcher_background.xml`): `python3 -I native/icons.py alpha native/android/app/src/alpha/res` after copying the splash files from `main/res` there. Alpha has one; dev uses `main/res` (green) and should stay that way.

Versions: Capacitor 8.3.8 (Capacitor 9's command-line tool needs Node 24). minSdk 26 (Health Connect's minimum).
