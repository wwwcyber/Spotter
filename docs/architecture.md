# Architecture

## Build model

- `src/shell.html` holds the markup and CSS. The files in `src/js/*.js` are joined in filename order inside one `{ }` block, so they share one scope. `build.py` writes the result to `alpha/index.html`.
- There is no framework. `render()` (`08-render-setup.js`) redraws the current view `V` into `#app`.
- Clicks go through one delegated handler keyed by `data-a` and `data-v`, and inputs through `onField` keyed by `data-f`, both in `13-events.js`. Several modules get first refusal: `wkClick`, `hvClick`, `nutClick`, `calClick`, `wwClick`, `bodyClick`, `posClick`, `coachClick` and `trClick`.
- The channel is read from `location.pathname` in `01-core.js`:
  - `isAlpha`: the path has `/alpha/`.
  - `isBeta`: alpha or `/beta/`.
  - Anything else (`/dev/`, or the artifact) gets everything on.
- Theme classes on `<html>`:
  - `pos`, `ext`, `nut`, `bod` and `prg` mark the current view.
  - `devth` is set when `!isBeta`.
  - `alth` is set when `isAlpha`.
  - The `#devtag` badge shows ALPHA or DEV.
- Service worker: each channel has its own `sw.js` and cache name, `spotter-<channel>-<timestamp>`.

## State `S` and local storage

The whole state lives in one object, `S`, saved as JSON under the channel's key by `saveLocal()`, debounced by 300 ms.

| Channel | Key |
|---|---|
| alpha | `spotter.alpha` |
| dev | `spotter.dev` |
| beta | `spotter.beta` |
| main and the artifact | `plates.v1` |

Fields of `S`, from the defaults in `00-data.js`, the code, and the backup's contents:
- `units` (`lb`/`kg`), `rest` (seconds), `custom` (custom exercises), `routines`, `workouts` (finished workouts), `active` (the workout in progress).
- `mv`: migration version (`migrate()` in `00-data.js`, currently 12).
- `meso`: mesocycle state for the coach.
- `freq`: workouts per week, which sets the Week page's workout target.
- `dismissed`, `ob` (onboarding done), `nu` (new user) [guess], `mode` (`w` workouts, `n` nutrition, `b` both).
- `bw` and `bwu`: bodyweight and its unit.
- `pos`: posture data `{sess, level, holds, checks}`.
- `nut`: nutrition settings. Notable fields:
  - `plan`: `seth`, `cal` or `ww`.
  - `on`, `set`, `diet`, `alg` (allergies).
  - `chol`: cholesterol mode, with `sfm`, `sfp` and `sfs` for the sat-fat settings [guess on each meaning].
  - `lists`: per-food Free/Counted overrides.
  - `sq`: square-cost overrides. `bank` is the weekly squares and `start` the bank start.
  - `hide`, `qb` (the two quick buttons), `swig`, `shakeG`, `pr` (protein target).
  - `cal`: calorie settings. `ww`, `wl` and `wp` are WW-style settings [guess on each].
  - `fr2`: the one-time fruit migration flag.
- `nlog`: food log keyed `YYYY-MM-DD`.
- `wlog`: weigh-ins keyed by date.
- `body`: `{scans, marks, cal, enc}`.
  - `scans`: DEXA rows. `marks`: surgeries and other markers placed relative to scans. `cal`: bank calibration.
  - When locked with a passphrase, the scans, marks and calibration are AES-GCM-encrypted (`crypto.subtle`) into `enc = {s, i, c}` and the plain arrays are dropped. `BKEY` holds the key in memory. The exact key-derivation details are [guess].
- `sleep`: `{recs: {'YYYY-MM-DD': {bed:'HH:MM', len:hours, src:'manual'|'imported', at}}, cfg: {on, sl, b0, b1, dg}}`.
  - Records are keyed by the morning you wake up.
  - `cfg` holds the sleep-length target, the bedtime window and the daily-goal days. Defaults are in `SLD` (`12b-week.js`).
- `hvmap`: maps Hevy exercise names to Spotter exercise ids.
- `lastBackup`, `h9cloud` [guess: a cloud-migration flag].

## Cloud sync (artifact only)

- When the app runs as a Claude artifact, `01-core.js` uses `claude.use('db')` and `claude.use('user')` to sync to the collection `data/users/<id>`. On GitHub Pages there is no cloud, and data stays on the device.
- `put(key, data)` queues one document per key, and `flush` writes it.
- Document keys:
  - `meta`: settings, routines, `meso`, `freq`, `mode` and similar.
  - `posture`, `active`, `w-<workoutId>`, `body`, `nut`, `wlog`, `sleep`.
  - `nl-<YYYY-MM>`: the food log, one document per month.
- On load, cloud data replaces local fields when it exists. Otherwise, local data is pushed up.

## Backup and restore (`08-render-setup.js`)

