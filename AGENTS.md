---
description: Working rules and map for the Spotter repo (workout, nutrition and body-scan web app). Read first in every session.
status: active — last updated 2026-12-11
---

# Spotter

Spotter is Seth's Hevy-style workout tracker. It has an RP-style coach (Renaissance Periodization: mesocycles and reps-in-reserve), plus optional nutrition tracking, DEXA body scans, posture and mobility routines, and a weekly scoreboard with sleep tracking.
It ships as a single-file web app on GitHub Pages (`wwwcyber/Spotter`, branch `main`). A friend uses the frozen main link on an iPhone.

## Where things are

- `AGENTS.md`: this file. `CLAUDE.md` only imports it.
- `docs/architecture.md`: data model, storage keys, sync, backup, Hevy, future native app.
- `docs/decisions.md`: settled product decisions. Don't reopen them.
- `docs/status.md`: what each channel holds, known bugs, next tasks.
- `src/README.md`: older build notes. Where it disagrees with this file, this file wins.
- `src/shell.html`: page markup and all CSS, including the theme palettes. The built script is inserted at `<!--APP-->`.
- `src/js/00-data.js`: exercise library, default state `S`, `migrate()`.
- `src/js/01-core.js`: channel detection (`isAlpha`, `isBeta`, `LSK`), local save, cloud sync (`put`, `flush`), `toast`, `ask`.
- `src/js/02-workout.js`: workout, routine and active-session screens; history; exercise detail; PRs (personal records).
- `src/js/03-progress.js`: Progress screen (`vStats`), with weekly sets and the mannequin.
- `src/js/04-posture.js`: posture player and the Extras tab (Posture, Deep squat, Mobility, Voice, Eyes).
- `src/js/05-coach.js`: coach (`plan`, the sleep hook), body map `bodyMap`, calendar, notes, info sheets.
- `src/js/06-mobility.js`: mobility cards and level ladders.
- `src/js/07-slots.js`: weekly sets against landmarks (`weekLoad`, `weekStatus`) and exercise swaps.
- `src/js/08-render-setup.js`: `render()` router, theme class toggles, finishing a workout, backup and restore, first-run setup.
- `src/js/09-food-data.js`: food table `FD0`, `FD_DEV_ONLY`, `FD_SHARED`, `FD`.
- `src/js/10-nutrition.js`: Food tab, Free/Counted lists (`defList`, `listOf`), `SQ0` square costs, square bank, sat-fat card, quick buttons, Add food sheet. Also holds the `devth` theme toggle.
- `src/js/10b-calories.js`: calorie mode, weigh-ins, nutrition settings, plan picker.
- `src/js/10c-insights.js`: Trends screen and vegetable groups (`VGRP`). `vegCard` is unused.
- `src/js/10d-ww.js`: WW-style points, including the DEXA option.
- `src/js/11-modes.js`: workouts/nutrition/both mode, Settings, reset.
- `src/js/11b-hevy.js` and `src/js/11c-hevyout.js`: Hevy CSV import and export.
- `src/js/12-body.js`: Body tab: DEXA scans, PDF parsing, encryption, surgery marks, bank calibration.
- `src/js/12b-week.js`: sleep records and the Week page (`vWeek`, `wkEval`, `wkBadge`, `sleepFlag`).
- `src/js/13-events.js`: click and field dispatch (`onField`), start-up.
- `build.py`: joins `src/` into `alpha/index.html`. It refuses to build on duplicate top-level names or a syntax error. `release.py` imports its `assemble`, `top_names` and `syntax_error`.
- `release.py`: ships chosen alpha commits into `dev/` and/or `beta/` with a three-way merge (`--change`), lists what alpha has that a channel lacks (`--pending`), or copies all of `alpha/` over them (no flag). It writes files only; it never commits or pushes.
- `alpha/`, `dev/`, `beta/`: built outputs (`index.html`, `manifest.webmanifest`, `sw.js`, icon). They are committed.
- `index.html`, `manifest.webmanifest`, `sw.js` and the icons at the root: the main link. It is frozen and isn't built from `src/`.
- `README.md`: user-facing install note.

## Channels

| Channel | URL | Storage key | Purpose |
|---|---|---|---|
| alpha | wwwcyber.github.io/Spotter/alpha/ | `spotter.alpha` | All new work lands here first. Shared build with an ALPHA tag. |
| dev | …/Spotter/dev/ | `spotter.dev` | Seth's personal build, installed on his phone. Everything on, DEV tag. |
| beta | …/Spotter/beta/ | `spotter.beta` | Shareable build. No dev-only features. |
| main | …/Spotter/ | `plates.v1` | The friend's link. Frozen; changes only with Seth's explicit approval. |

URLs are case-sensitive: always `Spotter` with a capital S.

The channel comes from the page path, so one built file serves alpha, dev and beta. `isBeta` is true on both alpha and beta. Dev-only code is gated with `!isBeta`.

Promotion rules:
- Ask Seth before writing to or pushing `dev/` or `beta/`, every time.
- **"Add X to dev"** (or to beta) moves only X. Never ship all of alpha unless asked. Commit X in alpha first, then `python3 release.py dev --change <X's commits> --dry-run`, then the same without `--dry-run`. If it stops, it lists the alpha commits X builds on; tell Seth and let him choose whether those go too. Apply by hand only when the merge can't (it says so), and keep the same change in `src/`.
- **"Add these changes to dev and beta"**, or "update beta": use `--change` with those commits as well. A whole-build release (no flag) overwrites dev's own differences, so use it only when Seth asks for all of alpha. Run `release.py <target> --pending` first to show what else would come along.
- Dev is also mirrored to a Claude artifact. See Commands.

