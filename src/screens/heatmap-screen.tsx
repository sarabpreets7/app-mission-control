import { useMemo } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { HeatmapClusterMap } from '@/src/components/heatmap-cluster-map';
import { useMissionData } from '@/src/hooks/use-spacex-data';

export function HeatmapScreen() {
  const { data } = useMissionData();

  const launchpads = useMemo(() => {
    if (!data?.cache) {
      return [];
    }
    return Object.values(data.cache.launchpadsById);
  }, [data?.cache]);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Launchpad Heatmap</Text>
      <Text style={styles.subtitle}>Cluster view across all known SpaceX launchpads</Text>

      {launchpads.length > 0 ? (
        <HeatmapClusterMap launchpads={launchpads} />
      ) : (
        <View style={styles.emptyWrap}>
          <Text style={styles.emptyText}>No launchpad data available.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#081421',
    padding: 14,
    gap: 10,
  },
  title: {
    color: '#eef5fe',
    fontSize: 24,
    fontWeight: '800',
  },
  subtitle: {
    color: '#9cb4cc',
    marginBottom: 6,
  },
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#22374d',
    backgroundColor: '#0f1d2b',
  },
  emptyText: {
    color: '#9cb4cc',
  },
});
