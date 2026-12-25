import React from 'react';
import { Linking, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { PermissionStatusKind } from '../utils/locationPermissions';

interface PermissionBannerProps {
  status: PermissionStatusKind;
  message: string | null;
  onRetryRequest: () => void;
}

export default function PermissionBanner({
  status,
  message,
  onRetryRequest,
}: PermissionBannerProps) {
  if (status === 'granted' || status === 'idle' || !message) {
    return null;
  }

  const isBlocked = status === 'blocked';

  return (
    <View style={styles.banner}>
      <Text style={styles.text}>{message}</Text>
      <TouchableOpacity
        style={styles.button}
        onPress={isBlocked ? () => Linking.openSettings() : onRetryRequest}
      >
        <Text style={styles.buttonText}>
          {isBlocked ? 'Buka Pengaturan' : 'Izinkan Lokasi'}
        </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  banner: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    zIndex: 10,
    backgroundColor: '#111827',
    padding: 12,
    borderRadius: 10,
    gap: 8,
  },
  text: {
    color: '#f9fafb',
    fontSize: 13,
  },
  button: {
    alignSelf: 'flex-start',
    backgroundColor: '#2563eb',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  buttonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 12,
  },
});