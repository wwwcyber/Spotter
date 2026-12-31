# Status (2026-12-31)

## What each channel contains

### alpha
`alpha/` is built from the newest `src/`. It has everything below. On top of that, it has a per-tab palette picker in Settings, under Colors. It replaced the fixed `alth` palette. Dev and beta have it too (see below).
- Each of Workout, Progress, Body, Food, Extras (including Posture) and Week picks one of eight palettes. Choices are saved in `S.pal`, which is local and in cloud meta.
- The palettes are in `PALS` in `11-modes.js`; `PCH` holds the dev and beta channel-default chip (empty value = no `pv-` class, so the channel's own CSS shows); non-copper palettes set `--mq:var(--pri)` so dev's lilac mannequin doesn't leak into them, and each one's CSS is in `src/shell.html` as `:root.pp.pv-<id>` (plus `.pf-<id> .nutsh` for food sheets shown over other tabs). `palDup` hides a palette chip on a tab when its two dots equal the channel default's, because it renders pixel-identical there (dev: Dark Amber on Workout, Progress, Body, Week; beta: Coral Jade on the same tabs). To add a palette, add a `PALS` entry and its two CSS lines.

| id | Name | Main | Accent | Default for |
|---|---|---|---|---|
| `olive` | Garnet Grove | crimson `#a8222b` on olive | olive `#8ea65a` | Workout, Body, Extras, Week |
| `burg` | Bordeaux Frost | powder blue `#9cc8ec` on burgundy | dusty rose `#d07a8c` | Progress |
| `copper` | Dark Amber | copper `#f08a4b` | lilac `#c9a7ff` (also the done rows and the mannequin) | Food |
| `emer` | Coral Jade | emerald `#5cc196` | coral `#f08a68` | — |
| `lime` | Absinthe Night | lime `#b4e62a` on purple-black `#120e16` | warm beige `#d9c9b0` | — |
| `trop` | Mango Abyss | hot pink `#ff4d8d` on deep teal `#071412` | orange `#ff9f1c` (chips, Finish); pink-to-orange rest bar | — |
| `dusk` | Desert Sage | sage `#81b29a` on brown `#1a1210` | terracotta `#e07a5f` (done sets); terracotta-to-sand rest bar and timer ring | — |
| `rose` | Santa Fe (from an adenium photo) | cobalt `#5b74ff` on blue-black `#0f111b` | orange `#ff8a3d` (done-set checks, and all mannequins); blue-violet-orange rest bar, orange-to-blue timer ring | — |

The big cards of every palette except Garnet Grove and Dark Amber (`.panel`, `.npanel`) got new gradients made for the picker [guess: never seen on a phone]. Settings, History and the routine screens use the Workout palette.

The ALPHA tag is blue.

**PR beside the plate calculator; signed pull-up and chin-up weights (2026-12-31, alpha and dev web):** Seth asked for both. (1) Beside the Plate calculator chip in an active workout, `plPR`/`exPR` (`02b-plates.js`) show "PR 190 lb × 2": the heaviest working set ever logged for that exercise, most reps at that weight, today's checked sets included; nothing shows with no history. (2) Pull Up, Chin Up and any custom reps-only exercise named pull-up or chin-up (`sgn` in `00-data.js`): a negative weight is assistance, a positive one added weight. The weight column reads ±LB (other bodyweight lifts keep +LB). Set text reads "40 assist × 8"; assistance adds no volume (`setVol` clamps reps-only lifts at 0). PRs (`prMetrics`, `prLab`): "least assistance" (`la`, each set's weight capped at 0, so going from -40 to -30, or to bodyweight, is a PR), "most reps at 40 assist" (`ra<w>`, reps compared only at the same assistance), "most reps" (`rp`) now only counts sets at bodyweight or heavier, "most added weight" unchanged. The exercise page adds a "Least assistance" tile once any assisted set exists. Coach (`sgnUp` in `05-coach.js`): when an assisted or weighted set's pick passes the top of the 8–15 range, assistance drops (never past bodyweight) or added weight goes up by one step, and reps come from Epley on body weight + load (`bwNow` from `knownBw`), or 3 under the top without a body weight [guess]; the note says "so the assistance drops". Pain on an assisted failure set adds about 10% assistance instead of removing it. Bodyweight-only sets still just add reps. Tested in jsdom (alpha and dev); not seen on a phone. Dev web via `release.py dev --change 5b0fc22` plus a hand edit of the live PR toast (dev's check handler has the pause line; alpha commit 43501ec). Waiting for the dev app; not in beta.

