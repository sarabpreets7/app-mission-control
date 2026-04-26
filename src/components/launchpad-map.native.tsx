import { useMemo } from 'react';
import { Alert, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';

import { useUserLocation } from '@/src/hooks/use-location';
import { getDistanceKm } from '@/src/lib/utils/distance';
import type { Launchpad } from '@/src/types/spacex';

interface LaunchpadMapProps {
  launchpad: Launchpad;
}

export function LaunchpadMap({ launchpad }: LaunchpadMapProps) {
  const { permissionStatus, location, requestPermission } = useUserLocation();

  const distance = useMemo(() => {
    if (!location) {
      return null;
    }

    return getDistanceKm(location.latitude, location.longitude, launchpad.latitude, launchpad.longitude);
  }, [location, launchpad.latitude, launchpad.longitude]);

  const handleDirections = () => {
    const url = `http://maps.apple.com/?daddr=${launchpad.latitude},${launchpad.longitude}`;
    Linking.openURL(url).catch(() => {
      Alert.alert('Unable to open maps app', 'Please try again later.');
    });
  };

  return (
    <View style={styles.container}>
      <MapView
        style={styles.map}
        initialRegion={{
          latitude: launchpad.latitude,
          longitude: launchpad.longitude,
          latitudeDelta: 6,
          longitudeDelta: 6,
        }}
        showsUserLocation={permissionStatus === 'granted'}
        showsMyLocationButton>
        <Marker coordinate={{ latitude: launchpad.latitude, longitude: launchpad.longitude }} title={launchpad.name} />
      </MapView>

      <View style={styles.panel}>
        <Text style={styles.heading}>Launchpad Geospatial View</Text>
        <Text style={styles.copy}>{launchpad.fullName}</Text>
        {distance !== null ? (
          <Text style={styles.copy}>Distance from you: {distance.toFixed(1)} km</Text>
        ) : (
          <Text style={styles.copy}>User location unavailable.</Text>
        )}

        {permissionStatus === 'denied' ? (
          <Pressable style={styles.secondaryButton} onPress={requestPermission}>
            <Text style={styles.secondaryButtonText}>Retry location permission</Text>
          </Pressable>
        ) : null}

        <Pressable style={styles.button} onPress={handleDirections}>
          <Text style={styles.buttonText}>Get Directions</Text>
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
  map: {
    width: '100%',
    height: 250,
  },
  panel: {
    padding: 12,
    gap: 6,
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
