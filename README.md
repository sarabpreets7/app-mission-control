# SpaceX Mission Control (Senior RN Assessment)

Production-grade React Native + TypeScript app implementing offline-first launch exploration, advanced filtering, launch details, bookmarks with encrypted notes, launchpad geospatial analysis, and clustering heatmap.

## Quick Start

```bash
npm install
cp .env.example .env
npm run ios
# or: npm run android
```

## Architecture Overview

The app uses an offline-first flow. At startup it restores a normalized cache from AsyncStorage, renders immediately, and then attempts background refresh from SpaceX APIs (`/v5/launches`, `/v4/launchpads`, `/v4/rockets`). Responses are validated with Zod before entering app state.

React Query owns server/cache lifecycle (staleness, retry, refresh), while Zustand handles local interaction state (filters + bookmarks). Private launch notes are stored in SecureStore for encrypted-at-rest persistence.

Error handling is layered through feature-level Error Boundaries and a centralized logger utility (`src/lib/utils/error-logger.ts`) used by API and sync/location flows.

### Data Flow Diagram

```mermaid
flowchart LR
  API[SpaceX API] --> Validate[Zod Validation]
  Validate --> Normalize[Normalized Cache]
  Normalize --> Persist[AsyncStorage]
  Persist --> Query[React Query]
  Query --> UI[Launch List + Detail + Heatmap]
  Secure[SecureStore Notes] --> UI
  Net[NetInfo Reconnect] --> Query
```

## Key Technical Decisions

1. State management: React Query + Zustand to separate remote data lifecycle from local UI state.
2. Persistence: AsyncStorage for offline cache, SecureStore for encrypted notes.
3. Offline sync strategy: cache-first render, retry/backoff refresh, stale warning banners on partial failure, reconnect-triggered invalidation.
4. Maps and clustering: `react-native-maps` + `supercluster`, with density color tiers and tap-to-expand clusters.
5. Error handling: feature-level Error Boundaries and centralized error logging utility.

## Performance Report

- Virtualized `SectionList` with grouped sticky headers for 1000+ launches.
- Debounced mission search (300ms) to reduce repeated filter computation.
- Normalized entities (`launchesById`, `launchpadsById`, `rocketsById`) for O(1) lookup and lower re-render pressure.
- Cached startup path enables fast recovery on unstable networks.

Detailed profiling notes: [docs/PERFORMANCE.md](/Users/sarab/Documents/misson-control/docs/PERFORMANCE.md)

## Testing

Run tests:

```bash
npm test
npm test -- --coverage
```

Key scenarios covered:
- launch filtering/sorting/grouping behavior
- request deduplication and retry behavior

Latest local coverage run:
- Statements: `59.09%`
- Branches: `50%`
- Functions: `71.42%`
- Lines: `60.74%`

Coverage artifact path: `docs/screenshots/testing-coverage.png`

## Screenshots

Expected artifact paths:

1. `docs/screenshots/launch-list-light.png`
2. `docs/screenshots/launch-list-dark.png`
3. `docs/screenshots/launch-filters-applied.png`
4. `docs/screenshots/launch-details-map.png`
5. `docs/screenshots/launchpad-heatmap-cluster.png`
6. `docs/screenshots/offline-cache-banner.png`

Additional profiling artifacts:

1. `docs/screenshots/profiler-1000-list.png`
2. `docs/screenshots/memory-scroll-session.png`
3. `docs/screenshots/fps-map-pan.png`
4. `docs/screenshots/bundle-breakdown.png`

## Known Limitations & Trade-offs

- API is fetched in bulk (current SpaceX scale) rather than endpoint pagination; virtualization handles list rendering scale.
- Image caching relies on platform/native cache behavior and `Image` lifecycle, without custom eviction telemetry.
- Final submission still requires attaching local simulator/device screenshots and profiler captures.

## Run Checklist

1. `npm run lint`
2. `npm test`
3. `npx tsc --noEmit`
4. `npm run ios` or `npm run android`
