import type { JSX } from 'react';

import type { Launchpad } from '@/src/types/spacex';

export interface HeatmapClusterMapProps {
  launchpads: Launchpad[];
}

export function HeatmapClusterMap(props: HeatmapClusterMapProps): JSX.Element;
