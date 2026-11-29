# td

The Taboo Toybox front end: a Next.js port of the original Bootstrap HTML template.

- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4**
- **shadcn/ui** (Radix base) in `src/components/ui`
- **lucide-react** icons

There is no backend or database yet. Every page reads placeholder content from `src/lib/data.ts`, and the interactive bits (posting, liking, commenting, sending messages, settings toggles) only keep state in the browser tab. The sign-in, sign-up and forgot-password forms are UI only and send nothing anywhere.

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
- `src/lib/data.ts` – placeholder content; swap this for real data when a backend is added
- `src/app/globals.css` – theme colors (dark, violet accent, from the old `custom.css`)
- `public/images/` – images carried over from `assets/images`
