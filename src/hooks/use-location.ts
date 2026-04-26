import { useCallback, useEffect, useState } from 'react';
import * as Location from 'expo-location';

import { logError } from '@/src/lib/utils/error-logger';

export interface UserLocationState {
  latitude: number;
  longitude: number;
}

export function useUserLocation() {
  const [permissionStatus, setPermissionStatus] = useState<Location.PermissionStatus | null>(null);
  const [location, setLocation] = useState<UserLocationState | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const requestPermission = useCallback(async () => {
    setIsLoading(true);
    try {
      const { status } = await Location.requestForegroundPermissionsAsync();
      setPermissionStatus(status);

      if (status === Location.PermissionStatus.GRANTED) {
        const current = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });
        setLocation({
          latitude: current.coords.latitude,
          longitude: current.coords.longitude,
        });
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    requestPermission().catch(() => {
      logError(new Error('Location permission request failed.'), {
        feature: 'Location',
        operation: 'requestForegroundPermission',
      });
      setPermissionStatus(Location.PermissionStatus.DENIED);
    });
  }, [requestPermission]);

  return {
    permissionStatus,
    location,
    isLoading,
    requestPermission,
  };
}
