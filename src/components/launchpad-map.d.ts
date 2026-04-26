import type { JSX } from 'react';

import type { Launchpad } from '@/src/types/spacex';

export interface LaunchpadMapProps {
  launchpad: Launchpad;
}

export function LaunchpadMap(props: LaunchpadMapProps): JSX.Element;
