import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import StatusBadge from '../StatusBadge';
import { compareSellerVariety } from '../../utils/seedLensHelpers';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

// Displays predefined variety confidence bars (Tall / Dwarf / Hybrid — strictly only those provided),
// predicted variety, seller comparison, and unknown-age / uncertain notices.
export default function VarietyConfidenceBars({
  varietyList = [],
  varietyAI,
  varietyUncertain = false,
  varietyNote,
  sellerVariety,
  ageUnknown = false,
}) {
  const comparison = compareSellerVariety(sellerVariety, varietyAI, varietyUncertain);

  return (
    <View style={styles.card}>
      <View style={styles.headRow}>
        <View style={{ flex: 1 }}>
          <Text style={styles.title}>Seedling Variety</Text>
          <Text style={styles.sub}>Demo confidence distribution</Text>
        </View>
        <StatusBadge
          label={varietyUncertain ? 'Uncertain' : varietyAI || 'Demo'}
          tone={varietyUncertain ? 'amber' : 'success'}
          size="sm"
        />
      </View>

      {/* Confidence bars (only render entries explicitly present in scenario data) */}
      <View style={{ marginTop: 14 }}>
        {varietyList.map((item, idx) => {
          const isTop = idx === 0 && !varietyUncertain;
          return (
            <View key={item.name} style={[styles.barRow, idx > 0 && { marginTop: 10 }]}>
              <View style={styles.barLabelRow}>
                <Text style={[styles.varName, isTop && { color: colors.forest, fontFamily: fonts.extrabold }]}>
                  {item.name}
                </Text>
                <Text style={[styles.varPct, isTop && { color: colors.green }]}>{item.pct}%</Text>
              </View>
              <View style={styles.track}>
                <View
                  style={[
                    styles.fill,
                    {
                      width: `${Math.max(4, Math.min(100, item.pct))}%`,
                      backgroundColor: varietyUncertain
                        ? colors.amber
                        : isTop
                        ? colors.green
                        : colors.sage,
                    },
                  ]}
                />
              </View>
            </View>
          );
        })}
      </View>

      {/* Main predicted variety or uncertain message */}
      {varietyUncertain ? (
        <View style={styles.warnBox}>
          <Ionicons name="help-circle" size={18} color="#9A6414" style={{ marginTop: 1 }} />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.warnTitle}>Not Sure — Variety Needs Verification</Text>
            <Text style={styles.warnText}>
              {varietyNote || 'Variety scores are too close to confirm a single variety.'}
            </Text>
          </View>
        </View>
      ) : (
        <View style={styles.predBox}>
          <Text style={styles.predLabel}>Main Demo Prediction</Text>
          <Text style={styles.predVal}>{varietyAI}</Text>
        </View>
      )}

      {/* Seller Variety vs. Demo Result */}
      <View style={styles.compBox}>
        <View style={styles.compHead}>
          <Text style={styles.compTitle}>Seller Variety vs. Demo Result</Text>
          <StatusBadge label={comparison.status} tone={comparison.tone} size="sm" dot={false} />
        </View>
        <Text style={styles.compText}>{comparison.message}</Text>
      </View>

      {/* Age Unknown notice */}
      {ageUnknown ? (
        <View style={styles.warnBox}>
          <Ionicons name="time-outline" size={17} color="#9A6414" style={{ marginTop: 1 }} />
          <View style={{ flex: 1, marginLeft: 8 }}>
            <Text style={styles.warnTitle}>Age Unknown</Text>
            <Text style={styles.warnText}>
              Variety identification may be less reliable without age information.
            </Text>
          </View>
        </View>
      ) : null}

      <Text style={styles.foot}>
        Demo values only — variety identity has not been genetically or scientifically verified.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { backgroundColor: colors.white, borderRadius: 24, padding: 18, ...shadow.soft },
  headRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  title: { ...type.h2, fontSize: 18, color: colors.text },
  sub: { ...type.caption, color: colors.textSecondary, marginTop: 2 },

  barRow: {},
  barLabelRow: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 5 },
  varName: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  varPct: { fontFamily: fonts.extrabold, fontSize: 13.5, color: colors.textSecondary },
  track: { height: 10, borderRadius: 5, backgroundColor: '#EDF1EC', overflow: 'hidden' },
  fill: { height: '100%', borderRadius: 5 },

  predBox: {
    marginTop: 14,
    backgroundColor: colors.mint,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  predLabel: { ...type.caption, color: colors.textSecondary, fontFamily: fonts.semibold },
  predVal: { fontFamily: fonts.extrabold, fontSize: 15, color: colors.forest },

  compBox: {
    marginTop: 12,
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: 12,
  },
  compHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  compTitle: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.text },
  compText: { ...type.caption, color: colors.textSecondary, marginTop: 5, lineHeight: 17 },

  warnBox: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.amberSoft,
    borderRadius: 14,
    padding: 12,
  },
  warnTitle: { fontFamily: fonts.bold, fontSize: 12.5, color: '#7A4D0D' },
  warnText: { ...type.caption, color: '#7A4D0D', marginTop: 2, lineHeight: 17 },

  foot: { ...type.caption, color: colors.textMuted, fontSize: 11, marginTop: 12 },
});
