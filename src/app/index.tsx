import React, { useEffect } from 'react';
import { StyleSheet, View } from 'react-native';
import MapScreen from '../screens/MapScreen';
import { useDisasterStore } from '../store/useDisasterStore';

export default function IndexScreen() {
  const hydrateReports = useDisasterStore((s) => s.hydrateReports);

  useEffect(() => {
    hydrateReports();
  }, [hydrateReports]);

  return (
    <View style={styles.container}>
      <MapScreen />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
});