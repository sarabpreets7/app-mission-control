import type { LaunchResponse, LaunchpadResponse, RocketResponse } from '@/src/lib/api/schemas';
import { launchesSchema, launchpadsSchema, rocketsSchema } from '@/src/lib/api/schemas';
import { requestJson } from '@/src/lib/api/http';
import { logError, logWarning } from '@/src/lib/utils/error-logger';
import type { Launch, Launchpad, MissionCache, Rocket } from '@/src/types/spacex';

const API_BASE = process.env.EXPO_PUBLIC_SPACEX_API_URL ?? 'https://api.spacexdata.com';

const LAUNCHES_URL = `${API_BASE}/v5/launches`;
const LAUNCHPADS_URL = `${API_BASE}/v4/launchpads`;
const ROCKETS_URL = `${API_BASE}/v4/rockets`;

export interface FetchMissionResult {
  cache: MissionCache;
  errors: string[];
}

function mapLaunch(raw: LaunchResponse): Launch {
  return {
    id: raw.id,
    missionName: raw.name,
    dateUtc: raw.date_utc,
    rocketId: raw.rocket,
    launchpadId: raw.launchpad,
    details: raw.details,
    success: raw.success,
    upcoming: raw.upcoming,
    patchImage: raw.links?.patch?.small ?? null,
    articleUrl: raw.links?.article ?? null,
    webcastUrl: raw.links?.webcast ?? null,
    wikipediaUrl: raw.links?.wikipedia ?? null,
    flickrImages: raw.links?.flickr?.original ?? [],
    payloadIds: raw.payloads,
  };
}

function mapLaunchpad(raw: LaunchpadResponse): Launchpad {
  return {
    id: raw.id,
    name: raw.name,
    fullName: raw.full_name,
    locality: raw.locality,
    region: raw.region,
    latitude: raw.latitude,
    longitude: raw.longitude,
    launchAttempts: raw.launch_attempts,
    launchSuccesses: raw.launch_successes,
    details: raw.details,
    status: raw.status,
  };
}

function mapRocket(raw: RocketResponse): Rocket {
  return {
    id: raw.id,
    name: raw.name,
    type: raw.type,
    company: raw.company,
  };
}

function toRecordById<T extends { id: string }>(items: T[]): Record<string, T> {
  return items.reduce<Record<string, T>>((acc, item) => {
    acc[item.id] = item;
    return acc;
  }, {});
}

export async function fetchMissionCache(previousCache: MissionCache | null): Promise<FetchMissionResult> {
  const [launchesResponse, launchpadsResponse, rocketsResponse] = await Promise.allSettled([
    requestJson<unknown[]>(LAUNCHES_URL, { dedupeKey: 'launches' }),
    requestJson<unknown[]>(LAUNCHPADS_URL, { dedupeKey: 'launchpads' }),
    requestJson<unknown[]>(ROCKETS_URL, { dedupeKey: 'rockets' }),
  ]);

  const errors: string[] = [];

  let launches: Launch[];
  if (launchesResponse.status === 'fulfilled') {
    launches = launchesSchema.parse(launchesResponse.value).map(mapLaunch);
  } else if (previousCache) {
    logError(launchesResponse.reason, {
      feature: 'SpaceXApi',
      operation: 'fetchLaunches',
    });
    launches = previousCache.launchOrder.map((id) => previousCache.launchesById[id]).filter(Boolean);
    errors.push('Failed to refresh launches; showing cached launches.');
  } else {
    logError(launchesResponse.reason, {
      feature: 'SpaceXApi',
      operation: 'fetchLaunchesNoCache',
    });
    throw new Error('Unable to load launches and no cache is available.');
  }

  let launchpads: Launchpad[];
  if (launchpadsResponse.status === 'fulfilled') {
    launchpads = launchpadsSchema.parse(launchpadsResponse.value).map(mapLaunchpad);
  } else if (previousCache) {
    logWarning('Launchpad refresh failed; using cached launchpads.', {
      feature: 'SpaceXApi',
      operation: 'fetchLaunchpads',
    });
    launchpads = Object.values(previousCache.launchpadsById);
    errors.push('Failed to refresh launchpads; showing cached launchpads.');
  } else {
    logError(launchpadsResponse.reason, {
      feature: 'SpaceXApi',
      operation: 'fetchLaunchpadsNoCache',
    });
    launchpads = [];
    errors.push('Failed to load launchpads.');
  }

  let rockets: Rocket[];
  if (rocketsResponse.status === 'fulfilled') {
    rockets = rocketsSchema.parse(rocketsResponse.value).map(mapRocket);
  } else if (previousCache) {
    logWarning('Rocket refresh failed; using cached rockets.', {
      feature: 'SpaceXApi',
      operation: 'fetchRockets',
    });
    rockets = Object.values(previousCache.rocketsById);
    errors.push('Failed to refresh rockets; showing cached rockets.');
  } else {
    logError(rocketsResponse.reason, {
      feature: 'SpaceXApi',
      operation: 'fetchRocketsNoCache',
    });
    rockets = [];
    errors.push('Failed to load rockets.');
  }

  launches.sort((a, b) => b.dateUtc.localeCompare(a.dateUtc));

  return {
    cache: {
      launchesById: toRecordById(launches),
      launchOrder: launches.map((launch) => launch.id),
      launchpadsById: toRecordById(launchpads),
      rocketsById: toRecordById(rockets),
      lastSyncedAt: new Date().toISOString(),
    },
    errors,
  };
}
