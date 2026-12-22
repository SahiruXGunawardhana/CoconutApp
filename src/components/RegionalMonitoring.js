import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { shadow } from '../theme/spacing';
import { regionalMonitoring } from '../data/mockData';
import StatusBadge from './StatusBadge';

// Renders genuine regional records when they exist; otherwise a calm empty state.
// Record shape: { id, region, note, status }
export default function RegionalMonitoring({ records = regionalMonitoring }) {
  if (!records || records.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <Ionicons name="map-outline" size={28} color={colors.green} />
        </View>
        <Text style={styles.emptyTitle}>Regional monitoring data is not yet available.</Text>
        <Text style={styles.emptyText}>
          Plantation information will appear here when verified regional data becomes available.
        </Text>
      </View>
    );
  }

  return (
    <View style={styles.card}>
      {records.map((r, i) => (
        <View key={r.id} style={[styles.row, i > 0 && styles.border]}>
          <View style={styles.rowIcon}>
            <Ionicons name="location-outline" size={18} color={colors.green} />
          </View>
          <View style={{ flex: 1 }}>
            <Text style={styles.name}>{r.region}</Text>
            {r.note ? <Text style={styles.note}>{r.note}</Text> : null}
          </View>
          {r.status ? <StatusBadge label={r.status} tone="neutral" size="sm" dot={false} /> : null}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  empty: {
    backgroundColor: colors.white,
    borderRadius: 24,
    paddingVertical: 28,
    paddingHorizontal: 24,
    alignItems: 'center',
    ...shadow.soft,
  },
  emptyIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 14,
  },
  emptyTitle: { ...type.h3, color: colors.text, textAlign: 'center' },
  emptyText: { ...type.body, color: colors.textSecondary, textAlign: 'center', marginTop: 6 },
  card: { backgroundColor: colors.white, borderRadius: 22, paddingHorizontal: 16, ...shadow.soft },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  border: { borderTopWidth: 1, borderTopColor: colors.border },
  rowIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  name: { ...type.bodyStrong, color: colors.text },
  note: { ...type.caption, color: colors.textSecondary },
});