Dev-only features (gated `!isBeta`):
- Seth's plan, the default nutrition plan in dev. Beta defaults to calorie tracking and migrates `seth` to `cal`.
- Personal foods in `FD_DEV_ONLY`, `FREE_SETH`, and the hidden-food defaults `HIDE0`.
- Swig of milk and String cheese as the default quick buttons. On beta both slots start empty.
- The Eyes sub-tab in Extras.
- The Body "Bank calibration" card.
- The Seth's-plan explainer links and notes.
- The dev palette (`devth` class) and the lilac mannequin variable `--mq`.

## Conventions

- **Spelling:** American English in every channel. It's required on beta and main.
- **Palettes:** see the full list in `docs/status.md`.
  - main and beta: Emerald Coast, the default `:root` rules plus `.pos`, `.ext` and `.nut`.
  - alpha, dev and beta: a per-tab picker in Settings (`PALS`, `PCH`, `palApply` and `vPalettes` in `11-modes.js`; CSS `:root.pp.pv-<id>`). On alpha the defaults are `PAL0`; on dev and beta the default is the channel's own palette.
  - dev: Dark Amber is the default on every tab (the old Dusk Garden, `devth`, no longer has a chip).
  - Seth dislikes yellow and teal as accent colors. Each tab's big cards (`.panel`, `.npanel`, the timer ring `#gr`) need theme overrides too, not just the CSS variables.
- **Theme classes on `<html>`:** `pos`, `ext`, `nut`, `bod` (Body tab) and `prg` (Progress, `V==='stats'`), toggled in `render()`.
- **Food entries:** `[id,name,serving,group,protein,kcal,satfat,solfiber,flags]`. Ids are short and lowercase (`tjuice`, `pumix`). A square cost goes in `SQ0`, and sugar grams for WW style go in `SUG`.
- **Source files:** numbered prefixes set the concatenation order. They share one scope, so top-level names must be unique.
- **Commits:** imperative summary. End with the `Co-Authored-By` and `Claude-Session` lines the session gives.
- **Talking to Seth:** lead with the answer, refer to the assistant by model name rather than "I", ask no unneeded questions, apologize for real mistakes, and don't offer stopping points.

## Commands

- Build alpha: `python3 build.py`. This writes `alpha/index.html`, the manifest and `sw.js` with a new cache name.
- Release one change: `python3 release.py dev|beta|both --change <commit> [<commit>…|A..B] [--dry-run]`.
  - Each commit's `src/` edit is rebuilt like `build.py` builds and merged into the target's `index.html` (`git merge-file`), so the target's own lines survive. Commits go oldest first; a range takes its commits that touched `src/`. The target's `sw.js` gets a new cache name.
  - It stops, writing nothing to any target, when the change edits lines the target doesn't have, uses a top-level name the target lacks, or would leave a duplicate name or syntax error. It prints the alpha commits it needs (by `git blame`), or says the target has its own edits there. A commit the target already has is reported as `have` and skipped.
  - It checks text and syntax, not behavior. Still load the target page after a release (see Local test).
- What's pending: `python3 release.py dev|beta --pending` lists, by commit, alpha lines the target lacks, and counts lines only the target has.
- Whole-build release: `python3 release.py dev|beta|both` copies all of alpha; `--dry-run` with no other flag prints the pending list instead. See the promotion rules first.
- Deploy: `git push origin main`. GitHub Pages serves the result within a few minutes. The remote has moved to `github.com/wwwcyber/Spotter.git`.
- Local test:
  - Serve with `python3 -m http.server 8765` from a temp folder holding `alpha/`, `dev/` and `beta/` copies.
  - Drive it with Playwright. Seed `localStorage` under the channel's key using `add_init_script` with a `sessionStorage` guard.
  - App code sits inside one `{}` block, so internals aren't reachable from `page.evaluate`.
- Dev artifact mirror: publish `dev/index.html` to Claude artifact `76412585-1b94-421a-bc5f-f96a55f7a816`. This is only possible from a claude.ai session with the artifact tools.

## Done means

1. The change is in `src/`, rebuilt, and live at https://wwwcyber.github.io/Spotter/alpha/ after the push. (WebFetch can load Pages URLs; curl from the sandbox can't.)
2. The page loads, the affected screen renders, and there are no console or page errors. A Google Fonts 403 in sandboxed tests is harmless.
3. The change is committed and pushed. The reply states what was verified and what wasn't (light mode, real data).

## Rules

- Don't touch `dev/`, `beta/` or the root main files unless Seth says so for that change.
- Don't reopen settled decisions in `docs/decisions.md`. Change one only when Seth asks.
- Read only the files a task touches. Use the map above, and use the function names to grep.
- Mark anything uncertain as [guess]. When the repo and the docs disagree, the repo wins; fix the doc.
- After every task, update `docs/status.md` if channel contents, bugs or next tasks changed.

## Docs

- [docs/architecture.md](docs/architecture.md)
- [docs/decisions.md](docs/decisions.md)
- [docs/status.md](docs/status.md)
