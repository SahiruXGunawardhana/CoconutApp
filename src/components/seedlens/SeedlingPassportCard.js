import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import QRCode from 'react-native-qrcode-svg';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../StatusBadge';
import SeedlingIllustration from './SeedlingIllustration';
import { GRADE_THEMES, SEEDLENS_STRINGS } from '../../data/seedLensDemoData';
import { compareSellerVariety, encodePassportQrPayload } from '../../utils/seedLensHelpers';
import { colors, gradients } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

// Digital certificate-style Seedling Passport with genuine scannable QR code.
export default function SeedlingPassportCard({ record, readOnlyBuyer = false }) {
  if (!record) return null;

  const gradeTheme = GRADE_THEMES[record.grade] || GRADE_THEMES.NotSure;
  const qrValue = encodePassportQrPayload(record);
  const comp = compareSellerVariety(record.varietySeller, record.varietyAI, record.varietyUncertain);
  const positives = (record.reasons || []).filter((r) => r.impact === 'positive');
  const negatives = (record.reasons || []).filter((r) => r.impact === 'negative');

  return (
    <View style={styles.card}>
      {/* Certificate top band */}
      <LinearGradient colors={gradients.splash} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.banner}>
        <View style={styles.bannerTop}>
          <StatusBadge
            label={readOnlyBuyer ? 'Buyer View · Read Only' : 'SeedLens Digital Passport'}
            tone="dark"
            icon={readOnlyBuyer ? 'eye-outline' : 'qr-code-outline'}
            size="sm"
          />
          <StatusBadge label={gradeTheme.code} tone={record.grade === 'A' ? 'success' : 'gold'} size="sm" dot={false} />
        </View>

        <View style={styles.identityRow}>
          <SeedlingIllustration
            view="front"
            variant={record.illustrationVariant || 'gradeA'}
            width={76}
            height={76}
            showBadge={false}
            style={styles.thumb}
          />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.idOver}>PASSPORT ID (DEMO)</Text>
            <Text style={styles.idText}>{record.passportId}</Text>
            <Text style={styles.nursery}>{record.nursery}</Text>
            <Text style={styles.date}>Scanned: {record.scanDate}</Text>
          </View>
        </View>
      </LinearGradient>

      <View style={styles.body}>
        {/* Prominent QR code */}
        <View style={styles.qrSection}>
          <View style={styles.qrFrame}>
            <QRCode value={qrValue} size={164} color={colors.forestDeep} backgroundColor="#FFFFFF" />
          </View>
          <Text style={styles.qrCaption}>Scan with CocoPulse AI (SeedLens) on another phone</Text>
          <Text style={styles.qrNote}>{SEEDLENS_STRINGS.en.qrDisclaimer}</Text>
        </View>

        {/* Seedling details */}
        <Text style={styles.secLabel}>SEEDLING DETAILS</Text>
        <View style={styles.table}>
          <Row label="Age" value={record.ageUnknown ? 'Unknown' : `${record.ageMonths} months`} />
          <Row
            label="Demo Identified Variety"
            value={`${record.varietyAI || 'Not Sure'}${record.varietyTopPct ? ` (${record.varietyTopPct}%)` : ''}`}
          />
          <Row label="Seller's Stated Variety" value={`${record.varietySeller} · ${comp.status}`} />
          <Row label="Quality Grade" value={`${gradeTheme.code} (${gradeTheme.shortStatus})`} />
          <Row label="Grade Reliability" value={record.gradeReliability || 'Demo'} isLast />
        </View>

        {/* Physical measurements */}
        {record.measurements ? (
          <>
            <Text style={[styles.secLabel, { marginTop: 18 }]}>PHYSICAL MEASUREMENTS (DEMO)</Text>
            <View style={styles.measRow}>
              <MiniMetric label="Height" value={`${record.measurements.height} cm`} />
              <MiniMetric label="Collar" value={`${record.measurements.collarGirth} cm`} />
              <MiniMetric label="Leaves" value={String(record.measurements.leafCount)} />
              <MiniMetric label="Split" value={String(record.measurements.splitLeaves)} />
            </View>
          </>
        ) : null}

        {/* Assessment explanation */}
        {positives.length > 0 || negatives.length > 0 ? (
          <>
            <Text style={[styles.secLabel, { marginTop: 18 }]}>ASSESSMENT EXPLANATION</Text>
            <View style={styles.reasonsBox}>
              {positives.map((r) => (
                <View key={r.label} style={styles.reasonLine}>
                  <Ionicons name="add-circle" size={16} color={colors.green} />
                  <Text style={styles.reasonText}>{r.label}</Text>
                </View>
              ))}
              {negatives.map((r) => (
                <View key={r.label} style={styles.reasonLine}>
                  <Ionicons name="remove-circle" size={16} color="#D99326" />
                  <Text style={styles.reasonText}>{r.label}</Text>
                </View>
              ))}
            </View>
          </>
        ) : null}

        {/* Uncertainty / Age warnings */}
        {record.warnings && record.warnings.length > 0 ? (
          <View style={styles.warnBox}>
            <Ionicons name="information-circle" size={17} color="#9A6414" style={{ marginTop: 1 }} />
            <View style={{ flex: 1, marginLeft: 8 }}>
              <Text style={styles.warnTitle}>{record.warnings[0].title}</Text>
              <Text style={styles.warnText}>{record.warnings[0].text}</Text>
            </View>
          </View>
        ) : null}

        {/* Verification footer */}
        <View style={styles.verifyRow}>
          <Ionicons name="checkmark-done-outline" size={17} color={colors.green} />
          <Text style={styles.verifyText}>Checked by: {record.checkedBy || 'SeedLens Demo'}</Text>
        </View>
        <Text style={styles.certFoot}>
          Local demonstration record — NOT an official CRI certificate or government registry tag.
        </Text>
      </View>
    </View>
  );
}

