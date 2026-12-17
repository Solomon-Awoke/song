# Orthodox Hymns

A web app for finding and reading Ethiopian Orthodox Tewahedo hymns (mezmur) in Amharic and English.

**Live site:** [song-henna.vercel.app](https://song-henna.vercel.app)
**Built by:** [Solomon Awoke](https://soulluos.netlify.app)

![Home page](docs/screenshots/home.jpg)

<!-- Add more screenshots here: a song page with lyrics, search results, the admin dashboard. -->

## Why I built it

I built this for my church community: zemarian, deacons, and anyone who wants to learn our mezmur. Finding a hymn used to mean flipping through worn booklets, digging through random PDFs, or searching Telegram and YouTube. That is a lot of noise when you just want to prepare before Liturgy.

So I put the hymns in one place, with search and both Amharic and English. The hard part was getting Ge'ez and Amharic text to look right on every phone. I also wanted it to feel calm and simple, not like another busy app.

## Features

- **Browse by category.** Hymns are grouped into categories like praise, wedding, repentance, Timket and Kidase.
- **Search.** Fuzzy search over titles, lyrics and tags in both Amharic and English, built with Fuse.js. Small typos still find the right hymn.
- **Amharic and English.** The whole interface switches between the two. The app picks a language from your browser and remembers your choice.
- **Readable Ge'ez text.** Lyrics use Noto Sans Ethiopic so the script renders the same on every device.
- **Song page tools.** Auto-scroll with adjustable speed, share or copy a link, and download the hymn as a styled PDF.
- **Accounts.** Sign up with email and password, or sign in with Google.
- **Favorites and playlists.** Signed-in users can save hymns and group them into their own playlists.
- **Community submissions.** Any signed-in user can submit a hymn. It stays hidden until an editor or admin approves it.
- **Admin dashboard.** Add, edit and delete hymns, manage categories, change user roles, review the moderation queue, and bulk import hymns from a PDF.
- **SEO basics.** A sitemap, robots.txt and page metadata for every hymn.

## Tech stack

- **Framework:** Next.js 16 (App Router), React 19, TypeScript
- **Styling:** Tailwind CSS 4
- **Database:** MongoDB with Mongoose
- **Auth:** NextAuth (Auth.js v5) with Google and email/password, passwords hashed with bcrypt
- **Languages:** next-intl
- **Search:** Fuse.js
- **PDF:** pdf-parse for importing, jsPDF and html2canvas for exporting
- **Validation:** Zod
- **Hosting:** Vercel

## Run it locally

You need Node.js 20 or newer and a MongoDB database (local, or a free MongoDB Atlas cluster).

```bash
git clone https://github.com/Solomon-Awoke/song.git
cd song
npm install            # or: bun install
cp .env.example .env.local
```

Fill in `.env.local` (see below), then start the dev server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Adding some data

The database starts empty. You have two options:

- Run `npx tsx scripts/seed-atlas.ts` with `MONGODB_URI` set. It loads the 9 categories and 10 sample hymns. **It deletes existing songs and categories first**, so only use it on an empty or test database.
- Or create an account, set your user's `role` to `admin` in the `users` collection, and add categories and hymns from `/admin`.

### Environment variables

| Name | Required | What it's for |
| --- | --- | --- |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `AUTH_SECRET` | Yes | Secret NextAuth uses to sign sessions. Generate one with `npx auth secret` |
| `GOOGLE_CLIENT_ID` | For Google sign-in | Google OAuth client ID |
| `GOOGLE_CLIENT_SECRET` | For Google sign-in | Google OAuth client secret |
| `NEXT_PUBLIC_APP_URL` | No | Public URL of the site, used in the sitemap and share links. Defaults to `http://localhost:3000` |

Never commit `.env.local`. It is already in `.gitignore`.

## Project structure

```
src/
  app/
    (public)/     home, browse, search, song pages, favorites, playlists
    (auth)/       login, register, password reset
    (admin)/      admin dashboard
    api/          REST routes for songs, categories, playlists, favorites, auth
  components/     UI, layout and song components
  lib/            database, auth, search, PDF import and export
  models/         Mongoose models: Song, Category, User, Playlist
messages/         Amharic and English text
scripts/          seed scripts
```

## What's next

These are plans, not built yet:

- Organizing hymns by the church calendar
- Audio that follows along with the lyrics
- Offline use

## Author

Solomon Awoke. See more of my work at [soulluos.netlify.app](https://soulluos.netlify.app) or on [GitHub](https://github.com/Solomon-Awoke).
