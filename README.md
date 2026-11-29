# td

The Taboo Toybox front end: a Next.js port of the original Bootstrap HTML template.

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4**
- **shadcn/ui** (Radix base) in `src/components/ui`
- **lucide-react** icons

The backend is [Supabase](https://supabase.com) (Postgres with row-level security, Auth and Storage).

**Saved to Supabase:** sign up, sign in, sign out, forgot password (sends the reset email), the feed, the profile's own posts, creating posts with an optional image, post likes, comments, direct messages (start a chat by username, send, read state), account settings (names, username, phone, birthday, overview, password), notification and messaging preferences, profile picture and cover photo, and private photo albums (upload, delete, make profile picture or cover).

**Still placeholder** (read from `src/lib/data.ts`, not saved yet): the profile's About, Connections and Activity pages and the profile aside (experience, friends, interests), the navigation categories, the top buyers panel, notifications, comment likes and nested replies, post sharing, "Load more", the call buttons and the emoji and attach buttons in chats, the close-account and log-out-of-other-sessions actions, and the privacy action rows. Sign-up's account type isn't stored, and email changes aren't available yet. Chats don't update live; the messenger polls every 15 seconds.

## Backend setup

1. Copy `.env.example` to `.env.local` and set `NEXT_PUBLIC_SUPABASE_URL` and `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` (the publishable key, `sb_publishable_...`). Never put the `service_role` or secret key in any `NEXT_PUBLIC_` variable, and never commit `.env.local`.
2. Apply the schema in `supabase/migrations/` to the project. Uploads go straight from the browser to Storage, so the bucket policies in the migration must be in place. Migration `0001` creates the tables, row-level security policies, the signup trigger that creates `profiles` and `user_settings`, and the storage buckets `avatars`, `covers`, `post-images` (public read) and `photos` (private).
3. Add `http://localhost:3000` (and your production URL) to the allowed redirect URLs under Supabase Auth settings. The reset email link has no reset-password page to land on yet.

Auth is checked in `src/proxy.ts`. It refreshes the session cookie and sends signed-out visitors to `/sign-in`. Server reads live in `src/lib/social.ts`, and server actions in `src/lib/actions/`. Supabase clients are in `src/lib/supabase/`.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
npm run build    # production build
npm run lint
```

## Pages

| Route | Was |
| --- | --- |
| `/` | `index.html` (feed) |
| `/profile` | `my-profile.html` |
| `/profile/about` | `my-profile-about.html` |
| `/profile/connections` | `my-profile-connections.html` |
| `/profile/activity` | `my-profile-activity.html` |
| `/albums` | `albums.html` |
| `/messaging` | `messaging.html` (`?chat=<id>` opens a thread) |
| `/posts/[id]` | `post-details.html` |
| `/settings` | `settings.html` |
| `/privacy-and-terms` | `privacy-and-terms.html` |
| `/sign-in`, `/sign-up` | `sign-in.html`, `sign-up.html` |
| `/forgot-password` | `forgot-password.html` and `forgot-password-advance.html` |
| 404 | `error-404.html` |

The marketplace navbar from `TopNavbar.html` / `activity-feed.html` is the site header (`src/components/site-header.tsx`). `card.html` was a standalone component demo with broken image paths and was not ported.

## Where things live

- `src/app/(app)/` – pages with the site header and floating chat button
- `src/app/(auth)/` – centered auth pages without the header
- `src/components/` – shared pieces (post card, composer, sidebars, messenger, settings panels)
- `src/lib/data.ts` – placeholder content for the parts that are not wired to Supabase yet
- `src/lib/social.ts`, `src/lib/actions/` – Supabase reads and mutations
- `src/lib/database.types.ts` – database types (regenerate after schema changes)
- `src/app/globals.css` – theme colors (dark, violet accent, from the old `custom.css`)
- `public/images/` – images carried over from `assets/images`
