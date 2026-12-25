import React, { useEffect, useRef } from 'react';
import { StyleSheet, View } from 'react-native';
import MapView, { Marker, Region } from 'react-native-maps';
import PermissionBanner from '../components/PermissionBanner';
import MapFilterBar from '../components/MapFilterBar';
import ReportBottomSheet from '../components/ReportBottomSheet';
import { useFilteredReports } from '../hooks/useFilteredReports';
import { useLocationTracking } from '../hooks/useLocationTracking';
import { useDisasterStore } from '../store/useDisasterStore';
import { InfrastructureReport } from '../types/disaster';
import { requestForegroundLocationPermission } from '../utils/locationPermissions';

const DEFAULT_REGION: Region = {
  latitude: -7.9215,
  longitude: 112.5982,
  latitudeDelta: 0.05,
  longitudeDelta: 0.05,
};

export default function MapScreen() {
  const mapRef = useRef<MapView | null>(null);

  const currentLocation = useDisasterStore((s) => s.currentLocation);
  const permissionStatus = useDisasterStore((s) => s.permissionStatus);
  const permissionMessage = useDisasterStore((s) => s.permissionMessage);
  const selectedReportId = useDisasterStore((s) => s.selectedReportId);
  const isSyncing = useDisasterStore((s) => s.isSyncing);
  const setSelectedReportId = useDisasterStore((s) => s.setSelectedReportId);
  const setPermissionState = useDisasterStore((s) => s.setPermissionState);
  const syncReports = useDisasterStore((s) => s.syncReports);

  const filteredReports = useFilteredReports();
  useLocationTracking();

  useEffect(() => {
    syncReports();
  }, [syncReports]);

  const handleRetryPermission = async () => {
  const res = await requestForegroundLocationPermission();
  setPermissionState(res.status, res.message);
  };

  const focusReport = (report: InfrastructureReport) => {
    setSelectedReportId(report.id);
    mapRef.current?.animateToRegion(
      {
        latitude: report.location.latitude,
        longitude: report.location.longitude,
        latitudeDelta: 0.015,
        longitudeDelta: 0.015,
      },
      450
    );
  };

  const initialRegion: Region = currentLocation
    ? {
        latitude: currentLocation.latitude,
        longitude: currentLocation.longitude,
        latitudeDelta: 0.04,
        longitudeDelta: 0.04,
      }
    : DEFAULT_REGION;

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        initialRegion={initialRegion}
        showsUserLocation={permissionStatus === 'granted'}
      >
        {filteredReports.map((report) => (
          <Marker
            key={report.id}
            coordinate={{
              latitude: report.location.latitude,
              longitude: report.location.longitude,
            }}
            title={report.title}
            description={report.description}
            onPress={() => focusReport(report)}
          />
        ))}
      </MapView>

      <PermissionBanner
        status={permissionStatus}
        message={permissionMessage}
        onRetryRequest={handleRetryPermission}
      />

      <MapFilterBar />

      <ReportBottomSheet
        reports={filteredReports}
        currentLocation={currentLocation}
        selectedReportId={selectedReportId}
        onSelectReport={focusReport}
        onSimulateOffline={() =>
          syncReports(() => Promise.reject(new Error('Simulated offline')))
        }
        isSyncing={isSyncing}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, position: 'relative' },
  map: { flex: 1 },
});