function Row({ label, value, isLast }) {
  return (
    <View style={[styles.row, !isLast && styles.rowBorder]}>
      <Text style={styles.rowLabel}>{label}</Text>
      <Text style={styles.rowVal}>{value}</Text>
    </View>
  );
}

function MiniMetric({ label, value }) {
  return (
    <View style={styles.metric}>
      <Text style={styles.metricVal}>{value}</Text>
      <Text style={styles.metricLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 28,
    overflow: 'hidden',
    borderWidth: 1.5,
    borderColor: 'rgba(211,171,104,0.45)',
    ...shadow.lifted,
  },
  banner: { padding: 18 },
  bannerTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  identityRow: { flexDirection: 'row', alignItems: 'center', marginTop: 16 },
  thumb: { borderRadius: 16, borderWidth: 2, borderColor: 'rgba(211,171,104,0.65)' },
  idOver: { ...type.overline, fontSize: 9.5, color: colors.gold },
  idText: { fontFamily: fonts.extrabold, fontSize: 19, color: '#fff', marginTop: 1 },
  nursery: { ...type.bodyStrong, fontSize: 13.5, color: 'rgba(255,255,255,0.9)', marginTop: 2 },
  date: { ...type.caption, color: 'rgba(255,255,255,0.68)', fontSize: 11.5, marginTop: 1 },

  body: { padding: 18 },
  qrSection: { alignItems: 'center', marginBottom: 18 },
  qrFrame: {
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 2,
    borderColor: colors.mintDeep,
    ...shadow.soft,
  },
  qrCaption: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.forest, marginTop: 10, textAlign: 'center' },
  qrNote: { ...type.caption, color: colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: 3 },

  secLabel: { ...type.overline, color: colors.textMuted, fontSize: 10.5, marginBottom: 8 },
  table: { backgroundColor: colors.background, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 4 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingVertical: 9 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { ...type.caption, color: colors.textSecondary, flex: 1, paddingRight: 8 },
  rowVal: { ...type.caption, fontFamily: fonts.bold, color: colors.text, textAlign: 'right', flex: 1 },

  measRow: { flexDirection: 'row', marginHorizontal: -4 },
  metric: {
    flex: 1,
    marginHorizontal: 4,
    backgroundColor: colors.mint,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 6,
    alignItems: 'center',
  },
  metricVal: { fontFamily: fonts.extrabold, fontSize: 14.5, color: colors.forest },
  metricLabel: { ...type.caption, fontSize: 10.5, color: colors.textSecondary, marginTop: 2 },

  reasonsBox: { backgroundColor: colors.background, borderRadius: 16, padding: 12 },
  reasonLine: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  reasonText: { ...type.caption, fontFamily: fonts.semibold, color: colors.text, marginLeft: 8, flex: 1 },

  warnBox: {
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.amberSoft,
    borderRadius: 14,
    padding: 12,
  },
  warnTitle: { fontFamily: fonts.bold, fontSize: 12.5, color: '#7A4D0D' },
  warnText: { ...type.caption, color: '#7A4D0D', marginTop: 2, lineHeight: 17 },

  verifyRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  verifyText: { fontFamily: fonts.bold, fontSize: 13, color: colors.forest, marginLeft: 7 },
  certFoot: { ...type.caption, fontSize: 11, color: colors.textMuted, textAlign: 'center', marginTop: 6 },
});