**Protein on the calorie tracking screen (2026-12-30, alpha, dev web and beta):** Seth asked for protein on the calorie screen. The top panel of calorie mode's Today now has a Protein section under the calorie bar (`calPro` in `10b-calories.js`): grams eaten, the goal range, a status ("94 g to the low end", "In range", "Top of your range"), and a bar that fills at the low end of the range. With no body weight it says where to add one. It replaces the small "x g protein of a–b g" line. Vegetable and fruit cards are still to come. Dev web via `release.py dev --change b71b284`; beta hand-merged (its `vKcal` lacks the History line). Tested in jsdom (alpha, dev, beta; with and without body weight); not seen on a phone. Waiting for the dev app.

**Setup reuses weight and sex Spotter already has (2026-12-30, alpha, dev web and beta):** Seth reinstalled the dev app, gave his weight in workout setup, and nutrition setup's protein step still asked for it. `nbFill` (in `10-nutrition.js`) fills an empty nutrition body weight from `knownBw()`: the latest weigh-in (hand or Health Connect), then workout setup's saved `S.bw`, then a weight typed in a workout setup left unfinished (`OB.bw`, range-checked). It runs on every `nbOpen`, including when the setup sheet was already open, and when Food settings open (`nSet`, `nGoSet`). It also fills the calorie/WW "Sex" from workout setup's answer, now kept as `S.sex` (cloud meta and backup). Workout setup (`obOpen`) starts with the known weight (converted to its unit) and sex when nutrition came first. Nothing already filled is overwritten. Tested in jsdom (setup finished, setup left mid-way, nutrition sheet open first, weigh-in only, calorie and WW, nutrition-first reverse); not seen on a phone. In dev web (`release.py dev --change b526324`) and beta (hand-merged: a nearby service-worker line differs) since the same day; waiting for the dev app.

**Food Settings tab replaced by a button (2026-12-30, alpha and dev web):** Seth asked for no Settings tab on Food. The Settings chip is gone from the Food chips in every tracking style; `nNav` puts a "Change tracking style" button under the chips on every Food page (action `nSet`). It opens the same settings screen as before (Tracking style first, then the style's own sections: Points, Your details, Diet and allergies, Protein for WW; Weekly bank, Diet and allergies, Protein for Seth's plan; Calorie target, Protein, Diet and allergies for calorie tracking), with a Done button that goes back to Today. Tested in jsdom (all three styles, alpha and dev); not seen on a phone. Shipped to dev web with `release.py dev --change 3d32404`; waiting for the dev app; not in beta.

**Unlogged days are unknown, not zero (2026-12-30, alpha, dev web and beta):** Seth's Sunday to Tuesday had nothing logged, and the bank spread their 15 squares onto Wednesday to Saturday (share 8¾). Now a past day with nothing logged keeps its usual share (`bankState`: `uk`, `eff`, `held`, `nu`), so nothing rolls forward from it, and the Remaining card says "· 15 kept for 3 days not logged". The strip draws such a day as dashed cells (`n`; WW: dashed bar with its share line). A blank past day's log card has an "I ate nothing this day" chip (`zeroBox`, action `nZero`; Undo when marked); the mark is `S.nut.zero[date]` (cloud meta, pruned past 400 days, cleared when food is logged that day; `nZero(k)`, `dTot().z`) and counts the day as 0, so its squares roll forward as before. Same rule in the Week page squares and sat fat meters (unknown days count as using their daily share or limit; marked days show 0 instead of –), the 7-day sat fat card, History (a marked day is a logged day at 0) and the Trends "Over the bank" note. Protein and fruit-and-veg still count a blank day as a miss. In calorie mode the chip shows too (it only affects History). Dev and beta were hand-merged (dev's `dTot` has its own `VCOUNT` line; beta has no History tab). Tested in jsdom (Seth's plan on dev, WW on alpha and beta, calorie mode); not seen on a phone.

**Barbell plate calculator (2026-12-16; in dev, dev app and beta since 2026-12-17):** in an active workout, barbell, trap bar and Smith machine exercises get a Plate calculator chip beside the swap chip (`02b-plates.js`, `plOk`). It opens a sheet: target weight (starts at the first unfinished set's weight, typed or the coach's gray pick), plates per side as text and a drawing from the collar out (big plates `--pri`, middle `--acc`, small `--mute`), and the closest loadable weight when the target can't be made. The bar picker sits at the top, above the target (2026-12-17, Seth asked; the per-set list was removed at the same time). Bar chips 45/35/25/15 lb or 20/15/10 kg plus an Other box, remembered per exercise; default bar 45 lb/20 kg, trap bar 60 lb/25 kg, EZ bar and Smith 25 lb/10 kg [guess: bars vary]. Plates on hand are toggles (lb default 45, 35, 25, 10, 5, 2.5; 55, 15, 1.25 off; kg default 25, 20, 15, 10, 5, 2.5, 1.25), unlimited pairs, loaded heaviest first. Saved in `S.plates` per unit (local and cloud meta, not the backup file). Shipped to dev and beta 2026-12-17 (beta merged by hand: its click dispatch lacks the Health Connect line). **Machine hip thrust (2026-12-24, alpha only):** Hip Thrust (Machine), and any custom Machine exercise named hip thrust, gets the chip too, with the base defaulting to 15 lb / 7 kg (Seth asked; `plHT`). Hip Thrust (Barbell) keeps the 45 lb bar. In dev web and beta since the same day (`release.py both --change 982d924`); waiting for the dev app.

