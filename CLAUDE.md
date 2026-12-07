# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

### Development Commands
- `pnpm dev` - Start all apps in development mode (parallel)
- `pnpm --filter web dev` - Start only the web app (http://localhost:3003)
- `pnpm --filter admin dev` - Start only the admin app (http://localhost:3000)
- `pnpm build` - Build all apps and packages
- `pnpm lint` - Lint all packages
- `pnpm typecheck` - Type check all packages
- `pnpm test` - Run tests across all packages
- `pnpm format` - Format code using Prettier
- `pnpm --filter @joey/content seed` - Seed/reseed Postgres content from `SEED_CONTENT` (uses `POSTGRES_URL` from env or apps' `.env.local`)

## Architecture

### Monorepo Structure
This is a **Turborepo + PNPM** monorepo with Next.js applications and shared packages.

**Applications:**
- `apps/web` - Public gallery site (Next.js 14 App Router, port 3003). Bilingual EN/中文 via a React context (`src/i18n.tsx`). Pages are server components that load content through `@joey/content/server`; shared renderer in `src/components/section-page.tsx`, homepage in `src/home/home-page.tsx`, chrome (nav/footer) in `src/components/chrome.tsx`.
- `apps/admin` - Content admin (Next.js 14, port 3000). Password auth (`ADMIN_PASSWORD` → HMAC cookie `jg_admin`, checked server-side by every `/api/admin/*` route), editors for home/sections/settings, Cloudinary media library + uploads, and a Typography editor (`/typography`) for the separator block-letter words (drag letters, drag the two vertical page-edge cut lines and the horizontal boundary line, flip per-junction z-order). Authenticated pages live under `app/(dashboard)/` and wrap themselves in `_shell.tsx` (per-page, so `notFound()` keeps real 404 statuses).

**Shared Packages:**
- `@joey/ui` - The design system. Pure CSS + inline styles (no MUI): palette tokens `C`, `DISPLAY`/`BODY` font stacks, SVG icons, `SiteLogo`, `PatternBg`, `ZigzagDivider`/`WaveDivider`, `ChunkyButton`, cards, `ScrollStrip`/`DrumCarousel`/`RailSection`, big display text (`EchoTextBand`, `BlockWordBackdrop`), motion (`Reveal`, `StaggerGrid`, `ParallaxFloat`, hooks `useInView`/`useParallax`/`useDragScroll`), `SiteLightbox`, `SiteNav`/`SiteFooter`, and an admin kit (`Btn`, `Panel`, `Field`, inputs, `Modal`, `Drawer`, `Pagination`…). All CSS in `src/styles.css` with `jg-` (site) / `adm-` (admin) prefixes; apps import `@joey/ui/styles.css` once in their root layout. Built with tsc to `dist/`; consumers use Next `transpilePackages`.
- `@joey/content` - Content layer. `types.ts` (bilingual `Localized<T> = { en, zh }`, `SiteContent`, per-section `PageBlock` union: intro/gallery/videos), `seed.ts` (`SEED_CONTENT` — full site copy + Cloudinary asset URLs), `sections.ts` (`SECTIONS` registry: slug/path/character PNG/hue/blurb). Subpath `@joey/content/server`: Postgres persistence (`jg_content` table, one JSONB row per key: `home`, `chrome`, 7 section slugs) when `POSTGRES_URL` is set; otherwise a local file store at the workspace-root `.content-overrides.json` (written by the admin) over `SEED_CONTENT`. Both paths self-populate from seed. Web pages are `force-dynamic` so edits render immediately.
- `@joey/config` - Shared ESLint and Prettier configurations.
- `@joey/tsconfig` - Shared TypeScript configurations (strict + `noUncheckedIndexedAccess`).

### Technology Stack
- **Frontend:** Next.js 14 (App Router), React 18, TypeScript
- **Styling:** `@joey/ui` design system (hand-rolled CSS, no UI framework). "Chunky sticker" language: 3px brown (`#432F2F`) borders, hard offset shadows, rotated two-tone display headings with squiggle underlines, alternating full-bleed color bands joined by zigzag/wave SVG dividers, white SVG-doodle pattern backgrounds, CSS-only springy animations honoring `prefers-reduced-motion`.
- **Palette:** red `#E42926`, yellow `#FBCF08`, blue `#0B9BD7`, green `#45AF49`, page blue `#2B91E1`, gold `#DFBF23`, brown `#432F2F` — defined once in `packages/ui/src/tokens.ts` + CSS vars in `styles.css`.
- **Fonts:** `next/font/local` — Sofia Pro (body) + Mario / Mario Chinese (display, per-glyph CJK fallback).
- **Content:** `@joey/content` (see above). Images on Cloudinary; uploads via admin → signed Cloudinary REST.
- **Testing:** Vitest with React Testing Library
- **Package Manager:** PNPM with workspace protocol references

### Configuration Notes
- Next.js transpiles workspace packages (`@joey/ui`, `@joey/content`).
- Image domains configured for Cloudinary and YouTube thumbnails.
- Both apps have local `.eslintrc.js` (typescript + recommended + prettier); the shared `@joey/config/eslint/next` preset requires `eslint-config-next` + `eslint-plugin-react-hooks`, which are not installed — install those before reverting to the preset.

### Development Workflow
1. Run `pnpm install` to install dependencies.
2. Use `pnpm dev` to start all apps or `pnpm --filter <app> dev` for individual apps.
3. Web app runs on `http://localhost:3003`, admin on `http://localhost:3000`.
4. Make changes to shared packages in `packages/` and they'll be automatically transpiled.
5. Always run `pnpm lint` and `pnpm typecheck` before committing changes.

### Testing
- All packages use Vitest with React Testing Library.
- Run tests with `pnpm test` (all packages) or `vitest` (current package).
