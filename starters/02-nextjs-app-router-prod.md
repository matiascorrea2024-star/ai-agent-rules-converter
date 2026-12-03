# Next.js 15/16 App Router, Server Actions & Zero-Leak Auth

## Server vs. Client Boundary Discipline
- Default to Server Components; add `'use client'` strictly at leaf interactive components, never on layout wrappers that fetch sensitive data.
- Validate EVERY Server Action payload with a strict runtime schema (Zod/Valibot) AND re-verify session/authorization inside the action body — never trust hidden form fields or client-passed `userId`.
- Mark server-only modules with `import 'server-only'` so build fails immediately if imported into client bundles.
- Use `NEXT_PUBLIC_` strictly for intentionally public configuration; never expose secret keys or database URLs.

## Caching, Performance & Hydration Safety
- Explicitly specify `cache` / `revalidate` strategy on external `fetch()` calls; avoid accidental stale data on authenticated dashboards.
- Preload above-the-fold hero LCP images (`priority` / `fetchPriority="high"`) with explicit `width`/`height` or `aspect-ratio` to keep CLS at `0.00`.
- Never read `window`, `localStorage`, or non-deterministic `Date.now()` directly during initial SSR render; guard inside `useEffect` or server-passed props.
- Return typed `{ ok: true, data } | { ok: false, error }` discriminated unions from Server Actions rather than throwing unhandled exceptions across the RSC boundary.
