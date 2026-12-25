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
  currentLocation: Coordinates | null;
  reports: InfrastructureReport[];
  permissionStatus: PermissionStatusKind;
  permissionMessage: string | null;
  isHydrated: boolean;
  isSyncing: boolean;
  searchQuery: string;
  selectedCategory: CategoryFilter;
  maxDistanceKm: number | null;
  isOfflineMode: boolean;
  syncNotice: string | null;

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
}

export const useDisasterStore = create<DisasterState>((set, get) => ({
  currentLocation: null,
  reports: INITIAL_REPORTS,
  permissionStatus: 'idle',
  permissionMessage: null,
  isHydrated: false,
  isSyncing: false,
  searchQuery: '',
  selectedCategory: 'all',
  maxDistanceKm: null,
  isOfflineMode: false,
  syncNotice: null,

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
}));