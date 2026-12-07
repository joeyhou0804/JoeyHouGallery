# Repository Guidelines

## Project Structure & Module Organization
- `apps/web/`: Public gallery site (Next.js 14 App Router, port 3003). Pages in `app/`, admin-created category pages in `app/[category]/`, shared client components in `src/components/`, homepage in `src/home/`, i18n context in `src/i18n.tsx`. Static assets in `public/` (fonts, character art in `public/titles/`).
- `apps/admin/`: Content admin (Next.js 14, port 3000). Authenticated pages under `app/(dashboard)/`, shared editor widgets in `app/(dashboard)/_components.tsx`, auth in `lib/auth.ts`, API routes in `app/api/admin/`.
- `packages/ui/`: `@joey/ui` design system (tokens, SVG icons, components, admin kit, `src/styles.css`). Shared visual/interaction components belong here, not in apps.
- `packages/content/`: `@joey/content` content model + `SEED_CONTENT` + `SECTIONS` registry (`src/`), Postgres persistence (`src/server.ts`, subpath `@joey/content/server`), seed script (`scripts/seed.ts`).
- `packages/config/`, `packages/tsconfig/`: Shared lint/format/TS configs.

If you add or reorganize directories, update this document accordingly.

## Build, Test, and Development Commands
- `pnpm dev`: Start all apps in dev mode (parallel, via Turbo).
- `pnpm build`: Production build of all apps and packages.
- `pnpm test`: Run unit tests once; CI uses the same entry.
- `pnpm lint` / `pnpm format`: Lint and format the codebase.
- `pnpm --filter web dev` / `pnpm --filter admin dev`: Run a single app (web: 3003, admin: 3000).
- `pnpm --filter @joey/content seed`: Seed Postgres content from `SEED_CONTENT`.

Examples assume a Node toolchain (Node 20 via `.nvmrc`, PNPM 8). If adding another stack, expose equivalent `make` or `scripts/*` wrappers and document them here.

## Coding Style & Naming Conventions
- Indentation: 2 spaces; UTF‑8; LF line endings.
- Language: TypeScript preferred (`.ts/.tsx`).
- Filenames: kebab‑case for files (`image-card.tsx`); PascalCase for React components; snake_case for scripts.
- Imports: absolute from `src/` using a path alias (e.g., `@/gallery/...`).
- Tooling: Prettier for formatting; ESLint with TypeScript rules for linting.

## Testing Guidelines
- Framework: Vitest or Jest; use React Testing Library for UI.
- Location: `tests/` or colocated `*.test.ts(x)` next to source.
- Coverage: Target ≥ 80% lines/branches for changed code.
- Naming: Match source path (e.g., `src/gallery/loader.ts` → `tests/gallery/loader.test.ts`).

## Commit & Pull Request Guidelines
- Commits: Conventional Commits (e.g., `feat: add masonry layout`, `fix: handle EXIF rotation`).
- Branches: `feature/<slug>`, `fix/<slug>`, `chore/<slug>`.
- PRs: Clear description, linked issue (`Closes #123`), screenshots or recordings for UI changes, test plan, and checklist that lint/tests pass.

## Security & Configuration Tips
- Never commit secrets; use `.env.local` and add `.env.example` with placeholders.
- Large binaries/media: store optimized assets only; use Git LFS if needed.
- Pin Node version via `.nvmrc`; prefer LTS.

