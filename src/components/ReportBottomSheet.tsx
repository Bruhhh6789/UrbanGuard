import React from 'react';
import {
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Coordinates, InfrastructureReport } from '../types/disaster';
import { formatReportDistance } from '../utils/formatDistance';

interface ReportBottomSheetProps {
  reports: InfrastructureReport[];
  currentLocation: Coordinates | null;
  selectedReportId: string | null;
  onSelectReport: (report: InfrastructureReport) => void;
  onSimulateOffline: () => void;
  isSyncing: boolean;
}

export default function ReportBottomSheet({
  reports,
  currentLocation,
  selectedReportId,
  onSelectReport,
  onSimulateOffline,
  isSyncing,
}: ReportBottomSheetProps) {
  return (
    <View style={styles.sheet}>
      <View style={styles.header}>
        <Text style={styles.title}>Laporan Terfilter ({reports.length})</Text>
        <TouchableOpacity
          style={styles.syncBtn}
          onPress={onSimulateOffline}
          disabled={isSyncing}
        >
          <Text style={styles.syncBtnText}>
            {isSyncing ? 'Sync...' : 'Uji Offline'}
          </Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={reports}
        keyExtractor={(item) => item.id}
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            Tidak ada laporan yang cocok dengan filter saat ini.
          </Text>
        }
        renderItem={({ item }) => {
          const active = item.id === selectedReportId;
          return (
            <TouchableOpacity
              style={[styles.card, active && styles.cardActive]}
              onPress={() => onSelectReport(item)}
            >
              <Text style={styles.category}>{item.category}</Text>
              <Text style={styles.cardTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Text style={styles.meta} numberOfLines={1}>
                {formatReportDistance(currentLocation, item.location)}
              </Text>
            </TouchableOpacity>
          );
        }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  sheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    paddingTop: 12,
    paddingBottom: 18,
    elevation: 8,
    maxHeight: 205,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    marginBottom: 8,
  },
  title: { fontSize: 14, fontWeight: '700', color: '#111827' },
  syncBtn: {
    backgroundColor: '#0f172a',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
  },
  syncBtnText: { color: '#f8fafc', fontSize: 12, fontWeight: '600' },
  listContent: { paddingHorizontal: 14, gap: 10 },
  card: {
    width: 230,
    backgroundColor: '#f8fafc',
    borderRadius: 12,
    padding: 12,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    gap: 4,
  },
  cardActive: {
    borderColor: '#2563eb',
    backgroundColor: '#eff6ff',
  },
  category: { fontSize: 11, color: '#2563eb', fontWeight: '700' },
  cardTitle: { fontSize: 14, fontWeight: '700', color: '#0f172a' },
  meta: { fontSize: 12, color: '#475569' },
  emptyText: { fontSize: 13, color: '#64748b', paddingVertical: 12 },
});