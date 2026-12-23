# ty-web-home-v5

Personal portfolio and read-only public blog for TY Chan (`https://tychan.net`), built with Angular 21 (standalone, zoneless), static prerendering, Supabase, and Cloudflare Pages Functions.

## Local setup

Install dependencies:

```bash
npm install
```

Create `src/environments/environment.ts` (gitignored, not committed to the repo):

```ts
export const environment = {
  supabaseUrl: 'https://<project-ref>.supabase.co',
  supabaseKey: '<public-anon-or-publishable-key>',
};
```

Start the dev server:

```bash
npm start
```

Open `http://localhost:4200/`.

## Data sources (read-only)

Supabase provides two read-only sources:

- `public.tyweb_v5_settings` for site links, notice bar, and popup settings (`singleton_key = 1`, `status = 1`, `deleted_at is null`).
- `public.tyapp_blog_post_public` (read-only view) for published blog posts on `/blog` and `/blog/:slug`.

Case studies and page copy live in `src/app/app.constants.ts`.

## Cloudflare Pages Functions

Edge functions under `functions/` handle dynamic SEO metadata and sitemap generation for blog routes:

- `functions/blog/index.ts` serves `/blog`
- `functions/blog/[slug].ts` serves `/blog/:slug` with 200 / 404 / 503 status codes
- `functions/sitemap.xml.ts` serves `/sitemap.xml` (overrides `public/sitemap.xml` on Cloudflare Pages; `public/sitemap.xml` remains a static fallback for non-Pages hosting)

Required environment variables in Cloudflare Pages:

- `SUPABASE_URL`: Supabase project URL
- `SUPABASE_KEY`: Public anon JWT or publishable key (`sb_publishable_*`)

Shared site constants are imported directly from `src/app/app.constants.ts` and `src/app/core/models/blog.models.ts`.

## Commands

- `npm start`: run local dev server
- `npm run build`: build browser bundle, server bundle, and prerendered static routes into `dist/`
- `npm test`: run unit tests with Vitest
- `npm run serve:ssr:ty-web-home-v5`: run the built Node Express SSR server locally
