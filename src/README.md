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

Beta only changes when `release.py` is run. Dev changes the same way, or directly when Seth sends a change straight to dev (`release.py dev --direct` checks the edit and bumps `dev/sw.js`). `python3 release.py dev --change <commit>` merges just that alpha commit into dev (or `beta`, `both`) and stops with a list of missing alpha commits if it depends on work the target lacks; `--pending` lists what alpha has that the target doesn't. With no flag it copies the whole alpha build, which also drops dev's own differences. AGENTS.md has the details.

**Dev-only features** are gated with `!isBeta` (`isBeta` is true on alpha and beta). Dev-only foods are listed in `FD_DEV_ONLY` in `09-food-data.js`, with the shared wording of renamed foods in `FD_SHARED`. Because they live in the same file, a release can't overwrite them. They can only be previewed in alpha by running the build under a /dev/ path (see tests) or after releasing to dev.