**Food History tab (2026-12-18, alpha, dev web and the dev app since 2026-12-24; not in beta):** Seth asked for a Food tab showing calories eaten over the past week and charts of past eating. A History chip sits after Today in every tracking style (`10e-history.js`: `vHist`, `hChart`, `hWeekBars`, `hiClick`; range `HR`). Top panel: last 7 days' total kcal, average per logged day, days not logged, protein a day, the calorie target for those days when one is set, and a bar per day. Then range chips (30 days, 90 days, 1 year, All) over charts of calories (7-day average line, target line), protein (faded under the low end of the target), saturated fat (limit line when the cholesterol option is on), vegetables with fruit stacked, and squares or points (daily share of the bank). Up to 92 days a bar is a day, then a week, past 740 days a month; averages count logged days only. A By week table gives the last 8 calendar weeks. It shows calories in Seth's plan too (his ask). Tested in jsdom with seeded logs (all three styles, alpha and dev, empty log, 30 to 2,000 days) and SVG renders of the charts with the default Food palette in light and dark; not seen on a phone. Shipped to dev web with `release.py dev --change 03b5a01`.

**Total weight as a heavy thing (2026-12-18, alpha only):** each workout's volume (working sets, weight × reps, converted to kg) is shown as a real object: "≈ 1.7 African bull elephants". It's on the Workout saved sheet ("You moved … today"), under each History card's stats and under the workout detail's subtitle (`HVOBJ`, `heavyOf` in `02-workout.js`). It picks among objects that give 1–5.5 (else 1–10) of them, chosen by a hash of the workout id, so a workout always shows the same object and different workouts vary. Below 30 kg it uses golden retrievers, above that range the ISS. Weights (kg): golden retriever 30 (UKC standard 55–75 lb), sumo wrestler 164 (makuuchi average, Japan Times 2019), Steinway D concert grand 480, polar bear 500 (male 350–650), Clydesdale 885 (male 771–998, SeaWorld), giraffe 1,190 (male average), Honda Civic 1,305 (2025 LX 2,877 lb), hippo 1,480 (bull mean), white rhino 2,150 (bull 2,000–2,300), Ford F-150 2,240 (2025 XLT 4,941 lb), Apollo 11 command module 4,100 (Smithsonian: just over 9,000 lb), school bus 5,700 (empty Type C 10,000–15,000 lb), African bull elephant 6,000, T. rex 7,000 (ROM estimate), 40-foot sailing yacht 7,985 (Beneteau Oceanis 40.1 lightship), Hubble 12,200 (NASA), empty Boeing 737-800 41,400 (OEW), Abrams tank 66,800 (M1A2 SEPv3), ISS 419,700 (NASA). In beta since 2026-12-18 (`release.py beta --change 1eca64c`); not in dev.

**Power Up Mega Omega trail mix (2026-12-13, alpha only):** food `pumega`, 1/4 cup (30 g), 3 g protein, 150 kcal, 1 g sat fat, ½ square (Counted), 10 g sugar for WW style. Label from Kroger, Target and Safeway listings; H-E-B lists an older label (140 kcal, 12 g sugar). In dev web since 2026-12-14 (hand edit, `release.py dev --direct`); not in beta.

**Secondary muscles shown and counted everywhere (2026-12-28, alpha, dev web):** secondary muscles already existed (`SEC` by primary muscle, `SECO` per-exercise overrides, `EXSEC` extras in `05-coach.js`; `muscleLoad` gives each secondary ½ set) and fed the weekly RP slots, the coach's volume notes and the exercise page's Direct/Indirect card. Seth asked why chin-ups weren't under biceps, so now: exercise lists show the secondaries after the primary ("Lats + biceps · Bodyweight", `sublab`, names from the new `mNm`); the muscle filter (`filt`) also lists exercises that hit the muscle secondarily, direct ones first; Progress "Working sets by muscle, last 30 days" uses `muscleLoad` (½ sets shown as ½, Cardio still counted); the coach's one-day-frequency check counts secondary hits. Tested in jsdom (alpha and dev); not seen on a phone. Shipped to dev web with `release.py dev --change d5240c4`; waiting for the dev app; not in beta.

