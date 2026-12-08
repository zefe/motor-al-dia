# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Motor Al Dia: a platform for automotive repair shops to manage their operations independently. Project docs are written in Spanish.

The code is still the unmodified `create-next-app` scaffold; no domain code exists yet.

## Workflow

Spec Driven Design using the `/spec` and `/spec-impl` skills, following https://github.com/Klerith/fernando-skills. They are not installed yet (no `.claude/skills` or `.agents`); install them with:

```bash
npx skills@latest add Klerith/fernando-skills
```

## Skills
Usar siempre /frontend-design para diseñar la interfaz del usuario. 


## Architecture

Next.js 16 App Router (`app/`, no `src/`), React 19, strict TypeScript, Tailwind CSS 4. `@/*` maps to the repo root. Route prop types use Next's generated global helpers (`LayoutProps<"/">`, `PageProps<...>`), not hand-written interfaces. `references/prototipo-sistema-visual.css` is the untouched stylesheet from the prototype in `templates/`; `app/globals.css` is its port (tokens in `:root` + `@theme inline`, components in `@layer components`, `.grid` renamed `.grid-auto`, font families via `--ff-sans`/`--ff-display`/`--ff-logo`). Tailwind preflight is deliberately not imported (only `theme.css` + `utilities.css`) so browser defaults match the prototype. Fonts are local (`app/fonts/`, next/font/local): Inter (body), Barlow (headings/numbers), Poppins italic 700 (logo only). Dark theme only.

Flags in `next.config.ts` that change how code must be written (docs under `node_modules/next/dist/docs/01-app/`):

- `cacheComponents`: data fetching is dynamic by default; cache explicitly with `use cache`, `cacheLife` and `cacheTag`. Do not export the `runtime` segment config. Routes stay mounted but hidden (`<Activity>`) after client navigation, so state persists while effects are cleaned up and re-run; see `02-guides/preserving-ui-state.md`.
- `partialPrefetching`: links prefetch only a route's App Shell; use `<Link prefetch={true}>` to also prefetch URL-dependent cached content.
- `experimental.agentFeedback`: `next dev` may write a managed block to `AGENTS.md`.

Tailwind runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`, not PostCSS. There is no `tailwind.config`; theme tokens live in `@theme inline` in `app/globals.css`.
