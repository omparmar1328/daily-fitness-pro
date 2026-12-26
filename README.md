# Daily Fitness Pro

A mobile-friendly fitness tracking web app designed for simple daily check-ins, workout logging, Indian vegetarian + eggs nutrition tracking, and permanent weight progression history — powered by **Supabase** (with seamless offline local storage support).

## Fitness workspace

Today includes rearrangeable dashboard cards and quick food, photo and recovery logging. Show all cards to open the weekly report, personal challenges, progress dashboard, smart workout coach and exercise library. Workout also provides direct access to the coach and library. Profile includes a text-size control.

The workout coach uses the last three-set log and the latest daily recovery check-in to suggest a starting load. Suggestions are estimates and should be adjusted to available equipment and comfortable technique. The exercise library includes 35 explicitly mapped position diagrams with setup, execution, cautions and alternatives. Playback is optional and supports scrubbing between positions. Custom exercises have written cues only. Diagrams illustrate example technique and equipment varies. Have a qualified trainer review technique in person.

The food diary calculates nutrients from portion weight and per-100-g values. Its Indian recipe reference is the [Anuvaad Indian Nutrient Databank](https://www.anuvaad.org.in/indian-nutrient-databank/) workbook, version 2024.11. The compact catalog contains 1,014 entries. To regenerate it from the downloaded workbook, run `python3 scripts/import-indb.py /path/to/Anuvaad_INDB_2024.11.xlsx`.

Photo scanning sends a resized image to Gemini after consent. It suggests dishes and portion weights for review. Choose the matching prepared recipe, correct the weight, and account for oil, ghee and other hidden ingredients. A photo cannot establish exact calories or nutrients. Manual catalog and custom-food logging work without Gemini.

### Publish this update

1. Publish all changed static files to GitHub Pages.
2. Redeploy the Edge Function with `supabase functions deploy fitness-coach` from the linked project. The existing `GEMINI_API_KEY` is used. Optionally set `GEMINI_FOOD_MODEL` to an image-capable Gemini model to use for meal analysis.
3. Sign in and test a photo scan and a saved diary entry on the live site. The new features use existing profile settings and require no new SQL migration.

Run `node --test tests/*.test.mjs` to check the local calculations, catalog and mocked coach responses.

## Appearance and Nutrition Studio

Choose System, Light or Dark in the header. The browser remembers the choice. Navigation, dialogs and plan changes use subtle animations that respect the device's reduced-motion preference.

Open **Nutrition → Customize plan** to edit meals and habits for each weekday, add portions and optional nutrition values, set daily calorie and macro targets, and save dietary notes. You can copy one day's schedule to the whole week. Changes are saved with the existing profile settings. Signed-in users need a connection to save plan edits.

Publish `appearance.js` and `nutrition-studio.js` with the other static files. This update requires no additional SQL or Edge Function deployment.

## Portrait Studio

Profile includes an animated illustrated avatar with skin tone, face shape, hair, eyes, training clothes, accessories, expression and backdrop controls. You can also add a photo and tap or swipe the portrait to flip between the two. Save the profile to keep your changes.

To show an athlete card and top personal records to leaderboard members, opt into the leaderboard. Sharing the photo is a separate option and defaults to off. Tap a leaderboard portrait to open its athlete card.

For an existing Supabase project, run `supabase/avatar-update.sql` in the SQL Editor, then publish the updated static files including `avatar-studio.js` to GitHub Pages. New projects can use `supabase/schema.sql`. The SQL update adds the shared athlete views. No Edge Function redeployment is needed for Portrait Studio.

## Guided training and sync

- Start or resume a guided workout from Today or Workout. Enter each set, mark it complete to start the rest timer, then save the exercise to log it and tick the workout checklist. An unfinished session is kept on this device.
- Progression includes a 30-day overview of training days, sessions and volume.
- Signed-in users can keep logging sets and checklist changes when the connection drops. Pending changes are shown in the app and retried when connectivity returns. Sign in and load your account online once on the device to enable cached account access. Profile and AI features still require a connection.
- These updates use the existing Supabase tables. Publish `sync-queue.js` along with the other static files when deploying.

Run the local checks with `node --test tests/catalog.test.mjs tests/sync-queue.test.mjs`.

## Training Studio v2

Profile settings now support focus muscles on each training day, custom exercises, an avatar and body measurement trends. Select a muscle to add up to two matching exercises to the draft day. Save the profile to apply the changes. The Workout page offers an edit mode for reordering, removing and adding exercises.

Today and Workout show the last logged lift. The rest timer supports preset durations, pause, extension and reset. The weekly recap includes training, nutrition, volume, personal bests and streaks. Progression exports all sessions as CSV.

The leaderboard supports weekly and all-time views, metric sorting and a podium. Opted-in athletes earn 10 points for a workout day, 15 extra for four workout checks, 10 for four nutrition checks, 25 per three-set session and 20 per consecutive active day after the first. Active days include workout checks and logged sessions. A non-participating member sees their own local summary.

Coach Studio includes quick prompts, photo resizing and a removable preview. The browser retains the latest 40 text messages per account and syncs them through the existing profile settings. Uploaded photos are never saved in chat history. Browsers that cannot decode HEIC can use JPEG, PNG or WebP.

### Update the live project

1. Run the entire `supabase/fitness-update.sql` in the Supabase SQL Editor. The update adds the custom exercise reference and the `fitness_leaderboard_stats` view while retaining the original weekly view. Existing workout rows remain in place.
2. Deploy the updated `fitness-coach` function with `supabase functions deploy fitness-coach` from the linked project folder. Keep the existing Gemini configuration.
3. Publish the static files, including `sw.js`, both PNG icons and `manifest.json`, to the existing GitHub Pages branch.
4. Sign in and verify a custom exercise log, a leaderboard period change and a coach response on the live site.

The service worker caches the static shell for offline use. Navigation and configuration use network-first loading. Other shell assets use stale-while-revalidate. Cloud operations require a connection. Photo decoding depends on browser support.

Run the local catalog and icon checks with `node --test tests/catalog.test.mjs`. The existing coach test command remains available in the verification section below.

## Athlete Studio update

The profile now tracks dated weight, height, optional muscle mass and waist measurements. Choose a goal, experience level, diet, equipment and a training split for each weekday. The weekly leaderboard is opt-in. Each day with at least one completed workout check earns 10 points. Rankings reset on Monday at 00:00 UTC.

Coach Studio uses Gemini through a Supabase Edge Function. Signed-in members can ask questions, attach a photo with consent, generate a seven-day training and meal plan, and add suggested catalog exercises to a chosen training day. The coach receives the saved profile and recent workout logs when a request is submitted. Generated plans require review and an explicit apply action. Workout logs retain the app’s existing three-set format.

## Update an existing Supabase project

1. In the Supabase SQL Editor, run `supabase/fitness-update.sql`. This adds profile settings and the weekly leaderboard. New projects can run the complete `supabase/schema.sql` instead.
2. Deploy the `fitness-coach` Edge Function to the same project. With the Supabase CLI installed and linked to the project, run the following commands.

   ```sh
   supabase link --project-ref YOUR_PROJECT_REF
   supabase functions deploy fitness-coach
   ```

3. In the Supabase Edge Functions secrets settings, add `GEMINI_API_KEY` with a Gemini API key. Optionally set `GEMINI_MODEL` to a supported model name. The default is `gemini-3.5-flash-lite` (with automatic fallback to `gemini-flash-lite-latest` and `gemini-3.5-flash`).
4. Publish the updated static files to your existing GitHub Pages deployment. Include `fitness-features.js`, `app.js`, `index.html`, `styles.css` and `favicon.svg`.
5. Sign in, complete the profile, opt into rankings if desired, and try Coach Studio.

The function uses one configured Gemini key and reports quota exhaustion. It does not rotate keys across accounts. Quota reset timing depends on the provider. Keys shared in chat should be replaced before production use.

The GitHub Pages deployment alone cannot run the Edge Function. Local tracking works without it. AI requests and shared rankings require a signed-in Supabase account.

## Verification

Run the JavaScript syntax checks and mocked coach tests with Node 22 or newer.

```sh
node --check app.js
node --check fitness-features.js
node --experimental-strip-types --test tests/coach.test.mjs
```

The coach tests use simulated Gemini responses. A live end-to-end check requires the deployed function, a configured Gemini key and a Supabase account.

## Features

- **User accounts (Supabase Auth):** Sign up with name, email, and password. Each person only sees their own private workouts, nutrition checks, and personal records (enforced with PostgreSQL Row Level Security).
- **Daily dashboard:** Opens to today's date with a progress ring, daily completion percentage, workout & nutrition checklists, week/day navigation, historical date jump picker, and Sunday rest day handling.
- **Weekly workout split:** Monday–Saturday Push/Pull/Legs schedule (Push A, Pull A, Legs A, Push B, Pull B, Legs B) + Sunday Rest. All 35 exercises target **3 sets × 12–15 reps**, with optional form tips and alternatives.
- **Progression tracker:** Log date, exercise, and 3 sets of weight & reps. Every save appends a new historical session (never overwrites old records). Includes previous session summary, personal best weight, smart progression suggestions (tells you when all 3 sets hit 15 clean reps!), interactive SVG weight/volume chart, and mobile-friendly history cards with optional delete.
- **Nutrition checklist:** Indian vegetarian + eggs daily checklist (Breakfast, Lunch, Gym snack, Dinner, Protein goal, Water, Creatine) plus a quick food guide (oats, milk, eggs, dal, rice, roti, paneer, soya chunks, curd, bananas, vegetables).
- **Local preservation & backups:** Existing v1/v2 browser local storage records migrate automatically to v3. When you sign in to Supabase, you can import your local records into your cloud account in one tap. Export/import JSON backups anytime.
- **Installable feel:** Includes `manifest.json` and `favicon.svg` so you can add it to your phone's home screen.

## Project structure

```text
Daily Fitness Pro/
├── index.html          # App shell, views, and account modals
├── styles.css          # Responsive forest-green, cream & lime styling
├── app.js              # Tracking logic, charts, local migration & Supabase sync
├── fitness-features.js # Athlete profiles, leaderboard and coach UI
├── config.js           # Public Supabase URL & anon/publishable key
├── config.example.js   # Example template for config.js
├── manifest.json       # Web app manifest for mobile home screen
├── favicon.svg         # App icon
├── supabase/
│   ├── schema.sql      # Complete database schema
│   ├── fitness-update.sql # Existing project update
│   └── functions/fitness-coach/ # Gemini Edge Function
└── README.md
```

## Quick start (local mode)

You can open `index.html` in a browser (or run a small local server like `python3 -m http.server 8000`) with zero setup. While `config.js` is blank, everything saves safely on your device in browser local storage.

## Connect Supabase (accounts & cloud sync)

1. **Create a Supabase project** at [supabase.com](https://supabase.com).
2. **Run the database schema:**
   - Open your project in the Supabase Dashboard.
   - Go to **SQL Editor** → **New query**.
   - Paste the entire contents of `supabase/schema.sql` and click **Run**.
   - This creates:
     - `profiles` (auto-created on sign-up via trigger)
     - `exercises` (seeded with all 35 exercises)
     - `workout_sessions`
     - `working_sets`
     - `daily_checks`
     - Row Level Security (RLS) policies so each user can only access their own records.
3. **Add your project keys to `config.js`:**
   - Go to **Project Settings → API** in Supabase.
   - Copy your **Project URL** and your **anon / publishable key**.
   - Open `config.js` and paste them in:
     ```js
     window.DAILY_FITNESS_CONFIG = {
       supabaseUrl: 'https://YOUR-PROJECT-ID.supabase.co',
       supabaseAnonKey: 'YOUR-PUBLIC-ANON-OR-PUBLISHABLE-KEY'
     };
     ```
   - **Important:** Never put your `service_role` / secret key in `config.js` or any frontend file. The app actively blocks `service_role` JWTs if pasted by mistake.
4. **Configure Auth URLs in Supabase:**
   - Go to **Authentication → URL Configuration**.
   - Set **Site URL** to your deployed site URL (e.g. `https://your-username.github.io/daily-fitness-pro/`).
   - Add your local test URL (e.g. `http://localhost:8000`) and deployed URL to **Redirect URLs**.
   - Optional for friends testing quickly: in **Authentication → Providers → Email**, you can keep email confirmation enabled (recommended for production) or toggle it off during initial testing.

## Deploy as a static website

This app has no build step. Upload the files directly via Git to any static host:

### GitHub Pages
1. Create a new repository on GitHub (for example `daily-fitness-pro`).
2. Push this folder:
   ```bash
   git add .
   git commit -m "Deploy Daily Fitness Pro"
   git remote add origin https://github.com/<your-username>/daily-fitness-pro.git
   git push -u origin main
   ```
3. In GitHub, open **Settings → Pages**.
4. Under **Build and deployment**, select **Deploy from a branch**, choose `main` and `/ (root)`, then click **Save**.
5. Your app will be live at `https://<your-username>.github.io/daily-fitness-pro/`.

### Netlify / Vercel / Cloudflare Pages
- Connect your GitHub repository.
- Leave **Build command** empty.
- Set **Output / Publish directory** to `.` (or `/` root).
- Deploy!

> **Note:** `supabaseUrl` and `supabaseAnonKey` are public browser keys designed to be shipped in static sites because PostgreSQL Row Level Security protects every user's rows. Always double-check that `supabase/schema.sql` has been run so RLS is enabled.

## Data behavior & backups

- **Workout ticks vs. weight logs:** Checking off an exercise on Today/Workout is tracked separately from saving sets in Progression.
- **No automatic overwrites:** Saving a session in Progression always adds a new historical row (even multiple entries on the same day).
- **Beyond 12 weeks:** You can navigate past Week 12 indefinitely forward, or backward to earlier weeks and jump to any date using the calendar button.
- **Permanent history:** Entries stay until you explicitly tap **Delete** on a history card.
- **Backups:** Tap **Save backup** in the footer (or Account modal) to download a JSON backup. Tap **Restore** to import both new v3 backups and older v1/v2 backups.

## Training & nutrition notes

- **Schedule:** Mon Push A · Tue Pull A · Wed Legs A · Thu Push B · Fri Pull B · Sat Legs B · Sun Rest.
- **Target:** 3 sets × 12–15 reps per exercise. Use `0 kg` for bodyweight exercises and weight per hand for dumbbells.
- **Progression cue:** When all 3 sets hit 15 clean reps comfortably, the app suggests increasing the weight slightly next session.
- **Diet focus:** Indian vegetarian food plus eggs (oats, milk, eggs, dal, rice, roti, paneer, soya chunks, curd, bananas, vegetables). On Sunday rest days, the gym snack is automatically skipped.

### Exercise diagram checks

Run `node --test tests/exercise-motion.test.mjs` to check catalog coverage, joint segment lengths, position direction and SVG playback. Run `node scripts/audit-exercise-motion.cjs /tmp/fitness-motion-audit` to generate start, middle and end contact sheets for visual review.

Technique references used for general form guidance include [ACE beginner strength training](https://www.acefitness.org/resources/everyone/blog/3714/beginner-strength-training-workout/), [Muscle & Strength seated leg curl](https://www.muscleandstrength.com/exercises/seated-leg-curl), [leg extension](https://cdn.muscleandstrength.com/exercises/leg-extension.html) and [overhead rope extension](https://www.muscleandstrength.com/exercises/overhead-tricep-extension.html). Automated geometry checks cannot establish individual safety or replace a trainer’s review.

## Exercise library character previews

The library includes rendered exercise previews based on the locally supplied Renderpeople Nathan character. Each preview has nine positions and eight camera angles. Open Exercise library, drag the preview or use Rotate left and Rotate right, then play or scrub the movement. Dead Bug includes a second side.

The images are illustrative, generated from the app's movement definitions. They have not been independently reviewed by a qualified trainer. Follow the written setup and safety cues and verify technique with a trainer. The viewer uses pre-rendered images, so rotation is in 45-degree steps.

The licensed FBX and its textures remain local and are excluded from Git. Only the rendered images are included in the app. Review [Renderpeople's terms](https://renderpeople.com/general-terms-and-conditions/) before publishing. The preview images load on demand and the service worker retains up to four recently loaded image sets.

### Regenerating previews

With a licensed copy of the same Nathan FBX and Blender installed, run the following from the project directory. Replace the FBX and Blender paths with your local paths.

```sh
node scripts/export-exercise-poses.cjs /tmp/fitness-poses.json
export FITNESS_FBX="/path/to/rp_nathan_animated_003_walking.fbx"
export FITNESS_POSES=/tmp/fitness-poses.json
export FITNESS_RENDER_DIR=/tmp/fitness-renders
/path/to/Blender -b -t 4 --python-exit-code 1 -P scripts/render-exercise-frames.py
swift scripts/build-exercise-atlases.swift "$FITNESS_RENDER_DIR" assets/exercise-renders
```

The renderer expects the Nathan skeleton and companion textures. The atlas builder requires macOS. After changing the images, increment the render cache version in `sw.js`.