**Seth's split, chin-ups for curls (2026-12-24):** the "Use Seth's split?" template (`SETHT` in `08-render-setup.js`) drops Triceps Pushdown from Push day and replaces Curl with Chin Up on Pull day, placed right before Lat Pulldown (Pull day: Seated Cable Row, Chin Up, Lat Pulldown, Romanian Deadlift, ...). Chin Up stays chin-ups in the dumbbell-only version (comes before Pullover there). Chin Up gets the default 3 sets and no starting weight. Only new first-run setups get it; saved routines aren't changed. Tested in jsdom (gym and dumbbell versions, alpha and dev); not seen on a phone. In dev web and the dev app since 2026-12-24 (`release.py dev --change 49934b5`) and in beta since the same day (`release.py beta --change 49934b5`).

**Seth's split, more sets (2026-12-12):** picking "Use Seth's split?" in first-run setup now gives Bench Press (Barbell) and Decline Bench Press (Dumbbell) 4 sets each, and Lat Pulldown 4 (was 3 each; `SETHX` in `08-render-setup.js`). The dumbbell-only versions (Bench Press (Dumbbell), Pullover) get the same counts. Reps, rest and starting weights are unchanged, for both goals. Existing routines aren't changed. In dev and beta since 2026-12-12 (`release.py both --change eea71f0`).

**Per-channel icon colors (2026-12-11):** alpha's home-screen icons, favicon and the Spotter App Alpha launcher icon and splash are charcoal (`#2a2d33`, coral chevron), drawn by `icons.py`. Beta is blue (`#24539e`, coral chevron), shipped 2026-12-11 with `release.py beta --change 660b43f` and `icons.py beta`. Spotter App Dev keeps the original green (`main/res`). Dev web is moss (`#556b2f`, copper `#f08a4b` chevron), shipped 2026-12-11 with `release.py dev --change 660b43f` and `icons.py dev`. The in-app top-bar logo still follows the tab palette.

**Week page redesign and hours/minutes sleep entry (2026-12-11; in dev and beta since the same day, efe63e8 and e8fedc2):**
- Header card: score, dates, one colored segment per meter (green ahead, accent on pace, gray behind), then the streak and perfect-week chips. No longer sticky.
- Every meter sits on one shared Sunday–Saturday grid with the day letters once at the top. Each cell shows that day's value (sleep length, bedtime, protein grams, fruit and veg servings, sat fat grams, squares). Filled = goal met, plain = logged but missed, outline = nothing logged, dashed = still to come, ring = today. A small dot = last week hit that day (replaces the SVG ghost marks). Fruit and veg, sat fat and the square bank also get a thin bar with a pace tick. Each meter shows "last week" under its value.
- The perfect-week badge and bonus marks use the tab's accent instead of hard-coded yellow.
- Week settings are folded into a collapsible card; it stays open across redraws (`WKSO`).
- Sleep entry: bedtime and "Slept" side by side; Slept is two boxes, hours and minutes (`slLenH`, `slLenM`), still saved as one decimal `len`, so old records read the same. The page redraws only when focus leaves all three sleep boxes.
- Header reads like "1 ahead · 4 behind" beside the score, counting the rows' own labels, so it agrees with them. The sleep label reads "Night before Thu 10". The "h" after the hours box has room before the minutes box (alpha only, 2026-12-11).
- Fixed: `hm()` could show "7h 60m". The Week header class was renamed `wkh`; the old `.wkhead{display:block!important}` was also forcing the active-workout header (same class) out of its flex layout.

**Native Android app (2026-12-11):** Capacitor wrapper in `native/`, built by GitHub Actions as a debug APK: "Spotter App Dev" (from dev). Seth said on 2026-12-11 that app work goes straight to the dev app, so Spotter App Alpha is no longer built (alpha `src/` usually gets the change first, then `release.py dev --change`; since 2026-12-11 a change Seth sends straight to dev can skip alpha, see AGENTS.md). Adds Health Connect sleep import on the Week page, share-sheet backups and a green APP tag. The web builds only gained `isNative` checks, so the web links behave as before. Seth installed Spotter App Dev on 2026-12-11; Sleep as Android sleep imports. Dev and alpha now also have (2026-12-11, `release.py dev --change 61287a1 d5694a9 a656a59`): weight, steps and resting heart rate, shows which app each night came from, a per-night Use it for hand entries Health Connect disagrees with, and per-app sleep sources (Google Health first by default, Sleep as Android as backup or off, at Seth's request: he finds Sleep as Android inaccurate), and Save to phone (Android's save dialog, `SaveFilePlugin.java`) beside Share backup in Settings.

