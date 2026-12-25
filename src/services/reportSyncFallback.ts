import { InfrastructureReport } from '../types/disaster';
import { loadReportsFromLocal, saveReportsToLocal } from './reportStorage';

export interface SyncResult {
  reports: InfrastructureReport[];
  source: 'remote' | 'local_cache';
  isOfflineFallback: boolean;
  message: string;
}

export async function syncReportsWithFallback(
  fetchRemote?: () => Promise<InfrastructureReport[]>
): Promise<SyncResult> {
  if (!fetchRemote) {
    const cached = await loadReportsFromLocal();
    return {
      reports: cached,
      source: 'local_cache',
      isOfflineFallback: true,
      message: 'Mode offline aktif: menampilkan data dari cache lokal.',
    };
  }

  try {
    const remoteReports = await fetchRemote();
    await saveReportsToLocal(remoteReports);
    return {
      reports: remoteReports,
      source: 'remote',
      isOfflineFallback: false,
      message: 'Data tersinkronisasi dengan server.',
    };
  } catch {
    const cached = await loadReportsFromLocal();
    return {
      reports: cached,
      source: 'local_cache',
      isOfflineFallback: true,
      message: 'Koneksi gagal/offline: fallback ke penyimpanan lokal.',
    };
  }
}