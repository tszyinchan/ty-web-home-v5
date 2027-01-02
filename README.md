# ty-web-home-v5

Personal portfolio and read-only public blog for TY Chan (`https://tychan.net`), built with Angular 21 (standalone, zoneless), static prerendering, Supabase, and Cloudflare Pages Functions.

## Requirements

- Node.js `^20.19.0 || ^22.12.0 || >=24.0.0` (matches Angular 21)
- npm 11 (repo uses `npm@11.4.2`)

## Local setup

Install dependencies:

```bash
npm install
```

Create `src/environments/environment.ts` (gitignored, not committed to the repo):

```ts
export const environment = {
  supabaseUrl: 'https://<project-ref>.supabase.co',
  supabaseKey: '<anon-jwt-or-sb_publishable-key>',
};
```

Start the dev server:

```bash
npm start
```

Open `http://localhost:4200/`.

## Routes and rendering

| Route | Render mode | Notes |
| :--- | :--- | :--- |
| `/`, `/apps`, `/work`, `/case/:slug`, `/contact`, `/sitemap` | Prerendered | Static HTML generated at build time |
| `/blog`, `/blog/:slug` | `RenderMode.Client` | Rewritten at the edge by Cloudflare Pages Functions for SEO meta, `BlogPosting` JSON-LD, and crawler fallback HTML |
| Unknown static paths | Static `404.html` | Served with HTTP 404 by Cloudflare Pages (`public/404.html`) |

## Data sources (read-only)

Supabase provides two read-only sources (RLS should allow read-only access only):

- `public.tyweb_v5_settings` for site links, notice bar, and popup settings (`singleton_key = 1`, `status = 1`, `deleted_at is null`).
- `public.tyapp_blog_post_public` (read-only view) for published blog posts on `/blog` and `/blog/:slug`.

Case studies, app entries, version info (`APP_CONFIG.version`), and page copy live in `src/app/app.constants.ts`. Reference scene concepts live in `docs/design/scenes/`.

## Cloudflare Pages deployment and Functions

Build settings in Cloudflare Pages:

- Build command: `npm run build`
- Output directory: `dist/ty-web-home-v5/browser`

Required environment variables in Cloudflare Pages:

- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_KEY`: Public anon JWT or publishable key (`sb_publishable_*`)

Edge functions under `functions/` read `index.csr.html` from the built output and handle dynamic SEO metadata and sitemap generation:

- `functions/blog/index.ts` serves `/blog`
- `functions/blog/[slug].ts` serves `/blog/:slug` with 200 / 404 / 503 status codes, `BlogPosting` JSON-LD, and escaped Markdown fallback HTML
- `functions/sitemap.xml.ts` serves `/sitemap.xml` (overrides `public/sitemap.xml` on Cloudflare Pages; `public/sitemap.xml` stays as a static fallback for non-Pages hosting)

Shared site constants are imported directly from `src/app/app.constants.ts` and `src/app/core/models/blog.models.ts`. Static headers (`X-Content-Type-Options`, `Referrer-Policy`, asset caching) live in `public/_headers`.

## Commands

- `npm start`: run local dev server
- `npm run build`: build browser bundle, server bundle, and prerendered static routes into `dist/`
- `npm test`: run unit tests with Vitest (no `.spec.ts` files are currently in `src/`)
- `npm run serve:ssr:ty-web-home-v5`: run the built Node Express SSR server (`src/server.ts`) locally; this does not execute Cloudflare Pages Functions under `functions/`
