import Supercluster from 'supercluster';

import type { Launchpad } from '@/src/types/spacex';

export interface ClusterPointProps {
  launchpadId: string;
  density: number;
  name: string;
}

export type MapClusterPoint = GeoJSON.Feature<GeoJSON.Point, ClusterPointProps>;

function toDensity(launchCount: number): number {
  if (launchCount >= 80) return 3;
  if (launchCount >= 30) return 2;
  return 1;
}

export function buildClusterIndex(launchpads: Launchpad[]): Supercluster<ClusterPointProps> {
  const points: MapClusterPoint[] = launchpads.map((launchpad) => ({
    type: 'Feature',
    geometry: {
      type: 'Point',
      coordinates: [launchpad.longitude, launchpad.latitude],
    },
    properties: {
      launchpadId: launchpad.id,
      density: toDensity(launchpad.launchAttempts),
      name: launchpad.name,
    },
  }));

  const cluster = new Supercluster<ClusterPointProps>({
    radius: 45,
    maxZoom: 17,
  });

  cluster.load(points);
  return cluster;
}
