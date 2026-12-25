import React, { useEffect, useMemo, useRef } from 'react';
import { StyleSheet, View, Text } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import { useDisasterStore } from '../store/useDisasterStore';
import { useLocationTracking } from '../hooks/useLocationTracking';
import {
  calculateHaversineDistanceKm,
  formatDistance,
} from '../utils/haversine';

const FALLBACK_REGION: Region = {
  latitude: -7.9215,
  longitude: 112.5982,
  latitudeDelta: 0.02,
  longitudeDelta: 0.02,
};

export default function MapScreen() {
  const mapRef = useRef<MapView | null>(null);
  const { errorMsg, isLoading } = useLocationTracking();
  const currentLocation = useDisasterStore((s) => s.currentLocation);
  const reports = useDisasterStore((s) => s.reports);

  useEffect(() => {
    if (!currentLocation || !mapRef.current) return;
    mapRef.current.animateToRegion(
      {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },
      600
    );
  }, [currentLocation]);

  const markersWithDistance = useMemo(() => {
    return reports.map((report) => {
      const distanceLabel = currentLocation
        ? formatDistance(
            calculateHaversineDistanceKm(currentLocation, report.location)
          )
        : 'Jarak belum tersedia';

      return { report, distanceLabel };
    });
  }, [reports, currentLocation]);

  if (errorMsg) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{errorMsg}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={FALLBACK_REGION}
        showsUserLocation
        showsMyLocationButton
      >
        {markersWithDistance.map(({ report, distanceLabel }) => (
          <Marker
            key={report.id}
            coordinate={report.location}
            title={report.title}
            description={`${distanceLabel} • ${report.description}`}
          />
        ))}
      </MapView>

      {isLoading && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>Mencari sinyal GPS...</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  map: { flex: 1 },
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  error: { color: '#b91c1c', textAlign: 'center' },
  badge: {
    position: 'absolute',
    top: 16,
    alignSelf: 'center',
    backgroundColor: 'rgba(17, 24, 39, 0.85)',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 999,
  },
  badgeText: { color: '#fff', fontSize: 12 },
});