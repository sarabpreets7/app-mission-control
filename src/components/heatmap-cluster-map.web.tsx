import { Linking, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import type { Launchpad } from '@/src/types/spacex';

interface HeatmapClusterMapProps {
  launchpads: Launchpad[];
}

function densityLabel(attempts: number): string {
  if (attempts >= 80) return 'High';
  if (attempts >= 30) return 'Medium';
  return 'Low';
}

function densityColor(attempts: number): string {
  if (attempts >= 80) return '#ff7a66';
  if (attempts >= 30) return '#ffb45c';
  return '#73b8ff';
}

function openLaunchpad(launchpad: Launchpad) {
  const url = `https://www.google.com/maps/search/?api=1&query=${launchpad.latitude},${launchpad.longitude}`;
  Linking.openURL(url).catch(() => undefined);
}

export function HeatmapClusterMap({ launchpads }: HeatmapClusterMapProps) {
  const topLaunchpads = [...launchpads]
    .sort((a, b) => b.launchAttempts - a.launchAttempts)
    .slice(0, 20);

  return (
    <View style={styles.wrapper}>
      <View style={styles.header}>
        <Text style={styles.title}>Heatmap Web Fallback</Text>
        <Text style={styles.subtitle}>Interactive map clusters run on iOS/Android native builds.</Text>
      </View>

      <ScrollView contentContainerStyle={styles.listContent}>
        {topLaunchpads.map((launchpad) => (
          <View key={launchpad.id} style={styles.card}>
            <View style={styles.row}>
              <Text style={styles.padName}>{launchpad.name}</Text>
              <View style={[styles.badge, { backgroundColor: densityColor(launchpad.launchAttempts) }]}>
                <Text style={styles.badgeText}>{densityLabel(launchpad.launchAttempts)}</Text>
              </View>
            </View>
            <Text style={styles.copy}>Attempts: {launchpad.launchAttempts}</Text>
            <Text style={styles.copy}>{launchpad.locality}, {launchpad.region}</Text>
            <Pressable style={styles.button} onPress={() => openLaunchpad(launchpad)}>
              <Text style={styles.buttonText}>Open in Maps</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    flex: 1,
    borderRadius: 14,
    borderColor: '#22374d',
    borderWidth: 1,
    overflow: 'hidden',
    backgroundColor: '#0f1d2b',
  },
  header: {
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 8,
    borderBottomColor: '#22374d',
    borderBottomWidth: 1,
  },
  title: {
    color: '#eff6ff',
    fontSize: 14,
    fontWeight: '700',
  },
  subtitle: {
    color: '#a2bdd8',
    fontSize: 12,
    marginTop: 2,
  },
  listContent: {
    padding: 10,
    gap: 8,
  },
  card: {
    borderColor: '#2a4159',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    backgroundColor: '#122235',
    gap: 4,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: 8,
  },
  padName: {
    color: '#eff6ff',
    fontWeight: '700',
    flex: 1,
  },
  copy: {
    color: '#a2bdd8',
    fontSize: 12,
  },
  badge: {
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  badgeText: {
    color: '#1c252f',
    fontSize: 10,
    fontWeight: '700',
  },
  button: {
    marginTop: 4,
    backgroundColor: '#2a75bf',
    borderRadius: 8,
    paddingVertical: 8,
    alignItems: 'center',
  },
  buttonText: {
    color: '#f0f7ff',
    fontWeight: '700',
    fontSize: 12,
  },
});
