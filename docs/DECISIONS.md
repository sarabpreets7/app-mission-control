# Technical Decisions

## State Management
Chosen: Zustand + React Query.

Why: React Query is best for server/cache lifecycle (staleness, refetching, retry), while Zustand keeps local interaction state (filters, bookmarks) simple and lightweight without Redux boilerplate.

## Persistence
Chosen: AsyncStorage + SecureStore.

Why: AsyncStorage gives fast key-value persistence for normalized cache snapshots and bookmarks. SecureStore provides encrypted-at-rest storage for private notes, satisfying the security requirement without custom crypto plumbing.

## Offline Sync Strategy
- Startup: load cache first, then attempt remote refresh.
- Refresh success: overwrite cache and update sync timestamp.
- Refresh failure: continue with cached data + banner warning.
- Connectivity return: NetInfo listener invalidates mission query for background sync.

## Map Clustering
Chosen: `supercluster` + `react-native-maps`.

Why: performant clustering for marker-heavy views with expansion zoom support and low overhead. Marker color encodes launch density tiers for quick launchpad frequency scanning.

## Navigation
Chosen: Expo Router (file-based) with typed params.

Why: fast setup in Expo-managed workflow and straightforward deep-link style route structure for `launch/[id]` details.

## Error Handling
Chosen: Feature-level Error Boundaries + centralized logger utility.

Why: boundary isolation prevents full-app crashes when a specific feature subtree fails, while `src/lib/utils/error-logger.ts` provides a single logging interface for runtime errors and warnings across API, sync, and location flows.