### dev
**Health page (2026-12-30, dev web and the dev app; in alpha's `src/` too, where it does nothing on the web):** inside the Android app, the Body tab opens with Scans and Health chips (since 2026-12-31, 26dec5a: Seth wanted it under Body, not a heart pill in the top bar); Health shows a page (`12d-hpage.js`, `vHealth`, `hpSync`) meant to stand in for Google Health. Day view (arrows back through past days): sleep with a stage bar and minutes for deep, light, REM and awake (time asleep follows the sleep log, so hand-entered nights win), steps, distance (mi, or km in kg units), floors, resting and average heart rate with the day's range, HRV, blood oxygen average and lowest, every blood pressure reading, glucose average, range and readings, and mindfulness minutes. Week view (Sunday to Saturday, arrows back): one row per metric with 7 day cells, the week's average or total and last week's; tapping a day opens it. Weight stays in weigh-ins and nutrition on the Food tab. Data is cached per day in `localStorage` (`spotter.dev.hc`, about 400 days, not synced or backed up). Reads: last 8 days on each app open (every 20 minutes at most), 120 days the first time when older history is allowed, a year on Load a year. Floors and mindfulness have no Health Connect totals, so each day takes the app with the most [guess: two apps writing the same climbs would otherwise double]. New permissions (manifest): distance, floors, heart rate, HRV, blood oxygen, blood pressure, glucose, mindfulness and background reads; history past 30 days was already there. Background reads are asked through the app's own `HealthBgPlugin.java` (the health plugin can't), on first Connect and from Extra access on the Health page; nothing reads in the background yet, since that needs a background job. Sleep score, readiness and cardio load are left for later (Seth). Tested in jsdom with a mocked Health Connect (day, week, day tap, Load a year, background ask; dev web without the app shows no pill); not seen on a phone, and the Java plugin is untested until the CI build.

