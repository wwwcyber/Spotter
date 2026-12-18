# Settled decisions

These are decided. Don't reopen them unless Seth asks. Each line gives the decision, then the reason.

## Shipping and channels

- **Single-file web app on GitHub Pages, in a public repo.** Hosting is free, and the iPhone friend installs it with Add to Home Screen.
- **Four links: alpha, dev, beta and main.** New work needs a test bed (alpha). Seth's phone needs a stable personal build (dev). Others need a shareable build without his personal setup (beta). The friend's link stays put (main).
- **Main is frozen.** The friend's version changes only with explicit approval.
- **One built file decides its channel from the URL path.** This avoids keeping separate copies in sync.
- **Dev-only items are hidden by path (`!isBeta`, `FD_DEV_ONLY`), not swapped in at release.** A release can't then overwrite or leak them.
- **"Add X to dev" moves only X.** Seth called all-or-nothing releases a bad setup after unrelated alpha work reached dev.
- **"To dev" means dev web; the dev app builds only on Seth's word.** Seth (2026-12-18): "You push things that I tell you to push \"to dev\" to dev web and wait to send all those accumulated changes to dev app for when I explicitly tell you to push something to dev app." The Android workflow is manual-only for this.
- **Changes Seth sends to dev can skip alpha.** Seth (2026-12-11): "It is ok for me to send changes directly to dev and dev app if I say so specifically as that is kinda a different branch." Alpha-first still holds for beta and for everything else.
- **Backup and restore offers both merge and replace.** It moves data between channels and into the future native app, which has separate storage.
- **A Capacitor native app, built in alpha first ("Spotter App Alpha"); "Spotter App Dev" comes later.** It pulls sleep from Health Connect.

## App structure

- **First run asks: workouts, nutrition or both.** Nutrition-only users get no workout tabs and no push toward high protein.
- **Nutrition is optional.** Turning it off removes it, because not every user wants it.
- **Posture lives inside the Extras tab, which keeps its down-arrow icon.** This keeps the tab bar short.
- **Settings holds the reset button.** It's a destructive action, so it isn't on the main screens.
- **Extras Mobility is mobility for life, not lifting prep.** Plans are by age, defaulting to 25–55 until an age is entered.
- **The Eyes extras tab is dev-only.** It's personal to Seth.
- **The coach is RP-style.** Weights come from periodization (mesocycles, reps in reserve, deloads), plus feedback on effort, soreness and pain for each exercise.
- **Each exercise has a rep range, and the coach adds weight instead of reps past its top.** Seth: "There is an ideal rep range for each one, and some are better being loaded heavier faster whereas other muscles benefit from more reps." Heavy barbell compounds 5–10, lateral raises, rear delts, abductors, adductors, calves and forearms 12–25, other isolations 10–20, everything else 8–15.
- **The Week page is reached from a top-bar pill placed before the logo, with no tab of its own.** This keeps the tab bar to five tabs.

## Nutrition: Seth's plan (dev only)

- **Seth's plan doesn't count calories.** The goal is maximum protein and nutrition, not a calorie budget. The Food History tab is the exception: it shows calories eaten in every style, at Seth's request (2026-12-18).
- **It has no weigh-ins.** Scale weight is noisy while building muscle.
- **Foods are a clean binary: Free or Counted.** A simple rule is easier to follow than scoring every food.
- **Free foods:**
  - lean or dense protein, including protein shakes
  - vegetables
  - fresh whole fruit
  - 1% milk and string cheese
  - nuts and seeds (`FREE0`)
  - Seth's own Free foods (`FREE_SETH`)

  The reason: these drive performance and fullness.
- **Counted foods draw from one weekly square bank, not a daily one, but the bank is shown per day.** Weekly banking allows flexibility, and the daily view keeps pace visible.
- **Fruit:**
  - Fresh whole fruit is Free and counts as servings.
  - Dried fruit is ½ square per 2 tbsp.
  - Juice is 1 square per cup (grape juice 1.5) and isn't a serving.
  - Canned fruit in juice or syrup is Counted; a half can of pineapple in juice is 1 square.
  - Canned fruit in water is Free.

  The reason: sugar density, not fruit itself, is what costs.
