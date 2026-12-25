import * as Location from 'expo-location';

export type PermissionStatusKind = 'idle' | 'granted' | 'denied' | 'blocked';

export interface PermissionCheckResult {
  status: PermissionStatusKind;
  canAskAgain: boolean;
  message: string | null;
}

export async function getForegroundLocationPermission(): Promise<PermissionCheckResult> {
  const current = await Location.getForegroundPermissionsAsync();
  if (current.granted) {
    return { status: 'granted', canAskAgain: true, message: null };
  }

  return {
    status: current.canAskAgain ? 'denied' : 'blocked',
    canAskAgain: current.canAskAgain,
    message: current.canAskAgain
      ? 'Izin lokasi diperlukan untuk menampilkan posisi Anda di peta UrbanGuard.'
      : 'Izin lokasi diblokir permanen. Buka Pengaturan perangkat untuk mengaktifkannya.',
  };
}

export async function requestForegroundLocationPermission(): Promise<PermissionCheckResult> {
  const requested = await Location.requestForegroundPermissionsAsync();
  if (requested.granted) {
    return { status: 'granted', canAskAgain: true, message: null };
  }

  return {
    status: requested.canAskAgain ? 'denied' : 'blocked',
    canAskAgain: requested.canAskAgain,
    message: requested.canAskAgain
      ? 'Izin lokasi ditolak. Anda tetap bisa melihat cache laporan lokal.'
      : 'Izin lokasi diblokir permanen. Aktifkan melalui Pengaturan aplikasi.',
  };
}