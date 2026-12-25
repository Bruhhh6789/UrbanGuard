import { useEffect, useState } from 'react';
import * as Location from 'expo-location';
import { useDisasterStore } from '../store/useDisasterStore';

export function useLocationTracking() {
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const setCurrentLocation = useDisasterStore((s) => s.setCurrentLocation);

  useEffect(() => {
    let isMounted = true;
    let subscription: Location.LocationSubscription | null = null;

    async function start() {
      try {
        const { status } = await Location.requestForegroundPermissionsAsync();
        if (status !== 'granted') {
          if (isMounted) {
            setErrorMsg('Izin lokasi belum diberikan.');
            setIsLoading(false);
          }
          return;
        }

        const initial = await Location.getCurrentPositionAsync({
          accuracy: Location.Accuracy.Balanced,
        });

        if (isMounted) {
          setCurrentLocation({
            latitude: initial.coords.latitude,
            longitude: initial.coords.longitude,
          });
          setIsLoading(false);
        }

        subscription = await Location.watchPositionAsync(
          {
            accuracy: Location.Accuracy.Balanced,
            timeInterval: 5000,
            distanceInterval: 10,
          },
          (pos) => {
            if (!isMounted) return;
            setCurrentLocation({
              latitude: pos.coords.latitude,
              longitude: pos.coords.longitude,
            });
          }
        );
      } catch {
        if (isMounted) {
          setErrorMsg('Gagal membaca lokasi GPS.');
          setIsLoading(false);
        }
      }
    }

    start();

    return () => {
      isMounted = false;
      subscription?.remove();
    };
  }, [setCurrentLocation]);

  return { errorMsg, isLoading };
}