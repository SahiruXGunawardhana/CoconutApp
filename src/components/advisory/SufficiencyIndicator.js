import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RiskBadge from './RiskBadge';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { RISK_CONFIG } from '../../data/advisoryDemoData';

// Compact top information-sufficiency and risk bar inside AdvisoryChatScreen.
export default function SufficiencyIndicator({
  knownCount,
  totalDetails,
  score,
  threshold,
  riskLevel,
  onInfoPress,
}) {
  const cfg = RISK_CONFIG[riskLevel] || RISK_CONFIG.medium;
  const barColor = score >= threshold && riskLevel !== 'high' ? colors.green : cfg.color;
  const clampedScore = Math.max(0, Math.min(100, score));
  const clampedThreshold = Math.max(10, Math.min(95, threshold));

  return (
    <View style={styles.card}>
      <View style={styles.topRow}>
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>Information Collected</Text>
            <Pressable onPress={onInfoPress} hitSlop={10} style={styles.infoBtn} accessibilityLabel="About simulated score">
              <Ionicons name="information-circle-outline" size={17} color={colors.textSecondary} />
            </Pressable>
          </View>
          <Text style={styles.detailsText}>
            {knownCount} of {totalDetails} important details known
          </Text>
        </View>
        <RiskBadge level={riskLevel} size="sm" />
      </View>

      {/* Progress bar with demo threshold marker */}
      <View style={styles.barRow}>
        <View style={styles.trackWrap}>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${clampedScore}%`, backgroundColor: barColor }]} />
          </View>
          <View style={[styles.marker, { left: `${clampedThreshold}%` }]} />
        </View>
        <Text style={[styles.scoreText, { color: barColor }]}>{clampedScore}%</Text>
      </View>

      <View style={styles.footRow}>
        <Text style={styles.footText}>Demo score · Target threshold: {clampedThreshold}%</Text>
        <Text style={styles.simPill}>Simulated</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  titleRow: { flexDirection: 'row', alignItems: 'center' },
  title: { fontFamily: fonts.bold, fontSize: 13, color: colors.forest },
  infoBtn: { marginLeft: 5, padding: 2 },
  detailsText: { ...type.caption, color: colors.textSecondary, fontSize: 11.5, marginTop: 1 },

  barRow: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  trackWrap: { flex: 1, height: 14, justifyContent: 'center', marginRight: 10 },
  track: { height: 8, borderRadius: 4, backgroundColor: '#EAEFE9', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 4 },
  marker: {
    position: 'absolute',
    top: 1,
    bottom: 1,
    width: 2,
    backgroundColor: colors.forest,
    borderRadius: 1,
  },
  scoreText: { fontFamily: fonts.extrabold, fontSize: 13.5, width: 38, textAlign: 'right' },

  footRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 4 },
  footText: { ...type.caption, fontSize: 11, color: colors.textMuted },
  simPill: {
    fontFamily: fonts.bold,
    fontSize: 10,
    color: '#8A6420',
    backgroundColor: colors.goldSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
  },
});
