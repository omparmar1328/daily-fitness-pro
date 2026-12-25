# Daily Fitness Pro

A mobile-friendly fitness tracking web app designed for simple daily check-ins, workout logging, Indian vegetarian + eggs nutrition tracking, and permanent weight progression history — powered by **Supabase** (with seamless offline local storage support).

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
├── config.js           # Public Supabase URL & anon/publishable key
├── config.example.js   # Example template for config.js
├── manifest.json       # Web app manifest for mobile home screen
├── favicon.svg         # App icon
├── supabase/
│   └── schema.sql      # Complete database tables, triggers, indexes & RLS policies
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
