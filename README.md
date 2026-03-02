# WORLDPULSE

Real-time geopolitical intelligence platform. Visualizes Polymarket prediction market data as a living 3D globe with a 0–100 Global Tension Index, powered by Claude AI analysis.

## What It Does

WORLDPULSE ingests live prediction markets from Polymarket, categorizes them into five geopolitical domains, computes a composite tension score, and renders the results as an interactive 3D globe where visual intensity — color, particles, arcs, bloom — directly maps to the current state of world tension.

A streaming Claude AI analyst produces terse intelligence briefs based on the live data.

## Quick Start

```bash
# Install dependencies
bun install

# Copy env vars and fill in your keys
cp .env.example .env.local

# Start local Supabase (requires Docker)
supabase start

# Run dev server
bun run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Environment Variables

| Variable | Required | Description |
|---|---|---|
| `ANTHROPIC_API_KEY` | Yes | Claude API key for AI analysis streaming |
| `UPSTASH_REDIS_REST_URL` | No | Upstash Redis URL for caching (falls back to in-memory) |
| `UPSTASH_REDIS_REST_TOKEN` | No | Upstash Redis token |
| `NEXT_PUBLIC_SUPABASE_URL` | Yes | Supabase project URL (`http://127.0.0.1:54321` for local) |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Yes | Supabase publishable key (`sb_publishable_...`) |
| `SUPABASE_SECRET_KEY` | Yes | Supabase secret key (`sb_secret_...`) |
| `NEXT_PUBLIC_URL` | Yes | App URL (`http://localhost:3000` for dev) |

Note: Supabase uses the new publishable/secret key format, not the legacy anon/service_role keys.

## Tech Stack

- **Framework**: Next.js 15 (Turbopack), React 19, TypeScript 5.9
- **3D**: React Three Fiber 9, Three.js r174, @react-three/postprocessing
- **State**: Zustand 5 (client state), TanStack Query 5 (server state)
- **Styling**: Tailwind CSS 4, Syne + JetBrains Mono (via next/font)
- **AI**: Anthropic Claude API (direct streaming, not SDK wrapper)
- **Data**: Polymarket Gamma API (public, no auth required)
- **Cache**: Upstash Redis (with in-memory fallback for dev)
- **Database**: Supabase (Postgres 17) for pulse history
- **Lint/Format**: Biome

## Architecture

### Data Pipeline

```
Polymarket Gamma API
        │
        ▼
  fetchActiveEvents()          ← src/lib/polymarket/client.ts
        │
        ▼
  categorizeMarkets()          ← src/lib/polymarket/categories.ts
  (tag-based → keyword-based → default to culture)
        │
        ▼
  computePulseScore()          ← src/lib/pulse/compute.ts
  (base 20 + weighted deviation + velocity + divergence)
        │
        ▼
  PulseScore { score, level, color, categories, trend }
```

### Categorization

Markets are classified into 5 categories with priority order:

| Category | Weight | Color | Examples |
|---|---|---|---|
| Geopolitical | 3.0x | `#EF4444` red | war, elections, sanctions |
| Economic | 1.5x | `#F59E0B` amber | fed, inflation, GDP |
| Tech | 1.0x | `#3B82F6` blue | AI, SpaceX, chips |
| Crypto | 0.8x | `#8B5CF6` purple | bitcoin, ethereum, DeFi |
| Culture | 0.5x | `#10B981` green | sports, entertainment |

Classification pipeline: sports matchup denylist (forces "X vs. Y" game patterns to culture) → tag matching (from Polymarket event tags) → regex keyword matching on question text → fallback to `culture`.

The **Signal Feed** (right sidebar) excludes `culture` category entirely and uses weight-aware sorting, so only geopolitical, economic, tech, and crypto markets appear — no sports games or entertainment noise.

### Pulse Score Algorithm

The Global Tension Index (0–100) is computed as:

1. **Base score**: 20
2. **Weighted category deviation**: For each category, compute average `|probability - 0.5|` (how extreme predictions are), multiply by category weight, normalize. Max contribution: ~55 points.
3. **Volume velocity bonus**: If 24hr volume is high relative to total volume, up to +10 points.
4. **Probability divergence bonus**: Markets with >85% or <15% probability add tension, up to +15 points.
5. **Clamp** to 0–100.

Score maps to levels:

