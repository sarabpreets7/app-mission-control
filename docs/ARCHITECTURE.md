# Architecture

The app uses an offline-first pipeline built around three layers: remote API fetch, local persistence, and normalized UI consumption. On launch, `useMissionData` attempts to refresh data from the SpaceX API (`/v5/launches`, `/v4/launchpads`, `/v4/rockets`) with retry/backoff and request deduplication. Successful responses are validated with Zod schemas and normalized into ID-indexed records for fast lookup and low re-render cost.

If network requests fail, cached data from AsyncStorage is used immediately so the app remains interactive offline. Partial failures are handled with graceful degradation: launches can still render with cached launchpad/rocket data and warning banners signal stale segments. A NetInfo listener triggers background sync when connectivity returns.

UI state is split by concern: React Query handles server/cache lifecycle, Zustand manages local filter/bookmark state, and encrypted notes are stored per launch in Expo SecureStore.

```mermaid
flowchart LR
  A[SpaceX API] --> B[Zod Validation]
  B --> C[Normalize + Index by ID]
  C --> D[AsyncStorage Cache]
  D --> E[React Query State]
  E --> F[Launch List + Details + Maps UI]
  G[SecureStore Notes] --> F
  H[NetInfo Online Event] --> E
```
