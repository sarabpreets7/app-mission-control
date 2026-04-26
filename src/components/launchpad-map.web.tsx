import { Linking, Pressable, StyleSheet, Text, View } from 'react-native';

import type { Launchpad } from '@/src/types/spacex';

interface LaunchpadMapProps {
  launchpad: Launchpad;
}

function openDirections(launchpad: Launchpad) {
  const url = `https://www.google.com/maps/dir/?api=1&destination=${launchpad.latitude},${launchpad.longitude}`;
  Linking.openURL(url).catch(() => undefined);
}

function openPin(launchpad: Launchpad) {
  const url = `https://www.google.com/maps/search/?api=1&query=${launchpad.latitude},${launchpad.longitude}`;
  Linking.openURL(url).catch(() => undefined);
}

export function LaunchpadMap({ launchpad }: LaunchpadMapProps) {
  return (
    <View style={styles.container}>
      <View style={styles.panel}>
        <Text style={styles.heading}>Launchpad Geospatial View (Web Fallback)</Text>
        <Text style={styles.copy}>{launchpad.fullName}</Text>
        <Text style={styles.copy}>Location: {launchpad.latitude.toFixed(4)}, {launchpad.longitude.toFixed(4)}</Text>
        <Text style={styles.copy}>Native map rendering is available on iOS/Android build.</Text>

        <Pressable style={styles.button} onPress={() => openPin(launchpad)}>
          <Text style={styles.buttonText}>Open Launchpad on Map</Text>
        </Pressable>
        <Pressable style={styles.secondaryButton} onPress={() => openDirections(launchpad)}>
          <Text style={styles.secondaryButtonText}>Get Directions</Text>
        </Pressable>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: '#0f1d2c',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#21364d',
    overflow: 'hidden',
  },
  panel: {
    padding: 12,
    gap: 8,
  },
  heading: {
    color: '#edf6ff',
    fontWeight: '700',
    fontSize: 15,
  },
  copy: {
    color: '#9ab3cc',
    fontSize: 12,
  },
  button: {
    marginTop: 6,
    borderRadius: 10,
    backgroundColor: '#2a75bf',
    paddingVertical: 10,
    alignItems: 'center',
  },
  buttonText: {
    color: '#f0f7ff',
    fontWeight: '700',
  },
  secondaryButton: {
    marginTop: 6,
    borderRadius: 10,
    borderColor: '#59799b',
    borderWidth: 1,
    paddingVertical: 10,
    alignItems: 'center',
  },
  secondaryButtonText: {
    color: '#b0c9e4',
    fontWeight: '600',
    fontSize: 12,
  },
});
