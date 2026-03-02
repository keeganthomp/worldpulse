# CLAUDE.md — WORLDPULSE

Instructions for Claude Code when working on this codebase.

## Project Overview

WORLDPULSE is a real-time geopolitical intelligence platform. It ingests Polymarket prediction markets, categorizes them, computes a 0–100 Global Tension Index, renders a score-reactive 3D globe, and streams Claude AI intelligence briefs.

## Commands

```bash
bun run dev          # Dev server (Turbopack) on localhost:3000
bun run build        # Production build
bun run lint         # Biome lint
bun run format       # Biome format
supabase start       # Local Supabase (Docker required, uses default ports)
supabase stop        # Stop local Supabase
supabase db reset    # Reset DB and re-run migrations
```

## Tech Stack

- Next.js 15 (Turbopack) + React 19 + TypeScript 5.9 (strict mode)
- React Three Fiber 9 + Three.js r174 + @react-three/postprocessing (3D)
- Zustand 5 (client state) + TanStack Query 5 (server state/polling)
- Tailwind CSS 4 with `@theme` design tokens in `globals.css`
- Supabase (Postgres 17, local dev via Docker, new publishable/secret key format)
- Upstash Redis (cache layer, in-memory fallback when no Redis configured)
- Anthropic Claude API (direct fetch streaming, not AI SDK wrapper)
- Biome (lint + format, tabs, double quotes)

## Key Architecture Patterns

### Server Components vs Client Components
- Pages and layouts are Server Components by default.
- All R3F components (`src/components/canvas/*`) MUST have `"use client"`.
- Interactive UI components (`src/components/ui/*`) use `"use client"`.
- `next/dynamic` with `ssr: false` cannot be used in Server Components directly. The `SceneLoader.tsx` wrapper exists for this reason — don't remove it or inline it into the page.

### Zero Re-render 3D Updates
- Globe visuals react to score changes via `useFrame` + `useRef` — NOT via React state/props.
- Pattern: read from Zustand store inside `useFrame`, lerp ref values toward targets, write directly to Three.js material/object properties.
- Never use React state to drive per-frame 3D updates. It causes re-renders and kills performance.

### Data Flow
```
Polymarket API → client.ts → categories.ts → compute.ts → API routes
                                                              ↓
                                              TanStack Query (polling 30-60s)
                                                              ↓
                                              Zustand stores (pulseStore, marketStore)
                                                              ↓
                                              UI components + 3D scene (via useFrame refs)
```

### Caching Strategy
- `getCached()` in `src/lib/utils/cache.ts` — uses Upstash Redis when configured, falls back to in-memory Map.
- API routes set `Cache-Control` headers for CDN caching.
- TanStack Query handles client-side stale-while-revalidate.
- Don't add new cache layers without checking existing ones.

## File Organization

- `src/types/` — Shared TypeScript interfaces. All types used across modules live here.
- `src/stores/` — Zustand stores. Four stores: pulse, market, globe, ui. Keep them lean.
- `src/lib/polymarket/` — Polymarket API client and categorization logic.
- `src/lib/pulse/` — Score computation algorithm and level/color mapping.
- `src/lib/ai/` — Claude prompt templates.
- `src/lib/supabase/` — Supabase clients (browser + admin).
- `src/lib/hooks/` — React hooks for data fetching and 3D bridge.
- `src/lib/utils/` — Cache, GPU detection, screenshot utilities.
- `src/components/canvas/` — All 3D scene components (R3F).
- `src/components/ui/` — 2D overlay components positioned over the canvas.
- `src/components/shared/` — Providers, layout wrappers.
- `src/app/api/` — Edge API routes (markets, pulse, analysis, og).

## Category System

Five categories in priority order (higher priority wins when ambiguous):

1. **geopolitical** (weight 3.0, color `#EF4444`) — war, elections, sanctions, military
2. **economic** (weight 1.5, color `#F59E0B`) — fed, inflation, GDP, recession
3. **tech** (weight 1.0, color `#3B82F6`) — AI, space, chips, Big Tech
4. **crypto** (weight 0.8, color `#8B5CF6`) — bitcoin, ethereum, DeFi
5. **culture** (weight 0.5, color `#10B981`) — sports, entertainment, awards

Categorization: sports matchup denylist first → tag match → keyword regex fallback → default to `culture`.

