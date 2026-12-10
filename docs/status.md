# Status (2026-12-10)

## What each channel contains

### alpha
`alpha/` is built from the newest `src/`. It has everything below. On top of that, it has the alpha-only palette (`alth` class, commits 503c8ca–09114e1):

| Tabs | Palette |
|---|---|
| Workout, Body, Extras (including Posture) | Deep olive, with crimson `#a8222b` and oxblood `#4a1013`; olive accent |
| Progress | Burgundy, with powder blue `#9cc8ec`; dusty-rose accent |
| Food | Copper `#f08a4b`, with a lilac accent |

The ALPHA tag is blue.

### dev
Last release: 33e9add. dev has the same features as alpha except the alpha palette code, which would have no visible effect in dev anyway.
- Features:
  - Week page with the top-bar pill (placed before the logo)
  - sleep tracking
  - coach sleep hook
  - High sat fat badge
  - tomato juice as a vegetable
  - Power Up Protein Mix
  - all dev-only features (see AGENTS.md)
- Palette: **Dusk Garden** (`devth` class):

  | Tabs | Main color | Accent |
  |---|---|---|
  | Workout, Progress, Body | Copper `#f08a4b` | Lilac `#c9a7ff` |
  | Posture | Rose `#f0609f` | Silver |
  | Extras | Malachite `#34c46e` | Rose |
  | Food | Orchid `#d86bd8` | Tangerine |

  The DEV tag is lilac. The mannequin is lilac (`--mq`).
- The Claude artifact mirror is at version 1796882033-03c3.

### beta
Last release: 26b4e6a. Same features as dev, without the dev-only ones and without the `--mq` mannequin variable (no visible difference).
- Defaults to calorie tracking.
- Palette: **Emerald Coast**, the default CSS:

  | Tabs | Main color | Accent |
  |---|---|---|
  | Workout, Progress, Body | Emerald `#5cc196` | Coral `#f08a68` |
  | Posture | Plum `#a24a8e` | Amber-orange |
  | Extras | Teal `#25b5c4` | Light aqua |
  | Food | Indigo `#8b97ff` | Coral |

  No tag.

### main
- Root `index.html`, last changed a96d492 on 2026-12-08. It's the friend's workout-only build, with no nutrition, and uses storage key `plates.v1`.
- Frozen.

## Palettes tried in dev, for reference

All are shown in chat previews, not stored in the repo:
- **Applied, then replaced:** Citrine (Emerald Coast with a gold accent); Harbor (ocean, periwinkle, sea green and cobalt with tangerine); Dusk (copper, rose, violet and ocean).
- **Previewed only:**
  - Sapphire Flame
  - Amethyst Hour
  - Crown Jewels (ruby, amethyst, citrine, sapphire)
  - Prism (cobalt, magenta, turquoise, gold)
  - Garnet and Jade, and Tanzanite and Ruby (both for Progress and Body)

## Known bugs

- At about a 390 px screen width, the Week pill covers the end of long titles. This was seen on "Workout" in alpha, and likely affects every channel [guess].
- In alpha, the deep crimson is hard to read when used as text, such as the active sub-tab label and the selected chip.
- In dev, the Remaining card's square-bank bars still use the old colors, coral and lavender, from the hard-coded bank colors in `10-nutrition.js`.
- Inside the Claude artifact, the backup file's download fallback does nothing. The artifact needs the `downloads` capability. The Share sheet still works.
- The dev and alpha palettes are untested in light mode.

## Half-finished

- Dev Progress and Body have no colors of their own yet; they use Workout's copper. Seth was choosing between options.
- The alpha palette is gated by `isAlpha`. Releasing alpha to beta won't change beta's look unless the gate is widened to include beta.
- `vegCard` in `10c-insights.js` is dead code.
- The header comment in `11b-hevy.js` says "dev only", but the feature is enabled everywhere (`HVOK=true`).

## Conflicts noted (the repo wins)

- An older note says the dev palette is "ocean and tangerine". The repo has Dusk Garden.
- `src/README.md` describes `release.py` as the whole promotion flow. AGENTS.md now limits it: "add X" moves only X.

## Next tasks, in order

0. **File size.** No source file is over 800 lines; the largest is `10-nutrition.js` at 306 lines. But it's 58 KB of long lines and would pass 800 lines if formatted normally. A proposed split, which isn't required:
   - `10-nutrition.js`: state, lists, `SQ0`, bank, Today view.
   - `10a-addfood.js`: `nf*`, `na*` and the quick buttons `qb*`.
   - `10e-satfat.js`: the `sf*` functions.

   Don't split until Seth asks.
1. Fix the Week pill overlapping titles on narrow screens (`src/shell.html` `.wkb` and `.top`).
2. Use a brighter red for text on the alpha olive tabs, keeping the deep crimson for fills.
3. Pick dev colors for Progress and Body. Candidates: violet, ocean, garnet, jade, tanzanite, ruby.
4. Match the dev Remaining-card bar colors to the Food palette.
5. Build a way to promote one change without shipping all of alpha. Options are per-feature flags, or a patch script that applies one commit's built changes.
6. Check light mode for the dev and alpha palettes.
7. Decide whether the alpha palette goes to beta, and widen the `alth` gate if so.
8. Remove `vegCard`, and fix the comment in `11b-hevy.js`.
9. Capacitor build "Spotter App Dev", with Health Connect sleep import.
10. Extras suggested earlier that Seth hasn't decided on:
    - symptom check-in
    - meds and supplements checklist
    - skincare runner
    - labs tracker
    - a Today screen
    - throat and nose care
