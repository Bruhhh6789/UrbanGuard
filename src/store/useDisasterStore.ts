import { create } from 'zustand';
import { Coordinates, InfrastructureReport } from '../types/disaster';
import { PermissionStatusKind } from '../utils/locationPermissions';
import {
  clearLocalReports,
  loadReportsFromLocal,
  saveReportsToLocal,
} from '../services/reportStorage';
import { CategoryFilter } from '../services/reportFilterPipeline';
import { syncReportsWithFallback } from '../services/reportSyncFallback';

const INITIAL_REPORTS: InfrastructureReport[] = [
  {
    id: '1',
    title: 'Jalan Berlubang Besar',
    description: 'Perlu rambu peringatan di sisi kiri jalan.',
    location: { latitude: -7.9215, longitude: 112.5982 },
    category: 'jalan_rusak',
    timestamp: Date.now(),
  },
];

interface DisasterState {
  // === P9: Lokasi & Daftar Laporan ===
  currentLocation: Coordinates | null;
  reports: InfrastructureReport[];

  // === P10: Izin & Status Hidrasi Cache ===
  permissionStatus: PermissionStatusKind;
  permissionMessage: string | null;
  isHydrated: boolean;

  // === P11: Filter Reaktif & Fallback Offline ===
  isSyncing: boolean;
  searchQuery: string;
  selectedCategory: CategoryFilter;
  maxDistanceKm: number | null;
  isOfflineMode: boolean;
  syncNotice: string | null;

  // === P12: Seleksi Laporan untuk Sinkronisasi Peta & Panel ===
  selectedReportId: string | null;

  // Actions
  setCurrentLocation: (location: Coordinates | null) => void;
  setPermissionState: (
    status: PermissionStatusKind,
    message: string | null
  ) => void;
  hydrateReports: () => Promise<void>;
  addReport: (report: InfrastructureReport) => Promise<void>;
  resetLocalReports: () => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedCategory: (category: CategoryFilter) => void;
  setMaxDistanceKm: (km: number | null) => void;
  clearFilters: () => void;
  syncReports: (
    fetchRemote?: () => Promise<InfrastructureReport[]>
  ) => Promise<void>;
  setSelectedReportId: (id: string | null) => void;
}

export const useDisasterStore = create<DisasterState>((set, get) => ({
  // Initial State P9
  currentLocation: null,
  reports: INITIAL_REPORTS,

  // Initial State P10
  permissionStatus: 'idle',
  permissionMessage: null,
  isHydrated: false,

  // Initial State P11
  isSyncing: false,
  searchQuery: '',
  selectedCategory: 'all',
  maxDistanceKm: null,
  isOfflineMode: false,
  syncNotice: null,

  // Initial State P12
  selectedReportId: null,

  setCurrentLocation: (currentLocation) => set({ currentLocation }),

  setPermissionState: (permissionStatus, permissionMessage) =>
    set({ permissionStatus, permissionMessage }),

  hydrateReports: async () => {
    try {
      const saved = await loadReportsFromLocal();
      if (saved.length > 0) {
        set({ reports: saved, isHydrated: true });
        return;
      }

      await saveReportsToLocal(get().reports);
      set({ isHydrated: true });
    } catch {
      set({
        isHydrated: true,
        isOfflineMode: true,
        syncNotice: 'Gagal memuat cache lokal; memakai data awal di memori.',
      });
    }
  },

  addReport: async (report) => {
    const nextReports = [report, ...get().reports];
    set({ reports: nextReports });
    try {
      await saveReportsToLocal(nextReports);
    } catch {
      set({
        syncNotice: 'Laporan tersimpan di memori, tetapi gagal ditulis ke disk.',
      });
    }
  },

  resetLocalReports: async () => {
    try {
      await clearLocalReports();
    } finally {
      set({
        reports: INITIAL_REPORTS,
        selectedReportId: null,
        syncNotice: 'Cache lokal direset ke data awal.',
      });
    }
  },

  setSearchQuery: (searchQuery) => set({ searchQuery }),

  setSelectedCategory: (selectedCategory) => set({ selectedCategory }),

  setMaxDistanceKm: (maxDistanceKm) => set({ maxDistanceKm }),

  clearFilters: () =>
    set({
      searchQuery: '',
      selectedCategory: 'all',
      maxDistanceKm: null,
    }),

  syncReports: async (fetchRemote) => {
    set({ isSyncing: true });
    try {
      const result = await syncReportsWithFallback(fetchRemote);
      set({
        reports: result.reports.length > 0 ? result.reports : get().reports,
        isOfflineMode: result.isOfflineFallback,
        syncNotice: result.message,
      });
    } finally {
      set({ isSyncing: false });
    }
  },

  setSelectedReportId: (selectedReportId) => set({ selectedReportId }),
}));