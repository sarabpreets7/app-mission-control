# Performance Report

## List Performance Strategy
- `SectionList` virtualization for large launch dataset rendering.
- Normalized cache (`launchesById`, `launchOrder`) for low-cost item access.
- Debounced search input (300ms) to reduce filter recomputation pressure.
- Sticky month headers for scanability without sacrificing scroll smoothness.

## Bundle and Runtime Notes
- Core heavy dependencies: `react-native-maps`, `supercluster`, `@tanstack/react-query`.
- Data refresh path uses retry + dedupe and persists snapshots for fast reopen.
- Background sync triggers only on reconnect or explicit pull-to-refresh.

## Measured Test Coverage Snapshot
From local run (`npm test -- --coverage`):
- Statements: `59.09%`
- Branches: `50%`
- Functions: `71.42%`
- Lines: `60.74%`

## Profiling Artifact Paths
Attach the following assets at submission time:
- `docs/screenshots/bundle-breakdown.png`
- `docs/screenshots/profiler-1000-list.png`
- `docs/screenshots/memory-scroll-session.png`
- `docs/screenshots/fps-map-pan.png`

## Current Constraints
- No explicit image cache-size telemetry yet; relies on platform cache behavior.
- Cluster recalculation is tied to region updates; further memoization can reduce cost on low-end devices.
