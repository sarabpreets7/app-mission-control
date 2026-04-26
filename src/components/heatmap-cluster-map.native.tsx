import { useMemo, useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, type Region } from 'react-native-maps';

import { buildClusterIndex } from '@/src/lib/maps/clustering';
import type { Launchpad } from '@/src/types/spacex';

interface HeatmapClusterMapProps {
  launchpads: Launchpad[];
}

interface ClusterFeatureProperties {
  cluster?: boolean;
  cluster_id?: number;
  point_count?: number;
  launchpadId?: string;
  density?: number;
  name?: string;
}

function getZoomLevel(longitudeDelta: number): number {
  return Math.max(1, Math.floor(Math.log2(360 / longitudeDelta)));
}

function regionToBBox(region: Region): [number, number, number, number] {
  const west = region.longitude - region.longitudeDelta / 2;
  const south = region.latitude - region.latitudeDelta / 2;
  const east = region.longitude + region.longitudeDelta / 2;
  const north = region.latitude + region.latitudeDelta / 2;
  return [west, south, east, north];
}

function densityColor(density: number): string {
  if (density >= 3) return '#ff7a66';
  if (density === 2) return '#ffb45c';
  return '#73b8ff';
}

const DEFAULT_REGION: Region = {
  latitude: 28,
  longitude: -15,
  latitudeDelta: 120,
  longitudeDelta: 120,
};

export function HeatmapClusterMap({ launchpads }: HeatmapClusterMapProps) {
  const [region, setRegion] = useState<Region>(DEFAULT_REGION);

  const clusterIndex = useMemo(() => buildClusterIndex(launchpads), [launchpads]);

  const clusterFeatures = useMemo(() => {
    const bbox = regionToBBox(region);
    const zoom = getZoomLevel(region.longitudeDelta);
    return clusterIndex.getClusters(bbox, zoom);
  }, [clusterIndex, region]);

  return (
    <View style={styles.wrapper}>
      <MapView
        style={styles.map}
        region={region}
        onRegionChangeComplete={setRegion}>
        {clusterFeatures.map((feature: (typeof clusterFeatures)[number]) => {
          const [longitude, latitude] = feature.geometry.coordinates;
          const properties = feature.properties as ClusterFeatureProperties;

          if (properties.cluster && properties.cluster_id !== undefined) {
            const points = properties.point_count ?? 0;
            const size = Math.min(56, 30 + points / 3);

            return (
              <Marker
                key={`cluster-${properties.cluster_id}`}
                coordinate={{ latitude, longitude }}
                onPress={() => {
                  const expansionZoom = clusterIndex.getClusterExpansionZoom(properties.cluster_id ?? 0);
                  const children = clusterIndex.getLeaves(properties.cluster_id ?? 0, 25);
                  if (children.length === 0) {
                    return;
                  }

                  const [nextLng, nextLat] = children[0].geometry.coordinates;
                  setRegion({
                    latitude: nextLat,
                    longitude: nextLng,
                    latitudeDelta: Math.max(0.5, 80 / 2 ** expansionZoom),
                    longitudeDelta: Math.max(0.5, 80 / 2 ** expansionZoom),
                  });
                }}>
                <View style={[styles.clusterBubble, { width: size, height: size }]}>
                  <Text style={styles.clusterText}>{points}</Text>
                </View>
              </Marker>
            );
          }

          const density = properties.density ?? 1;

          return (
            <Marker
              key={`pad-${properties.launchpadId ?? `${latitude}-${longitude}`}`}
              coordinate={{ latitude, longitude }}
              title={properties.name ?? 'Launchpad'}>
              <View style={[styles.padDot, { backgroundColor: densityColor(density) }]} />
            </Marker>
          );
        })}
      </MapView>

      <View style={styles.legend}>
        <Text style={styles.legendTitle}>Launch density</Text>
        <Text style={styles.legendText}>Blue = low, Orange = medium, Red = high</Text>
      </View>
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
  },
  map: {
    width: '100%',
    height: '100%',
  },
  clusterBubble: {
    borderRadius: 999,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#386da8',
    borderWidth: 2,
    borderColor: '#9ec8f0',
  },
  clusterText: {
    color: '#f4f9ff',
    fontWeight: '700',
    fontSize: 12,
  },
  padDot: {
    width: 18,
    height: 18,
    borderRadius: 9,
    borderColor: '#f3f8ff',
    borderWidth: 1,
  },
  legend: {
    position: 'absolute',
    top: 10,
    left: 10,
    backgroundColor: '#0a1624cc',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  legendTitle: {
    color: '#eff6ff',
    fontWeight: '700',
    fontSize: 12,
  },
  legendText: {
    color: '#a2bdd8',
    fontSize: 11,
    marginTop: 2,
  },
});
