# My version source

`alpha/index.html` is built from these files. Edit here, then run `python3 build.py` from the repo root.

- `shell.html` — page markup and CSS; the script goes where `<!--APP-->` is.
- `js/` — joined in filename order inside one `{ }` block, so they share one scope.
  00 data · 01 core (state, storage, sync) · 02 workout · 03 progress · 04 posture · 05 coach, body map, calendar, notes, how-to · 06 mobility, levels · 07 weekly sets, swaps · 08 render, finish, backup, first-run setup · 09 food data · 10 nutrition · 10b calorie tracking · 10c vegetables and trends · 10d WW style (dev only) · 11 modes, settings, reset · 12 body scans · 12b sleep and the Week page · 13 events and start-up

`build.py` refuses to build if two files declare the same top-level name, or if the script has a syntax error.
The main link (`index.html` at the repo root) is the version shared with friends and is not built from here.

**Three links, one file.** The built file reads its mode from the page path:

- `alpha/` (wwwcyber.github.io/Spotter/alpha/) is where all work happens. `build.py` rewrites it every time. It runs the shared build (dev-only features off) and shows an ALPHA badge. Storage key `spotter.alpha`.
- `dev/` is the personal build (everything on, DEV badge, key `spotter.dev`).
- `beta/` is the shareable build (key `spotter.beta`).

`python3 release.py dev|beta|both` copies the current alpha build to dev/ and/or beta/. They only change when it is run. "Add these changes to dev and beta" = `release.py both`. It is all-or-nothing: whatever is in alpha at that moment ships.

**Dev-only features** are gated with `!isBeta` (`isBeta` is true on alpha and beta). Dev-only foods are listed in `FD_DEV_ONLY` in `09-food-data.js`, with the shared wording of renamed foods in `FD_SHARED`. Because they live in the same file, a release can't overwrite them. They can only be previewed in alpha by running the build under a /dev/ path (see tests) or after releasing to dev.
