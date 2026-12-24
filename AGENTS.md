# ty-web-home-v5 Agent Rules

## Response Language & Writing Style
- Respond in Traditional Chinese (繁體中文) by default, even when prompted in English. Respond in English only when explicitly asked.
- Keep code, file paths, commands, error messages, and technical terms (library/API names) in English.
- Keep responses, docs, comments, and commit messages short, direct, and plain.
- Never use em dashes (U+2014) or `**Bold label:**` bullet points in any language.

## Token Efficiency & Navigation
- Use the Codebase Map below to open target files directly instead of running broad directory scans. Batch independent reads, searches, and edits in parallel.
- Never read or search `repomix-output.xml` (stale snapshot), `dist/`, `.angular/`, `node_modules/`, or `package-lock.json` unless explicitly asked.

## Project Context & Scope Guardrails
- Personal portfolio and read-only public blog (`https://tychan.net`) maintained by one developer: Angular 21 (zoneless, standalone, static prerendering), read-only Supabase, and Cloudflare Pages Functions.
- Strictly read-only: no admin UI, no CRUD/mutations, no forms (`ReactiveFormsModule` or template forms), no soft-delete RPCs, no Angular Material, no i18n frameworks, and no speculative layered abstractions.

## Codebase Map
- `src/app/app.constants.ts`: `SITE_URL`, `APP_CONFIG` (version single source of truth), `SEO_DEFAULTS`, `HOME_COPY`, `ABOUT_COPY`, `CASE_STUDIES`, `BACKGROUND_LIST`, `UI_COPY`.
- `src/app/app.routes.ts` & `src/app/app.routes.server.ts`: `/`, `/projects`, `/case/:slug`, `/about`, `/sitemap` prerendered; `/blog` and `/blog/:slug` client-rendered (`RenderMode.Client`).
- `src/app/core/models/site.models.ts`: `RecordStatus.Active`, `SETTINGS_SINGLETON_KEY`, `SITE_SETTINGS_TABLE`, `SITE_SETTINGS_COLUMNS`, site interfaces.
- `src/app/core/models/blog.models.ts`: `BLOG_POST_PUBLIC_VIEW`, `BLOG_POST_PUBLIC_COLUMNS`, `BlogListResult`, `BlogPostResult`, `normalizeBlogPost`.
- `src/app/core/services/`: `supabase.service.ts`, `site-settings.service.ts`, `blog.service.ts`, `markdown.service.ts`, `seo.service.ts`, `theme.service.ts`, `text-size.service.ts`.
- `src/app/features/`: routed pages (`home`, `projects`, `case-study`, `blog-list`, `blog-post`, `about`, `site-map`).
- `src/app/shared/components/`: `site-header`, `site-sidebar`, `site-footer`, plus inline components (`notice-bar`, `site-popup`).
- `src/styles.scss`: CSS custom properties (`--color-*`, `--font-*`), `:root.dark-theme`, portal layout utilities, `prefers-reduced-motion` reset.
- `functions/`: Cloudflare Pages Functions (`blog/index.ts`, `blog/[slug].ts`, `sitemap.xml.ts`, `_lib/blog-data.ts`) for edge SEO meta injection and dynamic sitemap; imports shared constants from `src/app/`.

## TypeScript & Angular Standards
- Never use `any`; define interfaces/types in `src/app/core/models/` or use `unknown` when truly dynamic.
- Never use magic numbers; import shared enums and constants (`RecordStatus.Active`, `SETTINGS_SINGLETON_KEY`, table/column constants).
- Use modern Angular only: standalone components, `inject()`, `@if`/`@for` control flow, and signal `input()`/`output()` (never `@Input()`/`@Output()` decorators).
- App runs with `provideZonelessChangeDetection()` (no Zone.js); call `signal.set(...)` directly after `await` without `NgZone.run()`.
- Never manipulate the DOM directly (`getElementById`, `querySelector`, `element.style`) inside components; drive UI via signals and class/attribute bindings. Exception: `ThemeService` toggles `dark-theme` on `document.documentElement.classList` because `<html>` sits outside component templates (do not refactor this).
- Keep the `core/`, `features/`, `shared/components/` split (never add admin-style `*-list`/`*-edit` folders). Split `.html`/`.scss` into separate files once a template exceeds ~30-40 lines; small components (`NoticeBar`, `SitePopup`) may stay inline.

## Supabase & Edge Data Access
- Query Supabase read-only (`SiteSettingsService`, `BlogService`, `functions/_lib/blog-data.ts`).
- `public.tyweb_v5_settings`: select `SITE_SETTINGS_COLUMNS` with `.eq('singleton_key', SETTINGS_SINGLETON_KEY)`, `.eq('status', RecordStatus.Active)`, `.is('deleted_at', null)`. On failure, timeout, or empty result, `console.warn` and fall back silently to `DEFAULT_SETTINGS` (never show visitor-facing error UI for background settings).
- `public.tyapp_blog_post_public`: query only this read-only view (never `public.tyapp_blog_post`) and explicitly select `BLOG_POST_PUBLIC_COLUMNS` (never `select('*')`). Case studies stay in `app.constants.ts`.
- Distinguish blog empty state (0 rows), `not_found` (HTTP 404 on edge), and error state (show a short English visitor error message and HTTP 503 on edge; never fail silently).
- Render blog Markdown through `MarkdownService` (`marked` + `isomorphic-dompurify`) with explicit tag, attribute, and URI (`http`, `https`, `mailto`, safe root-relative `/`, `#`) allowlists.
- In `functions/_lib/blog-data.ts`, read `SUPABASE_URL` and `SUPABASE_KEY`; send `Authorization: Bearer` only when the key does not start with `sb_`.

## Styling & SCSS
- Never use `!important` except the existing `prefers-reduced-motion` accessibility reset in `src/styles.scss`.
- Never use inline `style="..."` in templates; use CSS classes and `--color-*`/`--font-*` custom properties in `src/styles.scss`.

## Blog Post Writing Style
- Keep every post short, direct, and free of fluff; write plain English like a developer sharing real notes.
- Put the hook first (the result, actual bug, or main takeaway), followed by context and details.
- Never include internal details (Supabase project URLs, private table/view names, internal admin app names, or API keys).

## Testing, Versioning & Commits
- Commands: `npm start` (dev server), `npm run build` (SSR + prerender build), `npm test` (Vitest). Do not auto-generate `.spec.ts` files unless explicitly asked.
- `APP_CONFIG.version` (`major`, `minor`, `patch`) and `versionDate` in `src/app/app.constants.ts` are the single source of truth; update on every commit. Also update `APP_CONFIG.contentLastUpdated` when case-study or profile copy changes.
- Bump rules: new page/section/feature bumps `minor` (reset `patch` to 0); bug fix/copy/style/refactor bumps `patch`; breaking redesign bumps `major` (reset `minor`/`patch` to 0). Propose the bump for user confirmation before committing.
- Commit format: `VerX.X.X-<concise description>` (for example, `Ver6.0.1-Refine blog error handling`).
