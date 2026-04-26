import { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  RefreshControl,
  SectionList,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useRouter } from 'expo-router';

import { FilterControls } from '@/src/components/filter-controls';
import { LaunchListItem } from '@/src/components/launch-list-item';
import { OfflineBanner } from '@/src/components/offline-banner';
import { SyncStatus } from '@/src/components/sync-status';
import { useDebouncedValue } from '@/src/hooks/use-debounced-value';
import { useBackgroundSync, useMissionData } from '@/src/hooks/use-spacex-data';
import { filterAndSortLaunches, groupLaunchesByMonth, withRelations } from '@/src/lib/utils/launches';
import { useBookmarksStore } from '@/src/state/bookmarks-store';
import { useFilterStore } from '@/src/state/filters-store';

export function LaunchesScreen() {
  const router = useRouter();
  useBackgroundSync();

  const { data, isLoading, isRefetching, refetch, error } = useMissionData();

  const {
    searchTerm,
    datePreset,
    statuses,
    rocketIds,
    launchpadIds,
    sortBy,
    setSearchTerm,
    setDatePreset,
    toggleStatus,
    toggleRocket,
    toggleLaunchpad,
    setSortBy,
    clearFilters,
  } = useFilterStore();

  const [searchInput, setSearchInput] = useState(searchTerm);
  const debouncedSearch = useDebouncedValue(searchInput, 300);

  const { launchIds, hydrate, isBookmarked } = useBookmarksStore();

  useEffect(() => {
    hydrate().catch(() => undefined);
  }, [hydrate]);

  useEffect(() => {
    setSearchTerm(debouncedSearch);
  }, [debouncedSearch, setSearchTerm]);

  const cache = data?.cache;

  const rocketItems = useMemo(() => {
    if (!cache) {
      return [];
    }
    return Object.values(cache.rocketsById)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((rocket) => ({ id: rocket.id, label: rocket.name }));
  }, [cache]);

  const launchpadItems = useMemo(() => {
    if (!cache) {
      return [];
    }
    return Object.values(cache.launchpadsById)
      .sort((a, b) => a.name.localeCompare(b.name))
      .map((launchpad) => ({ id: launchpad.id, label: launchpad.name }));
  }, [cache]);

  const sections = useMemo(() => {
    if (!cache) {
      return [];
    }

    const filtered = filterAndSortLaunches(cache, {
      searchTerm,
      datePreset,
      statuses,
      rocketIds,
      launchpadIds,
      sortBy,
    });

    return groupLaunchesByMonth(filtered);
  }, [cache, searchTerm, datePreset, statuses, rocketIds, launchpadIds, sortBy]);

  if (isLoading) {
    return (
      <View style={styles.centeredContainer}>
        <ActivityIndicator size="large" color="#76adff" />
        <Text style={styles.centeredText}>Loading launches...</Text>
      </View>
    );
  }

  if (error || !cache) {
    return (
      <View style={styles.centeredContainer}>
        <Text style={styles.errorTitle}>Unable to load mission data</Text>
        <Text style={styles.errorSubtitle}>Check your network and pull to retry.</Text>
      </View>
    );
  }

  const warningText = data.warnings.join(' ');

  return (
    <View style={styles.container}>
      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        stickySectionHeadersEnabled
        contentContainerStyle={styles.listContent}
        refreshControl={<RefreshControl tintColor="#76adff" refreshing={isRefetching} onRefresh={refetch} />}
        ListHeaderComponent={
          <>
            <Text style={styles.title}>SpaceX Mission Control</Text>
            <Text style={styles.subtitle}>1000+ launches, offline-first explorer</Text>

            <SyncStatus lastSyncedAt={cache.lastSyncedAt} isFromCache={data.isFromCache} />
            <OfflineBanner visible={data.isStale || data.isFromCache} message={warningText || 'Using cached data while offline.'} />

            <FilterControls
              searchTerm={searchInput}
              datePreset={datePreset}
              statuses={statuses}
              selectedRocketIds={rocketIds}
              selectedLaunchpadIds={launchpadIds}
              sortBy={sortBy}
              rocketItems={rocketItems}
              launchpadItems={launchpadItems}
              onSearchChange={setSearchInput}
              onDatePresetChange={setDatePreset}
              onStatusToggle={toggleStatus}
              onRocketToggle={toggleRocket}
              onLaunchpadToggle={toggleLaunchpad}
              onSortChange={setSortBy}
              onClear={() => {
                clearFilters();
                setSearchInput('');
              }}
            />

            <View style={styles.summaryRow}>
              <Text style={styles.summaryText}>Results: {sections.reduce((total, section) => total + section.data.length, 0)}</Text>
              <Text style={styles.summaryText}>Bookmarks: {launchIds.length}</Text>
            </View>
          </>
        }
        renderSectionHeader={({ section }) => (
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionHeaderText}>{section.title}</Text>
          </View>
        )}
        renderItem={({ item }) => {
          const launch = withRelations(cache, item.id);
          if (!launch) {
            return null;
          }

          return (
            <LaunchListItem
              launch={launch}
              isBookmarked={isBookmarked(item.id)}
              onPress={() => router.push({ pathname: '/launch/[id]', params: { id: item.id } })}
            />
          );
        }}
        ListEmptyComponent={<Text style={styles.emptyText}>No launches match current filters.</Text>}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#081421',
  },
  listContent: {
    padding: 14,
    paddingBottom: 100,
  },
  title: {
    color: '#eef5fe',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: '#9eb2c8',
    marginTop: 4,
    marginBottom: 10,
  },
  summaryRow: {
    marginBottom: 10,
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  summaryText: {
    color: '#8ea7bf',
    fontSize: 12,
  },
  sectionHeader: {
    backgroundColor: '#081421',
    paddingVertical: 8,
  },
  sectionHeaderText: {
    color: '#5f8fbe',
    fontWeight: '700',
    fontSize: 13,
  },
  centeredContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#081421',
    padding: 20,
  },
  centeredText: {
    color: '#95b6d6',
    marginTop: 10,
  },
  errorTitle: {
    color: '#efb3b3',
    fontWeight: '700',
    fontSize: 18,
  },
  errorSubtitle: {
    color: '#bd8e8e',
    marginTop: 6,
    textAlign: 'center',
  },
  emptyText: {
    color: '#9eb2c8',
    marginTop: 20,
    textAlign: 'center',
  },
});
