import { getDateLowerBound } from '@/src/lib/utils/date';
import type {
  Launch,
  LaunchFilterState,
  LaunchListSection,
  LaunchStatus,
  LaunchWithRelations,
  MissionCache,
} from '@/src/types/spacex';

export function getLaunchStatus(launch: Launch): LaunchStatus {
  if (launch.upcoming) {
    return 'upcoming';
  }
  if (launch.success === true) {
    return 'success';
  }
  if (launch.success === false) {
    return 'failure';
  }
  return 'unknown';
}

export function withRelations(cache: MissionCache, launchId: string): LaunchWithRelations | null {
  const launch = cache.launchesById[launchId];
  if (!launch) {
    return null;
  }

  return {
    ...launch,
    launchpad: launch.launchpadId ? cache.launchpadsById[launch.launchpadId] ?? null : null,
    rocket: cache.rocketsById[launch.rocketId] ?? null,
    statusLabel: getLaunchStatus(launch),
  };
}

export function filterAndSortLaunches(cache: MissionCache, filters: LaunchFilterState): Launch[] {
  const query = filters.searchTerm.trim().toLowerCase();
  const lowerBound = getDateLowerBound(filters.datePreset);

  const filtered = cache.launchOrder
    .map((id) => cache.launchesById[id])
    .filter((launch): launch is Launch => Boolean(launch))
    .filter((launch) => {
      if (query.length > 0 && !launch.missionName.toLowerCase().includes(query)) {
        return false;
      }

      if (lowerBound && new Date(launch.dateUtc) < lowerBound) {
        return false;
      }

      const status = getLaunchStatus(launch);
      if (filters.statuses.length > 0 && !filters.statuses.includes(status)) {
        return false;
      }

      if (filters.rocketIds.length > 0 && !filters.rocketIds.includes(launch.rocketId)) {
        return false;
      }

      if (filters.launchpadIds.length > 0) {
        if (!launch.launchpadId) {
          return false;
        }
        if (!filters.launchpadIds.includes(launch.launchpadId)) {
          return false;
        }
      }

      return true;
    });

  if (filters.sortBy === 'mission_asc') {
    return filtered.sort((a, b) => a.missionName.localeCompare(b.missionName));
  }

  if (filters.sortBy === 'date_asc') {
    return filtered.sort((a, b) => a.dateUtc.localeCompare(b.dateUtc));
  }

  return filtered.sort((a, b) => b.dateUtc.localeCompare(a.dateUtc));
}

export function groupLaunchesByMonth(launches: Launch[]): LaunchListSection[] {
  const grouped = new Map<string, Launch[]>();

  launches.forEach((launch) => {
    const date = new Date(launch.dateUtc);
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, '0')}`;
    const group = grouped.get(key);
    if (group) {
      group.push(launch);
      return;
    }
    grouped.set(key, [launch]);
  });

  return Array.from(grouped.entries())
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([key, data]) => {
      const [year, month] = key.split('-');
      const date = new Date(Number(year), Number(month) - 1, 1);
      return {
        title: date.toLocaleDateString(undefined, { year: 'numeric', month: 'long' }),
        data,
      };
    });
}
