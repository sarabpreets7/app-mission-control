export type LaunchStatus = 'success' | 'failure' | 'upcoming' | 'unknown';

export type DatePreset = '30d' | '1y' | 'all';

export type SortOption = 'date_desc' | 'date_asc' | 'mission_asc';

export interface Launch {
  id: string;
  missionName: string;
  dateUtc: string;
  rocketId: string;
  launchpadId: string | null;
  details: string | null;
  success: boolean | null;
  upcoming: boolean;
  patchImage: string | null;
  articleUrl: string | null;
  webcastUrl: string | null;
  wikipediaUrl: string | null;
  flickrImages: string[];
  payloadIds: string[];
}

export interface Launchpad {
  id: string;
  name: string;
  fullName: string;
  locality: string;
  region: string;
  latitude: number;
  longitude: number;
  launchAttempts: number;
  launchSuccesses: number;
  details: string;
  status: string;
}

export interface Rocket {
  id: string;
  name: string;
  type: string;
  company: string;
}

export interface MissionCache {
  launchesById: Record<string, Launch>;
  launchOrder: string[];
  launchpadsById: Record<string, Launchpad>;
  rocketsById: Record<string, Rocket>;
  lastSyncedAt: string | null;
}

export interface DataFreshness {
  lastSyncedAt: string | null;
  isFromCache: boolean;
  isStale: boolean;
}

export interface LaunchFilterState {
  searchTerm: string;
  datePreset: DatePreset;
  statuses: LaunchStatus[];
  rocketIds: string[];
  launchpadIds: string[];
  sortBy: SortOption;
}

export interface LaunchListSection {
  title: string;
  data: Launch[];
}

export interface LaunchWithRelations extends Launch {
  launchpad: Launchpad | null;
  rocket: Rocket | null;
  statusLabel: LaunchStatus;
}