| Range | Level | Visual |
|---|---|---|
| 0–25 | STABLE | Cool cyan/blue |
| 26–45 | ELEVATED | Yellow |
| 46–65 | HIGH_TENSION | Orange |
| 66–80 | CRITICAL | Red |
| 81–100 | SEVERE | Deep red |

Color is HSL-interpolated: hue 180 (cyan) → 0 (red) as score increases.

### 3D Globe

The globe is a React Three Fiber scene with these layers:

- **StarField** — 1500 twinkling points on a radius-50 sphere
- **Atmosphere** — Dual-layer additive BackSide glow (inner tighter, outer wider)
- **Globe core** — dark solid sphere (r=0.98) + icosahedron wireframe (r=1, detail 2) + 4000 Fibonacci-distributed surface dots
- **FlowField** — 2K–15K particles drifting around the globe (count adapts to GPU quality)
- **DataArcs** — Bezier arcs between random geographic points (appear when score > 30)
- **Hotspots** — Pulsing dots at real-world cities (DC, Moscow, Shanghai, etc.) colored by category
- **PostProcessing** — Bloom (intensity scales with score) + vignette

All visual elements are **score-reactive**: colors, opacities, particle speeds, and bloom intensity lerp smoothly toward the current tension level via `useFrame` ref updates (zero React re-renders).

The globe is loaded via `SceneLoader.tsx` which wraps a `next/dynamic` import with `ssr: false` — required because `next/dynamic` SSR opt-out can't be used directly in Server Components.

### State Management

Four Zustand stores, all in `src/stores/`:

- **pulseStore** — current PulseScore, previous score (for lerp), loading/error
- **marketStore** — all categorized markets, byCategory grouping, top 10 by weighted volume (culture excluded from topMarkets)
- **globeStore** — GPU quality level, hovered hotspot, camera state, auto-rotate
- **uiStore** — panel visibility toggles, share modal, reduced motion

Data fetching is driven by TanStack Query hooks (`usePulseQuery`, `useMarketsQuery`) that poll the API routes and sync results into Zustand. The `DataInitializer` component mounts both hooks.

### Caching

Four layers:

1. **L1 — Browser**: TanStack Query `staleTime` (15–30s)
2. **L2 — CDN**: `Cache-Control: public, s-maxage=N, stale-while-revalidate=M` on all API responses
3. **L3 — Application**: `getCached()` utility — Upstash Redis in production, in-memory `Map` in dev
4. **L4 — Database**: Supabase `pulse_history` table for historical tracking

### AI Analysis

Claude generates terse intelligence briefs via streaming:

- **Route**: `POST /api/analysis` — streams text chunks from Claude Sonnet 4.5
- **Persona**: Terse geopolitical intelligence analyst. 3–4 sentences max, clinical tone, no hedging.
- **Input**: Current score, level, category breakdown, top 6 markets with probabilities
- **Output**: Raw text stream (SSE parsed, displayed with teletype cursor effect)
- **Cost**: ~$0.02–0.05 per analysis call

### API Routes

| Route | Method | Runtime | Cache | Description |
|---|---|---|---|---|
| `/api/markets` | GET | Edge | 60s | Categorized Polymarket markets |
| `/api/pulse` | GET | Edge | 30s | Global Tension Index score |
| `/api/analysis` | POST | Edge | — | Streaming Claude AI analysis |
| `/api/og` | GET | Edge | — | Dynamic OG image (1200x630) |

### OG Image

`/api/og?score=75&level=CRITICAL` generates a branded preview card using `next/og` (Satori). Shows score, level, color gradient, and WORLDPULSE branding. Used for Twitter/social sharing.

## Project Structure

