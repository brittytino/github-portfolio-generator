# BYOP - Build Your Own Portfolio

BYOP (DevfolioX) is a free, open source portfolio generator for developers. Sign in with GitHub, import
projects, choose a design and publish at `https://your-site/username`.

There is no paid tier. Every template and feature is available to everyone, and the whole stack runs on
free plans or on your own machine.

## Features

**Design**

- 26 templates. Five contain a playable game (Pixel Village, Night Drive, Pixel Quest, Neon Arcade, Toy Box),
  seven are interactive scenes or picture-led (Character Select, Case Board, Deep Dive, Space Explorer,
  Collector Deck, Project City, Prism Studio), and the rest are classic layouts:
  Cinematic, Bento, Editorial, Executive, Monolith, Atelier, Terminal, Code Editor,
  Career Timeline, Front Page, Split Screen, Minimal, Retro Desktop and Project Showcase
- Generated artwork for every project without a screenshot, colored by the palette and stable per title
- 12 color palettes, a custom accent color and 4 font choices, all of which work with every template
- Light and dark mode, live preview with your own content, public gallery at `/templates`
- Reorder or hide sections

**Content**

- Profile, skills, 12 kinds of links, experience, education, certifications and testimonials
- Projects with screenshots, featuring, hiding, ordering and GitHub star counts
- Import up to 50 GitHub repositories at once

**Sharing**

- Printable resume at `/username/resume` and [JSON Resume](https://jsonresume.org) at `/username/resume.json`
- Generated share image, custom search title and description, sitemap and structured data
- QR code, share links and a README badge

**Running it**

- Contact form with a dashboard inbox, spam trap and rate limits. SMTP is optional
- Analytics with daily views, unique visitors, referrers and devices. No cookies, no stored IP addresses
- Export as a backup, static HTML site, GitHub profile README or JSON Resume. Restore backups, delete your account

## Run it for free

| Part | Free option |
| --- | --- |
| Hosting | Vercel Hobby (non-commercial use), or Docker on your own machine |
| Database | Neon free plan, or any PostgreSQL 13+ |
| Sign-in | GitHub OAuth app |
| Contact messages | Built-in inbox, no email provider needed |

### Local setup

```bash
npm install
cp .env.example .env.local   # then fill in the values
npm run db:setup
npm run dev
```

Create a GitHub OAuth app at <https://github.com/settings/developers> with the callback URL
`http://localhost:3000/api/auth/callback/github`. Generate `NEXTAUTH_SECRET` with `openssl rand -base64 32`.

### Docker

Put `POSTGRES_PASSWORD`, `NEXTAUTH_SECRET`, `GITHUB_ID` and `GITHUB_SECRET` in `.env`, then:

```bash
docker compose up --build
```

### Vercel and Neon

1. Import the repository into Vercel.
2. Add the variables from `.env.example`. `NEXTAUTH_URL` and `NEXT_PUBLIC_APP_URL` are your site's address.
3. Run `npm run db:setup` with the production `DATABASE_URL`.
4. Set the OAuth app's callback URL to `https://your-domain/api/auth/callback/github`.

### Staying inside Vercel Hobby

- Public portfolios, resumes and share images are built on the first visit, then served from the CDN. Saving
  in the dashboard refreshes them (`src/lib/public-pages.ts`), with a second pass 4 seconds later. If you edit
  the database directly, visitors can see the old page for up to a day.
- The home page, template gallery and template demos are static.
- A visit to a portfolio runs one function, to count the view, at most once per 30 minutes per tab.
- Owner previews live at `/<username>/preview`. Do not read cookies or the query string in
  `src/app/[username]/page.tsx`: that would make every visit run a function again.
- Images are compressed in the repository and skip Vercel's metered image optimizer.

## Upgrading an existing site

**Run `npm run db:setup` against the production database before deploying a new version.** The script only
adds what is missing and can be run repeatedly. The app reports an error instead of running on an outdated schema.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `NEXTAUTH_URL`, `NEXTAUTH_SECRET` | Yes | Sessions |
| `GITHUB_ID`, `GITHUB_SECRET` | Yes | GitHub sign-in |
| `DATABASE_URL` | Yes | Neon or any PostgreSQL |
| `NEXT_PUBLIC_APP_URL` | Yes, for your own domain | Public links. Read at build time |
| `GITHUB_OAUTH_SCOPE` | No | Add `repo` to list private repositories |
| `GITHUB_API_URL` | No | GitHub Enterprise API address |
| `SMTP_*` | No | Also forward contact messages by email |

## Development

| Command | Purpose |
| --- | --- |
| `npm run lint`, `npm run typecheck`, `npm test` | Checks, also run in CI |
| `npm run db:setup`, `npm run db:check` | Apply and verify `db/schema.sql` |

`GET /api/health` returns 200 when the database is reachable and its schema is current.

### Adding a template

1. Add an entry to `TEMPLATES` and `DEMO_PALETTES` in `src/lib/templates.ts`.
2. Write the component in `src/components/portfolio/modern-templates.tsx`, or `game-templates.tsx` or `play-templates.tsx` for
   illustrated ones (drawings live in `art/`, games in `games/`). It receives a `PortfolioView`, in
   which hidden sections are already empty and links are already checked.
3. Register it in `src/components/portfolio/public-portfolio-template.tsx`. TypeScript reports a missing entry.
4. Create its gallery picture: `npm run build && npm start`, then `npm run templates:thumbnails` (needs Playwright).

### Adding a palette

Add it to `PALETTES` in `src/lib/templates.ts` and add matching `.theme-<id>` rules to `src/app/globals.css`.

## License

See [LICENSE](LICENSE).
