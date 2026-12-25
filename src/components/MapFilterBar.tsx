import React from 'react';
import { StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { useDisasterStore } from '../store/useDisasterStore';
import { CategoryFilter } from '../services/reportFilterPipeline';

const CATEGORIES: { key: CategoryFilter; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'jalan_rusak', label: 'Jalan' },
  { key: 'banjir', label: 'Banjir' },
  { key: 'longsor', label: 'Longsor' },
  { key: 'fasum', label: 'Fasum' },
];

export default function MapFilterBar() {
  const searchQuery = useDisasterStore((s) => s.searchQuery);
  const selectedCategory = useDisasterStore((s) => s.selectedCategory);
  const isOfflineMode = useDisasterStore((s) => s.isOfflineMode);
  const setSearchQuery = useDisasterStore((s) => s.setSearchQuery);
  const setSelectedCategory = useDisasterStore((s) => s.setSelectedCategory);

  return (
    <View style={styles.wrapper}>
      {isOfflineMode && (
        <View style={styles.offlineBadge}>
          <Text style={styles.offlineText}>Offline Fallback • Cache Lokal</Text>
        </View>
      )}
      <TextInput
        value={searchQuery}
        onChangeText={setSearchQuery}
        placeholder="Cari laporan infrastruktur..."
        placeholderTextColor="#6b7280"
        style={styles.input}
      />
      <View style={styles.chips}>
        {CATEGORIES.map((item) => {
          const active = selectedCategory === item.key;
          return (
            <TouchableOpacity
              key={item.key}
              style={[styles.chip, active && styles.chipActive]}
              onPress={() => setSelectedCategory(item.key)}
            >
              <Text style={[styles.chipText, active && styles.chipTextActive]}>
                {item.label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    position: 'absolute',
    top: 12,
    left: 12,
    right: 12,
    zIndex: 9,
    gap: 8,
  },
  offlineBadge: {
    alignSelf: 'flex-start',
    backgroundColor: '#92400e',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
  },
  offlineText: { color: '#fef3c7', fontSize: 11, fontWeight: '600' },
  input: {
    backgroundColor: '#ffffff',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 9,
    fontSize: 14,
    color: '#111827',
    elevation: 3,
  },
  chips: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  chip: {
    backgroundColor: '#f3f4f6',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  chipActive: { backgroundColor: '#1d4ed8' },
  chipText: { fontSize: 12, color: '#1f2937' },
  chipTextActive: { color: '#ffffff', fontWeight: '600' },
});