- `buildBackup()` writes `{app:'spotter', v:BKV (3), at, units, rest, custom, routines, workouts, pos, body, meso, freq, dismissed, ob, nu, mode, bw, bwu, nut, nlog, wlog, hvmap, sleep}`.
- `saveBackup()` saves a file named `spotter-backup-YYYY-MM-DD.json`. It uses the Web Share API with a file where available, and falls back to a download link. Inside the Claude artifact the download fallback does nothing.
- `restoreFrom()` shows a summary (`bkSum`), then offers two choices:
  - `bkReplace`: the backup replaces everything.
  - `bkMerge`: workouts, custom exercises, scans, marks and food-log days are joined by id or date, and existing data wins where both have a record.
- `bkNag` reminds the user to back up.
- The purpose is moving data between channels and into the future native app.

## Hevy (`11b-hevy.js`, `11c-hevyout.js`)

- Import reads Hevy's "Export Workouts" CSV (`csvParse`, `hvRead`).
  - `hvMatch` and `hvSuggest` map exercise names to the library, and the user confirms on a mapping screen (`hvMapDraw`).
  - Mappings are saved in `S.hvmap`.
  - `hvApply` builds the workouts, including warm-up, drop and failure set types.
- Export (`hvoCsv`) writes the same CSV columns, so the data can go back to Hevy.
- `HVOK=true`, so this works in every channel. The file header still says "dev only"; the code wins.

## Body scans (`12-body.js`)

- `bImport` reads BodySpec DEXA PDFs, extracting the text with `pdfText` and the history table with `parseDexa`. Manual entry uses `bfOpen`.
- The scan timeline is drawn by `bTimeline`. Surgery and recovery marks are placed between scans (`bmOpen`, `bNearGap`).
- Bank calibration (`bCal`, `bCalCard`, dev only) estimates the square bank from the change in lean and fat mass between scans, skipping recovery gaps.
- `calBW()` (`10b-calories.js`) and WW style (`dxWt`, `10d-ww.js`) can use the latest DEXA weight in place of weigh-ins.

## Week page and sleep (`12b-week.js`)

- The week runs Sunday to Saturday (`sunOf`). `wkEval(sun, final)` scores the meters:
  - workouts (target from `S.freq`)
  - sleep length and bedtime
  - protein (`pTgt`)
  - fruit and vegetables: 8 per day
  - saturated fat: shown only with `chol` on
  - square bank: shown only in Seth's plan
- Pace is the share of days elapsed times the target. Each meter reads Ahead, On pace or Behind.
- `wkStreak` and `wkPerfects` count good weeks. `wkBadge` updates the top-bar pill `#wkb`.
- `sleepFlag()` gives 1 after under 6 hours of sleep, or 1.5 hours under target, and 2 after under 5 hours. `plan()` in `05-coach.js` reads it: level 1 blocks increases, and level 2 also removes a set. Deload weeks are exempt.

## Native Android app (started 2026-12-11)

- Capacitor (a wrapper that packages a web app as a native Android app), in `native/`. Details in `native/README.md`.
- Gradle flavors make "Spotter App Dev" (from `dev/`, the one Seth installs; Seth chose dev as the base) and "Spotter App Alpha" (from `alpha/`). Only Dev is built in CI now (Seth, 2026-12-11); the alpha flavor stays in Gradle.
- The page reads its channel from `window.SPOTTER_CH`, which `native/prep.py` writes; `isNative` (`01-core.js`) is true only inside the app.
- Its storage is separate from the web version, so backup and restore (merge or replace) is the way to move data in. Backup files go out through the Android share sheet (`natSaveBackup`, `12c-health.js`).
- Health Connect (Android's health data store; Sleep as Android and Google Health write to it) in `12c-health.js`, read-only. Sleep: last 30 days (90 on first connect), one record per wake-up morning, the longest session ending that day; `len` = asleep time (awake stages left out), `bed` = session start; `src:'imported'`, `from` = the writing app's package. `S.sleep.cfg.hrole` ranks the apps that write sleep (first, backup, off; default Google Health first, others backup); imported nights from an app switched off are removed. Nights entered by hand are never overwritten; the sleep card shows what Health Connect has for such a night (`hcNightNote`, Use it). Weight fills empty `S.wlog` days (earliest reading). Steps (daily sums via `queryAggregated`) and resting heart rate are read fresh into `HCD` and shown as Week rows (`hcRows`), not stored. `S.sleep.hcl` = last import. Backups in the app: Save to phone uses Android's save dialog through the local `SaveFile` plugin (`SaveFilePlugin.java`, registered in `MainActivity`); Share backup uses the share sheet.
- CI (`.github/workflows/android.yml`) builds both APKs on each push that changes `dev/index.html`, `alpha/index.html` or `native/`. Signing: the repo secret `SPOTTER_DEBUG_KEYSTORE` if set, otherwise a key kept in the Actions cache.
- A green APP tag (`#nattag`) beside the channel tag marks the app.
