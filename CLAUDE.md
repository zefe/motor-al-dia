# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

@AGENTS.md

## Project

Motor Al Dia: a platform for automotive repair shops to manage their operations independently. Project docs are written in Spanish.

Visual-only MVP: no real auth, backend, database or persistence. The prototype in `references/templates/` (`prototipo/`, `capturas/`, `brand/`) is the source of truth for screens.

## Workflow

Spec Driven Design with the `/spec` and `/spec-impl` skills (https://github.com/Klerith/fernando-skills), installed in `.claude/skills/` and `.agents/skills/`. Specs live in `specs/NN-slug.md`; `specs/.spec-config.yml` sets `AutoCreateBranch: true` (branch `spec-NN-slug`) and `AutoCommitSteps: false`.

Spec status:

- SPEC 01 `01-shell-acceso-panel` — implemented and merged (PR #4, #5).
- SPEC 02 `02-clientes-vehiculos-agenda` — implemented and merged (PR #6).
- SPEC 03 `03-servicios-presupuesto-cliente` — implemented and merged (PR #7).
- SPEC 04 `04-equipo-horarios-tienda-admin` — all 15 steps implemented on its branch; acceptance criteria not yet checked off, not merged. Last spec of the visual MVP.

## Skills
Usar siempre /frontend-design para diseñar la interfaz del usuario. 


## Architecture

Next.js 16 App Router (`app/`, no `src/`), React 19, strict TypeScript, Tailwind CSS 4. `@/*` maps to the repo root. Route prop types use Next's generated global helpers (`LayoutProps<"/">`, `PageProps<...>`), not hand-written interfaces. `references/prototipo-sistema-visual.css` is the untouched stylesheet from the prototype in `templates/`; `app/globals.css` is its port (tokens in `:root` + `@theme inline`, components in `@layer components`, `.grid` renamed `.grid-auto`, font families via `--ff-sans`/`--ff-display`/`--ff-logo`). Tailwind preflight is deliberately not imported (only `theme.css` + `utilities.css`) so browser defaults match the prototype. Fonts are local (`app/fonts/`, next/font/local): Inter (body), Barlow (headings/numbers), Poppins italic 700 (logo only). Dark theme only.

App layout (from SPEC 01):

- Simulated role in cookie `mad-role` (`lib/roles.ts`, `lib/session.ts` `getRole()` is server-only and request-time, so call it inside `<Suspense>`; changed via the `app/actions/role.ts` server action from `components/shell/ProtoBar.tsx`, which then navigates with `router.push`: a `redirect()` inside the action remounts the `(app)` layout and loses the shared simulated state). Roles `owner | receptionist | mechanic | admin`; section access map `ACCESS` in `lib/roles.ts`.
- `lib/nav.ts`: per-role menu. `app/(app)/layout.tsx`: shell (`Sidebar`, `TopBar`, and on mobile `BottomNav` with the «Más» sheet).
- `components/shell/RoleGate.tsx` blocks routes a role can't see. Unknown URLs fall into `app/(app)/[...missing]/page.tsx`, which calls `notFound()` at request time (inside `<Suspense>`, after `connection()`; calling it during prerender logs errors in `next dev`). `app/(app)/not-found.tsx` renders the 404 inside the menu, also for unknown ids of server-resolved routes.
- The «Ver como» bar (`components/shell/RoleProtoBar.tsx`) lives in the `(app)` and `login` layouts, not the root layout: `/v/[token]` is the public customer view and must not show it.
- Mock data in `lib/mock/*.ts`. Dates are relative to today: server code passes `getToday()` (`lib/session.ts`), never `new Date()`. Shared SVG icons in `components/ui/Icon.tsx`, logo in `components/brand/Logo.tsx`.

Services (from SPEC 03):

- Services live in `lib/mock/services.ts`. Amounts are never stored: totals, paid and balance come from `lib/service-totals.ts`.
- `components/services/ServiceDetail.tsx` holds the six tabs and one `useReducer` (`serviceReducer.ts`) shared by all of them. A simulated change is an action that updates the service, adds a history event and sets the toast; it is lost on reload. `/v/[token]` always shows the base data.
- The tab is in `?tab=`, set with `window.history.pushState` and read with `useSearchParams`. `page.tsx` must not read `searchParams`.
- The mechanic sees quote amounts read-only, but never payments, balances or payment events (`payment: true`) in the history.
- `components/ui/Modal.tsx`: keep it mounted and control it with `open`, so it closes when leaving the route.

Team, hours, store and admin (from SPEC 04):

- Shared in-memory state for team, workshops, products and hours: `components/simulation/` (`SimulationProvider` in the `(app)` layout, `useSimulation()`, `simulationReducer.ts`). It survives navigation and «Ver como», and is lost on reload. Base data in `lib/mock/{team,workshops,products,hours}.ts`. Saved hours do not change the schedule.
- Toast texts live in the reducer. Every screen of this group ends with `<SimulationToast />`, so a form's toast shows on the list it navigates to.
- Ids are looked up in the client, because they may belong to something created in memory. Unknown id: `components/ui/NotAvailable.tsx`.
- Routes stay mounted when hidden: key forms with `components/ui/useVisit.ts` so they start clean on return, and add to the key any field a list can change meanwhile.
- KPIs and counts are computed from the state, never stored.

General:

- No new npm dependencies so far; keep it that way unless a spec decides otherwise.

Flags in `next.config.ts` that change how code must be written (docs under `node_modules/next/dist/docs/01-app/`):

- `cacheComponents`: data fetching is dynamic by default; cache explicitly with `use cache`, `cacheLife` and `cacheTag`. Do not export the `runtime` segment config. Routes stay mounted but hidden (`<Activity>`) after client navigation, so state persists while effects are cleaned up and re-run; see `02-guides/preserving-ui-state.md`.
- `partialPrefetching`: links prefetch only a route's App Shell; use `<Link prefetch={true}>` to also prefetch URL-dependent cached content.
- `experimental.agentFeedback`: `next dev` may write a managed block to `AGENTS.md`.

Tailwind runs through the `@tailwindcss/turbopack` loader rule in `next.config.ts`, not PostCSS. There is no `tailwind.config`; theme tokens live in `@theme inline` in `app/globals.css`.
