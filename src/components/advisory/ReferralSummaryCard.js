import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../StatusBadge';
import RiskBadge from './RiskBadge';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

// Displays structured referral details on AdvisoryReferralScreen.
export default function ReferralSummaryCard({ referral }) {
  if (!referral) return null;

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Your Referral Summary</Text>
          <Text style={styles.refCode}>
            {referral.referenceId} · {referral.timestamp}
          </Text>
        </View>
        <StatusBadge label="Demo Referral — Not Submitted" tone="gold" size="sm" dot={false} />
      </View>

      {/* Farmer Question */}
      <View style={styles.section}>
        <Text style={styles.secLabel}>FARMER QUESTION</Text>
        <View style={styles.quoteBox}>
          <Ionicons name="chatbubble-ellipses-outline" size={17} color={colors.green} style={{ marginTop: 2 }} />
          <Text style={styles.quoteText}>"{referral.question}"</Text>
        </View>
      </View>

      {/* Farm Context */}
      <View style={styles.section}>
        <Text style={styles.secLabel}>FARM CONTEXT (SIMULATED DEMO)</Text>
        <View style={styles.grid}>
          <DetailRow label="District" value={referral.farmContext.district} />
          <DetailRow label="Agro-Ecological Zone" value={referral.farmContext.zone} />
          <DetailRow label="Season" value={referral.farmContext.season} />
          <DetailRow label="Palm Age" value={referral.farmContext.palmAge} isLast />
        </View>
      </View>

      {/* Information Collected */}
      <View style={styles.section}>
        <Text style={styles.secLabel}>INFORMATION COLLECTED</Text>
        <View style={styles.grid}>
          {referral.collectedAnswers.map((ans, idx) => (
            <DetailRow
              key={`${ans.label}-${idx}`}
              label={ans.label}
              value={ans.value}
              muted={ans.value === "I don't know"}
              isLast={idx === referral.collectedAnswers.length - 1}
            />
          ))}
        </View>
      </View>

      {/* Assessment Summary */}
      <View style={styles.section}>
        <Text style={styles.secLabel}>ASSESSMENT SUMMARY (SIMULATED)</Text>
        <View style={styles.assessBox}>
          <View style={styles.assessTop}>
            <RiskBadge level={referral.riskLevel} size="sm" />
            <Text style={styles.assessScore}>
              Score: {referral.score}% (Threshold {referral.threshold}%)
            </Text>
          </View>
          <Text style={styles.assessSubLabel}>Possible Concerns Considered</Text>
          <Text style={styles.assessVal}>{referral.concernsConsidered}</Text>

          <Text style={[styles.assessSubLabel, { marginTop: 10 }]}>Reason for Referral</Text>
          <Text style={styles.assessVal}>{referral.referralReason}</Text>
        </View>
      </View>

      <Text style={styles.footnote}>
        Local demonstration reference only. No information has been submitted to CRI or an agricultural officer.
      </Text>
    </View>
  );
}

function DetailRow({ label, value, muted = false, isLast = false }) {
  return (
    <View style={[styles.row, !isLast && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={[styles.rowValue, muted && styles.rowValueMuted]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 26,
    padding: 18,
    ...shadow.soft,
  },
  headRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8 },
  title: { ...type.h2, fontSize: 19, color: colors.text },
  refCode: { ...type.caption, color: colors.textSecondary, marginTop: 2 },

  section: { marginTop: 18 },
  secLabel: { ...type.overline, color: colors.textMuted, fontSize: 10.5, marginBottom: 8 },
  quoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.mint,
    borderRadius: 14,
    padding: 12,
  },
  quoteText: { ...type.bodyStrong, color: colors.forest, marginLeft: 9, flex: 1 },

  grid: {
    backgroundColor: colors.background,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 4,
  },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingVertical: 9 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { ...type.caption, color: colors.textSecondary, flex: 1, paddingRight: 10 },
  rowValue: { ...type.caption, fontFamily: fonts.bold, color: colors.text, textAlign: 'right', flex: 1 },
  rowValueMuted: { color: colors.textMuted, fontStyle: 'italic' },

  assessBox: {
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 14,
  },
  assessTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 8, marginBottom: 10 },
  assessScore: { fontFamily: fonts.bold, fontSize: 12, color: colors.forest },
  assessSubLabel: { ...type.caption, fontSize: 11, color: colors.textSecondary },
  assessVal: { ...type.bodyStrong, fontSize: 13.5, color: colors.text, marginTop: 2 },

  footnote: { ...type.caption, color: colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: 16 },
});