**Posture benefits list (2026-12-24, dev web and the dev app, hand edit):** Extras > Posture > How it fits opens with a "What posture work helps with" card listing `PBEN` (Seth's list plus six he picked): lymphedema, MTD (muscle tension dysphonia), height, appearance, breathing, anxiety, apparent confidence, flat tummy, neck and upper back pain (can ease), tension headaches, jaw tension (TMJ), shoulder room overhead, bracing for lifts, reflux after meals. Uses the `.howl` list style. Tested in jsdom; not seen on a phone. Not in `src/`, alpha or beta.

**Workout pause button (2026-12-21, dev web only, hand edit):** a Pause button sits left of Finish in the active-workout header; it turns into Resume. While paused, the Duration clock stops and shows "Paused", a bar under it says the clock and rest timer are stopped, and a running rest timer freezes ("Rest 1:00 · paused") and picks up where it was on Resume. State lives on `S.active` (`pAt` = when paused, 0 when running; `pz` = paused ms so far), so a reload or another device keeps it paused. Finishing while paused counts the pause too. Saved workouts keep their real start and end and get `pz` (only when above 0); every duration (`wDur`: workout saved sheet, History cards, workout detail, Hevy export) subtracts it. `aEl` gives the active elapsed time. Checking a set while paused starts its rest from the pause moment. The workout name box got `min-width:0` so three header items fit. Tested in jsdom (pause, rest freeze, resume, finish while paused, reload while paused); not seen on a phone. Not in `src/`, alpha or beta.

**Blueberry juice and mayak eggs (2026-12-19, dev web only, hand edit):** `bjuice` Blueberry juice, 100%, drinks, 1 cup, 1 g protein, 90 kcal, 0 sat fat, flags `k`, 1 square in `SQ0` (Counted, like other juices), 17 g sugar (R.W. Knudsen Just Blueberry label via Kroger). `mayak` Mayak eggs (Korean soy-marinated soft-boiled egg), protein, 1 egg, 7 g protein, 90 kcal, 1.6 g sat fat, flags `eygza`, 4 g sugar; [guess] estimate = USDA large egg plus a spoonful of soy-sugar marinade, Free by Seth's-plan rule (7.8 g protein per 100 kcal). Honey already existed (`honey`, Honey or syrup, 1 tbsp), so Seth's honey ask needed no new entry. Not in `src/`, alpha or beta.

**Swig of milk percentage (2026-12-17, dev web and dev app only, hand edit; pushed 2026-12-18):** holding a quick button now shows "Swig of milk:" chips Skim, 1%, 2%, Whole (`SWIGM`, `swigF`, `swigN`). The pick is saved as `S.nut.swig.f` (default `milk1`, so nothing changes until a new pick) and the swig logs that food (`skim`, `milk1`, `milk2`, `milkw`); the button reads e.g. "Swig of 2% milk". Past swigs keep the food they were logged as. On Seth's plan 1% and skim are Free; 2% and whole are Counted (a 4 fl oz swig of 2% is ¾ square). Swig size averaging (`swig.h`) is shared across percentages. Not in `src/`, alpha or beta.

**Spinach pasta with spinach and Smart Balance (2026-12-14, dev web only, hand edit):** food `spsb`, Grains & starches. Seth makes it half spinach, so one serving is 2 oz dry spinach pasta (about 1 cup cooked) + 1 cup cooked spinach + 1 tbsp Smart Balance: 13 g protein, 330 kcal, 2.6 g sat fat, flags `hkgvl` (1 vegetable serving, leafy green), Counted, 2.75 squares in `SQ0` (pasta's 2 by the calorie rule + Smart Balance's 0.75; spinach is Free). Spinach numbers are the app's `spin` entry. De Cecco's own spinach (10%, about 6 g per serving) is not counted as vegetable. Labels: De Cecco Spaghetti with Spinach (56 g dry: 210 kcal, 8 g protein, 0 g sat fat) and Smart Balance Original tub (1 tbsp: 80 kcal, 2.5 g sat fat, same as `smartb`). Not in `src/`, alpha or beta.

**Aloha Plates kalua (pulled) pork (2026-12-21, dev web only, hand edit):** food `o_alkp`, Meals out, "1 plate portion, no rice or side": the pork with steamed cabbage from Aloha Plates' Kalua Pork with Steamed Cabbage plate (Seattle, S Weller St). 50 g protein, 480 kcal, 13 g sat fat, 0.5 g soluble fiber, flags `mrvy`, Counted, 4.75 squares. Aloha Plates publishes no nutrition, so these are an estimate from Ono Hawaiian BBQ's published plate-lunch kalua pork with cabbage (480 kcal, 50 g protein, 13 g sat fat, 4 g carbs; bowlmacros.com, Jan 2025 data). Rice and the side are logged separately (`wrice` exists; no mac salad entry). Not in `src/`, alpha or beta.

**Olympic Pizza and Pasta small pepperoni and mushroom pizza (2026-12-22, dev web only, hand edit):** food `o_olpm`, Meals out, "1 small pizza (about 12 in, 8 slices)": 72 g protein, 1,720 kcal, 36 g sat fat, 2.5 g soluble fiber, flags `gdmrxv` (about 1 cup mushrooms = 1 vegetable serving), Counted, 17.25 squares by the default calorie rule (logs as 17½; adjust down for part of a pizza), 8 g sugar. Olympic Pizza and Pasta (6413 Roosevelt Way NE) publishes no nutrition and no sizes in inches; its online menu has Small, Medium, Large and XL, and its catering listing has 12- and 14-inch pizzas, so small = 12 in is a [guess]. Numbers are an estimate from Domino's nutrition guide, Medium (12") Hand Tossed per 1/8 pizza: crust and cheese 180 kcal, 8 g protein, 3.5 g sat fat; pepperoni +30 kcal, 1 g protein, 1 g sat fat; mushrooms +5 kcal; times 8. A neighborhood pizzeria likely uses more cheese, so these may read low. Not in `src/`, alpha or beta.

**Swedish pancake (2026-12-27, dev web only, hand edit):** food `swpanc`, Grains & starches, 1 pancake (about 8 in), 5 g protein, 135 kcal, 3.8 g sat fat, 0.1 g soluble fiber, flags `hkged`, Counted, 1.25 squares by the default calorie rule (no `SQ0` entry), 3 g sugar (milk). Plain, toppings logged separately. [guess] estimate: a classic pannkakor batch (3 large eggs, 1 cup flour, 2½ cups whole milk, 2 tbsp butter in the batter, 1 tbsp for the pan) from USDA ingredient values, divided by 10 pancakes. Not in `src/`, alpha or beta.

**Dick's Drive-In plain hamburger and fries (2026-12-28, dev web only, hand edit):** foods `o_dkhb` Dick's Drive-In plain hamburger, Meals out, 1 burger (1/8 lb patty), 14 g protein, 250 kcal, 3 g sat fat, flags `mrg`, Counted, 2.5 squares, 4 g sugar; and `o_dkfr` Dick's Drive-In fries, Meals out, 1 order, 4 g protein, 360 kcal, 1 g sat fat, flags `hF`, Counted, 3.5 squares, 0 g sugar. Numbers from Dick's own nutrition PDF (ddir.com, updated spring 2025; it lists both as 1 serving with no weight). Soluble fiber (0.2 and 0.4 g) is a [guess]: Dick's gives only total fiber (1 g and 4 g). Not in `src/`, alpha or beta.

**Tuna salad (2026-12-30, dev web only, hand edit):** food `tunasal`, Protein, "1 can tuna + 2 tbsp olive oil mayo", 25 g protein, 240 kcal, 2.3 g sat fat, 0 soluble fiber, flags `fe`, Free on Seth's plan by the protein rule (10.4 g per 100 kcal, sat fat under 3 g), 2.5 squares by the calorie rule if moved to Counted, 1 g sugar [guess]. Tuna is the app's `tuna` entry (1 can in water, 4 oz drained); mayo is Hellmann's/Best Foods Mayonnaise Dressing with Olive Oil (hellmanns.com, 1 tbsp: 60 kcal, 7 g fat, 1 g sat fat, 0 g protein). The 2 tbsp amount is a [guess] at a typical recipe. Not in `src/`, alpha or beta.

**Cheez-It, original (2026-12-14, dev web only, hand edit):** food `cheezit`, Treats & snacks, 27 crackers (30 g), 3 g protein, 150 kcal, 1.5 g sat fat, flags `hkgdy`, Counted, 1.5 squares by the default calorie rule (no `SQ0` entry), 0 g sugar. Kellogg's SmartLabel. Not in `src/`, alpha or beta (Seth, 2026-12-13: food adds go to dev web only until he asks to spread them).

Last release: the Week page redesign, hours/minutes sleep entry and the active-workout header (Finish button) fix, 2026-12-11, shipped alone with `release.py both --change efe63e8 e8fedc2`. The native-app code (c2be600, 4ddfcfe) went to dev alone afterwards, the same day, with `release.py dev --change`; it does nothing on the web link. Garnet Grove text red and the bank bars (d0efe7e) are not in dev or beta, and the native-app code is not in beta. On dev the default for every tab is **Dark Amber** (copper); there is no Dusk Garden chip any more (`PCH` is null on dev, and `PAL0` is all copper there). The `devth` class is still on `<html>` but the copper palette covers it. Beta keeps its Emerald Coast default chip.

**Coach: 6-rep floor (2026-12-18, alpha, dev web, beta and the dev app since 2026-12-24):** no coach suggestion goes below 6 reps per set (Seth: "Make sure minimum reps per set don't go below 6 period"). `MINR` and `minR` in `05-coach.js`: any planned set under 6 reps (deload halves, failure +1, sleep or pain clamps) becomes 6 reps at the Epley-equivalent lighter weight; reps-only lifts just get 6. Heavy compounds' range is 6–10 (was 5–10), strength mode on heavy compounds is 5×6 (was 5×5), and `repCap` steps back one weight step rather than land under 6. Shipped to dev web and beta with `release.py dev|beta --change 0343632`.

**Dev app builds by hand only (2026-12-18):** the Android workflow no longer runs on pushes; dev web changes pile up until Seth says to push to the dev app. Waiting for the dev app: nothing. The 2026-12-31 build (31, still a throwaway key: the SPOTTER_DEBUG_KEYSTORE secret wasn't added yet) took protein on the calorie tracking screen (b71b284), PR beside the plate calculator and signed pull-up and chin-up weights (5b0fc22, 43501ec), and the Health page moved under Body (26dec5a). The 2026-12-30 build took the Health page, the machine hip thrust plate calculator (982d924), Swedish pancake (`swpanc`), Dick's plain hamburger and fries (`o_dkhb`, `o_dkfr`), tuna salad (`tunasal`), secondary muscles in lists and the 30-day muscle sets (d5240c4), unlogged days as unknown in the bank with the ate-nothing mark, and the Food Settings tab replaced by a Change tracking style button (3d32404). Build 29 (2026-12-24) took the posture benefits list. The first 2026-12-24 manual build (28) took the 6-rep floor, the Food History tab, Aloha Plates kalua pork (`o_alkp`), blueberry juice (`bjuice`), mayak eggs (`mayak`), the workout pause button, Olympic Pizza and Pasta small pepperoni and mushroom pizza (`o_olpm`) and Seth's split with chin-ups.

**Coach: rep ranges (2026-12-17, alpha, dev web and beta):** `repR` in `05-coach.js` gives each exercise a range (HVY barbell compounds 5–10, except barbell hip thrust and glute bridge; `HIREP` set, Calves and Forearms 12–25; other ISO 10–20; everything else 8–15). When the coach's pick, or a failure set's +1 rep, would pass the top, `repCap` adds one weight step at a time and resets reps from the Epley estimate at the target RIR (155x16 at RIR 2 on machine hip thrust becomes 160x15). The coach note names the range. Reps-only lifts, strength mode and deload are unchanged. In the dev app build from 6c3e7d9 on.

**Coach: F sets and rating gap (2026-12-11):** F carries to the next session and always targets failure; the coach drops weight only on a rated gap of 3 or more (see decisions). Shipped to beta, dev web and dev app build 12 on 2026-12-11.

**Settings button icon (2026-12-11):** a three-line menu icon replaced the sun-like gear in the top bar (`src/shell.html`, f4e38ee). It is in alpha and beta (`release.py beta --change f4e38ee`), not dev.
- Features:
  - Week page with the top-bar pill (placed before the logo)
  - sleep tracking
  - coach sleep hook
  - High sat fat badge
  - tomato juice as a vegetable
  - Power Up Protein Mix
  - all dev-only features (see AGENTS.md)
- Palette: **Dark Amber** by default (formerly Dusk Garden, the `devth` class; the table below is the old per-tab Dusk Garden look, now only reachable by removing the picker default):

  | Tabs | Main color | Accent |
  |---|---|---|
  | Workout, Progress, Body | Copper `#f08a4b` | Lilac `#c9a7ff` |
  | Posture | Rose `#f0609f` | Silver |
  | Extras | Malachite `#34c46e` | Rose |
  | Food | Orchid `#d86bd8` | Tangerine |

  The DEV tag is lilac. The mannequin is lilac (`--mq`).
- The Claude artifact mirror is at version 1796891153-9999.

### beta
Last release: the same Week page release as dev (2026-12-11). Same features as dev, without the dev-only ones; beta also doesn't have the dev-only Dark Amber default change (ac33840). The palette picker's first chip is **Emerald Coast**, the channel default.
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

- In dev, the Remaining card's square-bank bars still use the old colors, coral and lavender, hard-coded in `src/shell.html` (`.bkc i.f/.o`, `.bkc i b.f/.o`, `.wwt b.f/.o`). Fixed in alpha (2026-12-11); the dev fix is prepared and waits for Seth's yes.
- Inside the Claude artifact, the backup file's download fallback does nothing. The artifact needs the `downloads` capability. The Share sheet still works.
- Alpha, dev and beta are dark-only: `:root{color-scheme:dark}` and one dark `theme-color`, so the system light setting is ignored. The light-dark() light values and the light-mode fixes remain in the CSS but are unused. Main is frozen and still follows the system setting.

## Half-finished

- Dev Progress and Body have no colors of their own yet; they use Workout's copper. Seth was choosing between options.
- `vegCard` in `10c-insights.js` is dead code.
- The header comment in `11b-hevy.js` says "dev only", but the feature is enabled everywhere (`HVOK=true`).

## Conflicts noted (the repo wins)

- An older note says the dev palette is "ocean and tangerine". Dev now defaults to Dark Amber; Dusk Garden was retired from the picker.

## Next tasks, in order

0. **File size.** No source file is over 800 lines; the largest is `10-nutrition.js` at 306 lines. But it's 58 KB of long lines and would pass 800 lines if formatted normally. A proposed split, which isn't required:
   - `10-nutrition.js`: state, lists, `SQ0`, bank, Today view.
   - `10a-addfood.js`: `nf*`, `na*` and the quick buttons `qb*`.
   - `10e-satfat.js`: the `sf*` functions.

   Don't split until Seth asks.
2. Done in alpha 2026-12-11: Garnet Grove sets `--prt` (`#ef6b70`, text-only red); text rules use `var(--prt,var(--pri))`, fills keep `--pri` `#a8222b`. `.nutsh` resets `--prt` so a food sheet over an olive tab doesn't inherit it.
3. Pick dev colors for Progress and Body. Candidates: violet, ocean, garnet, jade, tanzanite, ruby.
4. Remaining-card bank bars now use the tab palette (used = `--pri`, over = `--acc`) in alpha. Dev: same three CSS lines only, pending Seth's yes.
8. Remove `vegCard`, and fix the comment in `11b-hevy.js`.
9. Native app: check Spotter App Dev on the Pixel: Google Health sleep arriving (its Health Connect package name is a [guess]), weight, steps and resting heart rate rows, Save to phone, status and gesture bars. Permanent signing key: the workflow and `app/build.gradle` use the `SPOTTER_DEBUG_KEYSTORE` secret (key made 2026-12-30); Seth adds the secret in GitHub. Builds 25–30 each had a new key, so each needed an uninstall.
10. Extras suggested earlier that Seth hasn't decided on:
    - symptom check-in
    - meds and supplements checklist
    - skincare runner
    - labs tracker
    - a Today screen
    - throat and nose care
