import { Coordinates } from '../types/disaster';
import { calculateHaversineDistanceKm } from './haversine';

export function formatReportDistance(
  origin: Coordinates | null,
  target: Coordinates
): string {
  if (!origin) return 'Jarak belum tersedia';

  const km = calculateHaversineDistanceKm(origin, target);
  if (km < 1) {
    return `${Math.round(km * 1000)} m dari lokasi Anda`;
  }
  return `${km.toFixed(2)} km dari lokasi Anda`;
}