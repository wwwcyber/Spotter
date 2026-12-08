# My version source

`dev/index.html` is built from these files. Edit here, then run `python3 build.py` from the repo root.

- `shell.html` — page markup and CSS; the script goes where `<!--APP-->` is.
- `js/` — joined in filename order inside one `{ }` block, so they share one scope.
  00 data · 01 core (state, storage, sync) · 02 workout · 03 progress · 04 posture · 05 coach, body map, calendar, notes, how-to · 06 mobility, levels · 07 weekly sets, swaps · 08 render, finish, backup, first-run setup · 09 food data · 10 nutrition · 10b calorie tracking · 10c vegetables and trends · 10d WW style (dev only) · 11 modes, settings, reset · 12 body scans · 13 events and start-up

`build.py` refuses to build if two files declare the same top-level name, or if the script has a syntax error.
The main link (`index.html` at the repo root) is the version shared with friends and is not built from here.

`beta/` is the shareable copy of my version (wwwcyber.github.io/Spotter/beta/). It only changes when `python3 release.py` is run after a build, so day-to-day work in `dev/` doesn't reach the people using it. It saves under its own storage key (`spotter.beta`), separate from `dev/` and the main link.