- **Tomato juice counts as a vegetable:** Free, and a vegetable serving. Seth's rule.
- **Power Up Protein Mix is ¼ square per ¼ cup.** The nuts are Free, and the raisins are priced like dried fruit.
- **Power Up Mega Omega is ½ square per ¼ cup.** Same method: the nuts and seeds are Free, and the sweetened cranberries and mango (10 g sugar) are priced like dried fruit.
- **DEXA scans calibrate the square bank.** The bank is set from measured body-composition change, not from guesses.
- **Calibration starts only after all past scans are uploaded, and surgeries are placed between scans in the Body tab.** A partial history, or a recovery period, would skew the estimate.
- **DEXA informs the bank but isn't required.** The plan works without scans.
- **Protein target is 0.8–1 g per lb.** This is Seth's chosen range.
- **Cholesterol mode is optional.** It adds a saturated-fat budget, a "High sat fat" badge on foods with 4 g or more per serving, and a sat-fat meter on the Week page. It serves people lowering cholesterol.
- **"Why" explainer sections exist.** The approach is unusual and needs its reasoning shown.
- **The Vegetables card is removed, and "+ Any vegetable" sits in the Add food card.** This gives a cleaner Today screen.

## Nutrition: beta and shared build

- **Beta defaults to calorie tracking, and Seth's plan is removed along with every reference to it.** Seth's plan is experimental and personal.
- **WW-style points are available, and a DEXA scan can replace weigh-ins for them.** Points are a familiar style for other users, and DEXA weight is more reliable than a scale.
- **Beta has the protein shake button and two programmable quick-add buttons that start empty, but no Swig of milk or String cheese defaults.** Those two defaults are Seth's habits.
- **Seth's hidden foods aren't applied on beta.** Other users should see the full list.
- **Hevy CSV import and export.** They make moving to and from Hevy easy.
- **American spelling on beta and main.** Those are the audiences.

## Week page and sleep

- **The week runs Sunday to Saturday.** This is Seth's preference.
- **The workout target comes from the user's frequency (`S.freq`), never a fixed 3.** Goals vary.
- **The Week page shows no calories and no weigh-ins.** It's a scoreboard of habits.
- **Pace is days elapsed ÷ 7 × target.** It's fair mid-week.
- **Daily goals count as met on 6 of 7 days by default (adjustable 4–7).** This allows one off day.
- **Rewards are a perfect-week badge, a streak (at most one meter behind), and last week shown as faint ghost marks.** These gamify the week.
- **Sleep is its own daily record, keyed by the wake-up morning.** It's entered on the Week page and has no tab. A source field (`manual`/`imported`) is ready for Health Connect.
- **The coach eases off after poor sleep.** It blocks increases after under 6 hours, or 1.5 hours under target, and also drops a set after under 5 hours. Deload weeks are exempt. Recovery matters.
- **Failure sets (2026-12-11, Seth's request).** A set marked F keeps F in later sessions of that routine (carried from the last session, unless changed back). F sets always go to failure: no RIR target, no deload halving, same weight plus one rep. A rating after an F last set never moves weights or set counts.
- **Rating gap of 3 (2026-12-11, Seth's choice).** The coach cuts weight (or reps, for reps-only lifts) only when last session's rated reps in reserve is 3 or more below today's target, since RIR guesses near 2 to 3 reps out are off by about a rep. A smaller gap keeps last time's numbers.

## Look

- **Every channel has its own palette, in jewel tones.** Seth can tell at a glance which build he's in.
- **No yellow or teal as accent colors.** This is Seth's preference.
- **Large cards and timer rings follow each tab's theme.** Leftover default colors look broken.
