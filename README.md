# Joey Hou Gallery Monorepo

Turbo + PNPM monorepo with Next.js apps and shared packages.

## Quick Start

1. Install PNPM and Node 20 (see `.nvmrc`).
2. Install deps: `pnpm install`.
3. Dev all apps: `pnpm dev`.
4. Open web: `http://localhost:3003` (admin: `http://localhost:3000`).

## Structure

- `apps/web` — Public gallery site (Next.js 14 App Router, port 3003). Bilingual EN/中文, server components reading content via `@joey/content/server` (Postgres when `POSTGRES_URL` is set, otherwise a local file store at `.content-overrides.json` — written by the admin — over bundled seed).
- `apps/admin` — Content admin (Next.js 14, port 3000). Password login (`ADMIN_PASSWORD`), section/home/settings editors, Cloudinary media library + uploads. See `apps/admin/.env.local.example`.
- `packages/ui` — `@joey/ui` design system: palette tokens (`C`), SVG icons, `SiteLogo`, pattern backgrounds, zigzag/wave dividers, chunky buttons, cards, rails/carousels, big display-text components (`EchoTextBand`, `BlockWordBackdrop`, `RailSection`), motion wrappers (`Reveal`, `StaggerGrid`, `ParallaxFloat`), lightbox, nav/footer, and the admin UI kit. CSS in `src/styles.css` (`jg-`/`adm-` prefixes), imported as `@joey/ui/styles.css`.
- `packages/content` — `@joey/content` content layer: bilingual content model types, `SEED_CONTENT` (full site copy/assets), `SECTIONS` registry, `WordLayout` (separator-word layout edited in the admin's Typography page), and `@joey/content/server` persistence (Postgres table `jg_content`, self-seeding, or a local `.content-overrides.json` file when no `POSTGRES_URL` is set). Reseed manually with `pnpm --filter @joey/content seed`.
- `packages/config` — Shared ESLint/Prettier configs.
- `packages/tsconfig` — Shared TypeScript configs.

## Scripts

- Root: `pnpm dev|build|lint|test|typecheck|format` via Turbo.
- App: `pnpm --filter web dev` to run a single app.
