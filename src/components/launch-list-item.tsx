import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { formatLaunchDate } from '@/src/lib/utils/date';
import type { LaunchWithRelations } from '@/src/types/spacex';

interface LaunchListItemProps {
  launch: LaunchWithRelations;
  isBookmarked: boolean;
  onPress: () => void;
}

function statusColor(status: LaunchWithRelations['statusLabel']): string {
  switch (status) {
    case 'success':
      return '#1d6d3a';
    case 'failure':
      return '#8a2f2f';
    case 'upcoming':
      return '#2d4f8a';
    default:
      return '#596677';
  }
}

export function LaunchListItem({ launch, isBookmarked, onPress }: LaunchListItemProps) {
  return (
    <Pressable onPress={onPress} style={styles.card}>
      <View style={styles.leftColumn}>
        {launch.patchImage ? (
          <Image source={{ uri: launch.patchImage }} style={styles.patch} resizeMode="contain" />
        ) : (
          <View style={[styles.patch, styles.patchFallback]}>
            <Text style={styles.patchFallbackText}>No Patch</Text>
          </View>
        )}
      </View>

      <View style={styles.rightColumn}>
        <View style={styles.rowSpaceBetween}>
          <Text style={styles.title}>{launch.missionName}</Text>
          {isBookmarked ? <Text style={styles.bookmark}>★</Text> : null}
        </View>

        <Text style={styles.subtle}>{formatLaunchDate(launch.dateUtc)}</Text>

        <View style={styles.metaRow}>
          <View style={[styles.badge, { backgroundColor: statusColor(launch.statusLabel) }]}>
            <Text style={styles.badgeText}>{launch.statusLabel.toUpperCase()}</Text>
          </View>
          <Text style={styles.subtle}>{launch.rocket?.name ?? launch.rocketId}</Text>
        </View>

        <Text style={styles.subtle}>{launch.launchpad?.name ?? 'Unknown launchpad'}</Text>
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    gap: 12,
    borderRadius: 14,
    backgroundColor: '#121f2d',
    borderWidth: 1,
    borderColor: '#26384b',
    padding: 12,
    marginBottom: 10,
  },
  leftColumn: {
    width: 64,
    alignItems: 'center',
    justifyContent: 'center',
  },
  rightColumn: {
    flex: 1,
    gap: 5,
  },
  patch: {
    width: 56,
    height: 56,
  },
  patchFallback: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#1e2b39',
    borderRadius: 10,
  },
  patchFallbackText: {
    color: '#7f96ad',
    fontSize: 10,
  },
  rowSpaceBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 10,
  },
  title: {
    color: '#edf5fe',
    fontSize: 16,
    fontWeight: '700',
    flex: 1,
  },
  subtle: {
    color: '#9cb4cc',
    fontSize: 12,
  },
  metaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  badgeText: {
    color: '#eff7ff',
    fontWeight: '700',
    fontSize: 10,
  },
  bookmark: {
    color: '#ffd66b',
    fontSize: 16,
  },
});