```
src/
├── app/
│   ├── (globe)/
│   │   ├── page.tsx              # Main page — composes globe + all UI panels
│   │   └── loading.tsx           # Skeleton loader
│   ├── api/
│   │   ├── markets/route.ts      # Polymarket data endpoint
│   │   ├── pulse/route.ts        # Tension index endpoint
│   │   ├── analysis/route.ts     # Claude AI streaming
│   │   └── og/route.tsx          # Dynamic OG image
│   ├── layout.tsx                # Root layout — fonts, Providers
│   └── globals.css               # Design tokens, reset
├── components/
│   ├── canvas/                   # 3D scene components (all "use client")
│   │   ├── Scene.tsx             # R3F Canvas + OrbitControls
│   │   ├── SceneLoader.tsx       # Dynamic import wrapper (ssr: false)
│   │   ├── Globe.tsx             # Wireframe + dots + score-reactive
│   │   ├── Atmosphere.tsx        # Dual-layer additive glow
│   │   ├── StarField.tsx         # 1500 twinkling stars
│   │   ├── FlowField.tsx         # Particle system (2K–15K)
│   │   ├── DataArcs.tsx          # Bezier arc connections
│   │   ├── Hotspots.tsx          # Category-colored city markers
│   │   └── PostProcessing.tsx    # Bloom + vignette
│   ├── ui/                       # 2D overlay components
│   │   ├── PulseScore.tsx        # Giant animated center number
│   │   ├── CategoryBars.tsx      # 5 horizontal category bars
│   │   ├── MarketFeed.tsx        # Signal Feed (top markets, culture excluded)
│   │   ├── LiveIndicator.tsx     # Green pulsing "LIVE" dot
│   │   ├── AIAnalysis.tsx        # Streaming intelligence brief
│   │   ├── ShareButton.tsx       # Top-right share trigger
│   │   ├── ShareModal.tsx        # Copy link / X / PNG download
│   │   └── DataInitializer.tsx   # Mounts TanStack Query hooks
│   └── shared/
│       └── Providers.tsx         # QueryClientProvider
├── lib/
│   ├── ai/
│   │   └── prompt.ts             # System prompt + user prompt builder
│   ├── hooks/
│   │   ├── usePulseQuery.ts      # Pulse polling (30s)
│   │   ├── useMarketsQuery.ts    # Markets polling (60s)
│   │   └── useGlobeUniforms.ts   # Zustand → useRef bridge for shaders
│   ├── polymarket/
│   │   ├── client.ts             # Gamma API fetch + parse
│   │   └── categories.ts         # Tag/keyword categorization engine
│   ├── pulse/
│   │   ├── compute.ts            # Tension index algorithm
│   │   └── levels.ts             # Score→level, HSL color, category colors
│   ├── supabase/
│   │   ├── client.ts             # Browser client (publishable key)
│   │   └── server.ts             # Admin client (secret key)
│   └── utils/
│       ├── cache.ts              # Redis + in-memory cache
│       ├── gpu.ts                # detect-gpu quality tier
│       └── screenshot.ts         # Canvas toBlob capture
├── stores/
│   ├── pulseStore.ts             # Pulse score state
│   ├── marketStore.ts            # Markets state
│   ├── globeStore.ts             # Globe/3D quality state
│   └── uiStore.ts                # UI panel visibility
└── types/
    ├── market.ts                 # Polymarket + categorized market types
    ├── pulse.ts                  # PulseScore, PulseLevel, CategoryScore
    └── analysis.ts               # AI analysis request/response types
```

## Design Tokens

| Token | Value | Usage |
|---|---|---|
| `--color-bg` | `#030305` | Page background (near-black) |
| `--color-text` | `#E5E5E5` | Primary text |
| `--color-text-muted` | `#737373` | Secondary text, labels |
| `--color-accent-cyan` | `#06B6D4` | Globe glow, UI accents |
| `--color-geo` | `#EF4444` | Geopolitical category |
| `--color-econ` | `#F59E0B` | Economic category |
| `--color-tech` | `#3B82F6` | Tech category |
| `--color-crypto` | `#8B5CF6` | Crypto category |
| `--color-culture` | `#10B981` | Culture category |
| `--font-sans` | Syne Variable | Headlines, UI text |
| `--font-mono` | JetBrains Mono Variable | Data, labels, code |

## Local Supabase

The project uses Supabase locally via Docker. Configuration is in `supabase/config.toml`.

```bash
# Start (uses default ports — kill other local Supabase projects first)
supabase start

# Stop
supabase stop

# Reset DB (re-runs migrations)
supabase db reset

# View Studio
open http://127.0.0.1:54323
```

Default local ports:

| Service | Port |
|---|---|
| API | 54321 |
| Database | 54322 |
| Studio | 54323 |
| Mailpit | 54324 |
| Analytics | 54327 |

Migration `001_initial.sql` creates the `pulse_history` table with indexes and RLS policies.

## Scripts

```bash
bun run dev        # Start dev server (Turbopack)
bun run build      # Production build
bun run start      # Start production server
bun run lint       # Biome lint check
bun run format     # Biome auto-format
```

## Deployment

Configured for Vercel (`vercel.json`). Set all env vars in the Vercel dashboard and deploy.

The OG image endpoint generates dynamic social cards — test with Twitter's card validator after deploying.
