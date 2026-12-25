import { create } from 'zustand';
import { Coordinates, InfrastructureReport } from '../types/disaster';
import { PermissionStatusKind } from '../utils/locationPermissions';
import {
  clearLocalReports,
  loadReportsFromLocal,
  saveReportsToLocal,
} from '../services/reportStorage';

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
  setCurrentLocation: (location: Coordinates | null) => void;
  setPermissionState: (
    status: PermissionStatusKind,
    message: string | null
  ) => void;
  hydrateReports: () => Promise<void>;
  addReport: (report: InfrastructureReport) => Promise<void>;
  resetLocalReports: () => Promise<void>;
}

export const useDisasterStore = create<DisasterState>((set, get) => ({
  currentLocation: null,
  reports: INITIAL_REPORTS,
  permissionStatus: 'idle',
  permissionMessage: null,
  isHydrated: false,

  setCurrentLocation: (location) => set({ currentLocation: location }),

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
      set({ isHydrated: true });
    }
  },

  addReport: async (report) => {
    const nextReports = [report, ...get().reports];
    set({ reports: nextReports });
    try {
      await saveReportsToLocal(nextReports);
    } catch {
      // Biarkan state memori tetap jalan bila tulis disk gagal
    }
  },

  resetLocalReports: async () => {
    try {
      await clearLocalReports();
    } finally {
      set({ reports: INITIAL_REPORTS });
    }
  },
}));