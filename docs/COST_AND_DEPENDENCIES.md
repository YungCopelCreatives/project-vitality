# Cost and dependency register

Goal: recurring cost as close to **R0/month** as possible for one user, with no paid AI, food or fitness APIs.
Prices and limits were checked in December 2026. Free tiers change and are never unlimited, so re-check them before launch.

## Runtime services

| Service | Why it's needed | Free tier | If the free tier is exceeded | How to replace it |
|---|---|---|---|---|
| **None (device mode)** | Without Supabase keys the app stores everything in the browser (localStorage + IndexedDB). | Free | n/a | n/a |
| **Supabase** (optional, cloud mode) | Accounts (Auth), Postgres database with Row Level Security, private photo storage. | Free plan: 500 MB database, 1 GB file storage, 50,000 monthly active users, 2 active projects per org. Free projects **pause after 7 days without activity**. | Writes are refused once you pass the quota. Upgrading to Pro costs about US$25/month (roughly R450). | Any Postgres + S3-compatible storage. The data layer is one file (`lib/store/supabase.ts`) behind a small interface. |
| **Vercel** (hosting) | Serves the Next.js app and static assets over HTTPS. | Hobby plan: free for personal, non-commercial use, with generous bandwidth. | Commercial use or heavy traffic needs Pro (about US$20 per member per month). | Netlify, Cloudflare Pages or a Hostinger VPS (`npm run build && npm start`). |
| **Google Fonts (Inter)** | Font file, downloaded once **at build time** and self-hosted by Next.js. | Free | n/a | Any self-hosted font. |

## Libraries (all open source, no licence fees)

| Package | Licence | Purpose |
|---|---|---|
| next, react, react-dom | MIT | App framework |
| @supabase/supabase-js | MIT | Database/auth client (only used in cloud mode) |
| lucide-react | ISC | Icons |
| tailwindcss | MIT | Styling |
| typescript, tsx | Apache-2.0 / MIT | Type checking, tests |

## Deliberately not used

- **AI APIs:** coaching is a deterministic rules engine (`lib/coach.ts`). If optional AI is ever added it must be off by default, keep keys server-side, have a spending cap, and never receive sexual-health data without explicit consent.
- **Food/nutrition APIs:** the South African food list ships with the app (`lib/data/foods.ts`), and users can add or correct foods.
- **Fitness/wearable APIs:** activity, steps and resting heart rate are entered manually.
- **Grocery price APIs:** prices are manual estimates that you can edit per food.
- **Push notification servers:** reminders fire while the app is open or running in the background. There's no server, so there's no cost.
- **Analytics/trackers:** none.

## Graceful degradation

- If Supabase is unreachable, screens show an error state and no fabricated data. Device mode needs no network once loaded.
- The service worker caches the app shell and static assets so the app opens offline. It **never** caches API responses, so no health data lands in the cache.
- Unsplash photos are bundled in `/public/img` (Unsplash Licence, free commercial use), so there's no runtime image CDN dependency.

## Photo credits (Unsplash Licence)

- Home hero: photo by mehdi pezhvak (`photo-1754475096386-b7a2a45a91fb`)
- Exercise hero: photo by Steven Erixon (`photo-1528720208104-3d9bd03cc9d4`)
- Meals: Olga Petnyunene, Ani Augustine, Valentin, Christina Rumpf, micheile henderson