**Signal Feed filtering**: The `topMarkets` list in `marketStore` excludes `culture` category entirely and uses weight-aware sorting (`weight * volume24hr`). The Signal Feed UI (`MarketFeed.tsx`) shows only the top 6 geopolitical/economic/tech/crypto markets — no sports, entertainment, or irrelevant culture markets appear in the feed.

## Pulse Score Algorithm

`computePulseScore()` in `src/lib/pulse/compute.ts`:
- Base 20 + weighted category deviation (~55 max) + volume velocity (+10 max) + probability divergence (+15 max)
- Clamped to 0–100
- Maps to levels: STABLE (0–25), ELEVATED (26–45), HIGH_TENSION (46–65), CRITICAL (66–80), SEVERE (81–100)
- Color: HSL interpolation from hue 180 (cyan) to hue 0 (red)

## Design Tokens

All defined in `src/app/globals.css` under `@theme`. Background is `#030305`, text is `#E5E5E5`. Fonts are Syne (sans) and JetBrains Mono (mono), loaded via `next/font/google` in `layout.tsx`. Use the Tailwind classes (e.g., `bg-bg`, `text-text`, `text-text-muted`, `text-geo`, `font-mono`).

## Environment Variables

- `ANTHROPIC_API_KEY` — required for AI analysis
- `UPSTASH_REDIS_REST_URL` + `UPSTASH_REDIS_REST_TOKEN` — optional, enables Redis cache
- `NEXT_PUBLIC_SUPABASE_URL` — Supabase URL (`http://127.0.0.1:54321` local)
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` — Supabase publishable key (NOT anon key)
- `SUPABASE_SECRET_KEY` — Supabase secret key (NOT service_role key)
- `NEXT_PUBLIC_URL` — App URL for OG images and metadata

## Supabase

- Uses new key format: `sb_publishable_...` / `sb_secret_...` (not legacy anon/service_role)
- Client: `src/lib/supabase/client.ts` (browser, publishable key)
- Server: `src/lib/supabase/server.ts` (admin, secret key)
- Local dev via `supabase start` (Docker, default ports 54321–54327)
- Migration in `supabase/migrations/001_initial.sql` creates `pulse_history` table
- If another Supabase project is running locally, stop it first (`supabase stop --project-id <name>`)

## Polymarket API

- Uses the public Gamma API at `https://gamma-api.polymarket.com`
- No authentication required for event/market data
- Response is large (~13MB) — `cache: "no-store"` on fetch to avoid Next.js data cache 2MB limit
- Tags field from API can be an array or JSON string — `parseTags()` handles both
- Markets are filtered to active + not closed only

## Common Pitfalls

- **Don't use `ssr: false` in Server Components** — wrap in a `"use client"` component (see `SceneLoader.tsx`).
- **Don't use React state for per-frame 3D updates** — use `useFrame` + refs.
- **Polymarket tags are not always strings** — `parseTags()` handles arrays, JSON strings, and comma-separated strings.
- **Next.js data cache limit is 2MB** — Polymarket responses exceed this. Use `cache: "no-store"` on the fetch and rely on our own `getCached()` layer instead.
- **Port conflicts** — only one Supabase project can use default ports at a time. Kill others before starting.
- **Biome formatting** — uses tabs and double quotes. Run `bun run format` before committing.
- **Sports matchup detection** — `categories.ts` has a `isSportsMatchup()` denylist that forces "X vs. Y" game patterns into `culture` before tag/keyword matching runs. This prevents sports games from polluting higher-priority categories.

## API Routes

All are Edge runtime (`export const runtime = "edge"`):

| Route | Method | Cache TTL | What it does |
|---|---|---|---|
| `/api/markets` | GET | 60s | Fetch + categorize Polymarket markets |
| `/api/pulse` | GET | 30s | Compute Global Tension Index |
| `/api/analysis` | POST | none | Stream Claude AI intelligence brief |
| `/api/og?score=N&level=LEVEL` | GET | none | Generate 1200x630 OG image |

## Globe Visual Layers (render order)

1. StarField — 1500 points, radius 50, twinkle animation
2. Atmosphere — two BackSide spheres (scale 1.15 + 1.25), additive blending
3. Globe — solid core (r=0.98) + wireframe shell (icosahedron detail 2) + 4000 Fibonacci dots
4. FlowField — particles drifting around surface (count adapts to GPU: 2K/5K/15K)
5. DataArcs — bezier arcs between random points (hidden when score < 30)
6. Hotspots — pulsing spheres at real-world city coordinates
7. PostProcessing — bloom (scales with score) + vignette
