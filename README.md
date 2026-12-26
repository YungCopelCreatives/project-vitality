# Project Vitality

A private, mobile-first PWA for men's body transformation, training, nutrition and wellness. A product of **Open Success**.

- **Body:** weight with a 7-day average, waist, optional neck/hip, US Navy body-fat *estimate*, private progress photos with a before/after slider, and milestones. Weight is never the only measure of success.
- **Nutrition:** Mifflin-St Jeor targets with a capped deficit (300–500 kcal), protein-first macros, a South African food list (pap, samp, wors, chakalaka, morogo, amasi and more) with editable estimates, custom foods, saved meals, and a budget-aware meal planner with a shopping list.
- **Training:** 6 programmes, a generator that uses your equipment, experience, time and recovery, live sessions (timer, rest timer, pause/resume/finish/cancel), progressive overload that never increases weight after pain or poor recovery, PRs and history.
- **Men's Performance:** opt-in and locked by default. Private check-ins (libido, erection quality, morning erections, confidence, energy, stress), cardio health, a guided pelvic-floor player that emphasises relaxation, and evidence-based education. Never on the home screen unless enabled, never in notifications, never exported unless you ask.
- **Recovery:** sleep, stress, fatigue, rest days, and a clinician lab-results journal (no interpretation).
- **Coach:** a deterministic rules engine and weekly written report built only from recorded data. No AI.
- **Analytics:** time filters, 8 switchable metrics, CSV export, and print-to-PDF.
- **Privacy:** JSON/CSV export, delete sensitive data, delete photos, delete account. Designed with POPIA in mind.

## Run locally

```bash
npm install
npm run dev        # http://localhost:3000
npm test           # calculation, generator, planner and coach tests
npm run build
```

With no environment variables the app runs in **device mode**: no account, and everything is stored in the browser.

## Turn on accounts and sync (Supabase)

1. Create a Supabase project (free plan is fine).
2. Run `supabase/migrations/20261225000000_init.sql` in the SQL editor, or `supabase db push`. This creates every table with Row Level Security (`user_id = auth.uid()`), the private `progress-photos` bucket and the `delete_my_account()` function.
3. Under Authentication → URL configuration, set the Site URL to your deployed URL.
4. Copy `.env.example` to `.env.local` and fill in:

| Variable | Where | Notes |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Project settings → API | Public |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Project settings → API → anon/publishable key | Public. Safe only because of RLS |

**Never** put the service-role key in this app. No server code needs it.

## Deploy (Vercel)

1. Import the repo in Vercel (framework: Next.js, defaults are fine).
2. Add the two environment variables above (or none, for device mode).
3. Deploy. The app is installable: Share → Add to Home Screen on iPhone, or Install app on Android/Chrome.

## iPhone and Android apps (Capacitor)

The same code ships as store apps. `npm run build:native` makes a static bundle in `out/`, and Capacitor wraps it in `ios/` and `android/`. Inside the app: reminders are native local notifications (they arrive when the app is closed, generic text only), device-mode data is mirrored to native storage, and logging a set gives haptic feedback.

```bash
npm run cap:sync          # build the bundle and copy it into ios/ and android/ (needs Node 24+)
npx cap open android      # Android Studio
npx cap open ios          # Xcode (Mac only)
```

- GitHub Actions builds a debug APK on every push to `main` (`.github/workflows/android.yml`). Set the two Supabase values as repository *variables* to build a cloud-mode app.
- `appId` in `capacitor.config.ts` is a placeholder (`com.opensuccess.vitality`). It becomes permanent at the first store upload, so set the real one when the app is named.
- Store accounts: Apple Developer Program (US$99/year), Google Play (US$25 once). iOS builds need Xcode on a Mac or a cloud Mac build service.
- Before submission: privacy policy URL, App Store privacy labels / Play data-safety form (health and fitness data, not used for tracking or advertising), age rating (expect 17+ because of the sexual-health section), screenshots.

## Project layout

```
app/(app)/…        screens (home, body, nutrition, training, performance, recovery, analytics, profile, learn)
app/onboarding     8-step onboarding
components/        UI kit (cards, rings, charts, sheets), log sheets, photos, pelvic player
lib/calc.ts        BMI, BMR/TDEE, targets, Navy body fat, moving averages, trend, e1RM
lib/coach.ts       rules engine + weekly summary
lib/programmes.ts  programmes + workout generator
lib/nutrition.ts   food merge/search + meal planner
lib/store/         data layer: device (localStorage/IndexedDB) or Supabase
supabase/          SQL migration
docs/              cost and dependency register
```

## Health and safety

Project Vitality is a wellness and fitness tool, **not a medical device**. It doesn't diagnose erectile dysfunction, low testosterone, cardiovascular disease, hormonal disorders or infertility, makes no enlargement promises, and never recommends stopping prescribed medication. Repeated erection difficulties or pelvic-floor pain trigger a recommendation to see a professional.
