import { filterAndSortLaunches, getLaunchStatus, groupLaunchesByMonth } from '@/src/lib/utils/launches';
import type { MissionCache } from '@/src/types/spacex';

const cache: MissionCache = {
  launchesById: {
    a: {
      id: 'a',
      missionName: 'Mission Alpha',
      dateUtc: '2025-03-01T00:00:00.000Z',
      rocketId: 'r1',
      launchpadId: 'p1',
      details: null,
      success: true,
      upcoming: false,
      patchImage: null,
      articleUrl: null,
      webcastUrl: null,
      wikipediaUrl: null,
      flickrImages: [],
      payloadIds: [],
    },
    b: {
      id: 'b',
      missionName: 'Mission Beta',
      dateUtc: '2024-01-01T00:00:00.000Z',
      rocketId: 'r2',
      launchpadId: 'p2',
      details: null,
      success: false,
      upcoming: false,
      patchImage: null,
      articleUrl: null,
      webcastUrl: null,
      wikipediaUrl: null,
      flickrImages: [],
      payloadIds: [],
    },
    c: {
      id: 'c',
      missionName: 'Future Flight',
      dateUtc: '2027-01-01T00:00:00.000Z',
      rocketId: 'r1',
      launchpadId: 'p1',
      details: null,
      success: null,
      upcoming: true,
      patchImage: null,
      articleUrl: null,
      webcastUrl: null,
      wikipediaUrl: null,
      flickrImages: [],
      payloadIds: [],
    },
  },
  launchOrder: ['c', 'a', 'b'],
  launchpadsById: {
    p1: {
      id: 'p1',
      name: 'Pad A',
      fullName: 'Pad A Full',
      locality: 'A',
      region: 'B',
      latitude: 0,
      longitude: 0,
      launchAttempts: 10,
      launchSuccesses: 8,
      details: 'details',
      status: 'active',
    },
    p2: {
      id: 'p2',
      name: 'Pad B',
      fullName: 'Pad B Full',
      locality: 'A',
      region: 'B',
      latitude: 0,
      longitude: 0,
      launchAttempts: 10,
      launchSuccesses: 8,
      details: 'details',
      status: 'active',
    },
  },
  rocketsById: {
    r1: { id: 'r1', name: 'Falcon 9', type: 'rocket', company: 'SpaceX' },
    r2: { id: 'r2', name: 'Falcon Heavy', type: 'rocket', company: 'SpaceX' },
  },
  lastSyncedAt: '2026-01-01T00:00:00.000Z',
};

describe('launch filtering and grouping', () => {
  it('maps status correctly', () => {
    expect(getLaunchStatus(cache.launchesById.a)).toBe('success');
    expect(getLaunchStatus(cache.launchesById.b)).toBe('failure');
    expect(getLaunchStatus(cache.launchesById.c)).toBe('upcoming');
  });

  it('filters by search, status, rocket and launchpad', () => {
    const filtered = filterAndSortLaunches(cache, {
      searchTerm: 'mission',
      datePreset: 'all',
      statuses: ['success'],
      rocketIds: ['r1'],
      launchpadIds: ['p1'],
      sortBy: 'date_desc',
    });

    expect(filtered).toHaveLength(1);
    expect(filtered[0].id).toBe('a');
  });

  it('groups by year and month', () => {
    const grouped = groupLaunchesByMonth(Object.values(cache.launchesById));
    expect(grouped.length).toBeGreaterThan(1);
    expect(grouped[0].data.length).toBeGreaterThan(0);
  });
});
