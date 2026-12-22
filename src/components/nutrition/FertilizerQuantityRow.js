import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { formatQuantity } from '../../utils/nutritionHelpers';

// Single fertilizer or organic-material quantity row supporting Per Palm / Entire Plantation scaling.
export default function FertilizerQuantityRow({ item, palmCount, isEntirePlot, isOrganic = false, isLast = false }) {
  const qty = formatQuantity(item.amount, item.unit, palmCount, isEntirePlot);
  const isZero = item.amount === 0;

  return (
    <View style={[styles.row, !isLast && styles.border]}>
      <View style={[styles.iconBox, isOrganic ? styles.iconOrg : styles.iconInorg, isZero && styles.iconZero]}>
        <Ionicons
          name={isZero ? 'pause-circle-outline' : isOrganic ? 'leaf-outline' : 'flask-outline'}
          size={18}
          color={isZero ? colors.textMuted : isOrganic ? colors.green : '#B58A3E'}
        />
      </View>

      <View style={styles.mid}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.period}>{item.period}</Text>
        {item.note ? <Text style={styles.note}>{item.note}</Text> : null}
      </View>

      <View style={styles.right}>
        <Text style={[styles.amount, isZero && { color: colors.textMuted }]}>{qty.primary}</Text>
        {qty.sub ? <Text style={styles.sub}>{qty.sub}</Text> : null}
        {qty.bags ? (
          <View style={styles.bagBadge}>
            <Text style={styles.bagText}>{qty.bags}</Text>
          </View>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 13 },
  border: { borderBottomWidth: 1, borderBottomColor: colors.border },
  iconBox: {
    width: 38,
    height: 38,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconInorg: { backgroundColor: colors.goldSoft },
  iconOrg: { backgroundColor: colors.mint },
  iconZero: { backgroundColor: '#F0F2EF' },
  mid: { flex: 1, paddingRight: 10 },
  name: { ...type.bodyStrong, fontFamily: fonts.bold, color: colors.text },
  period: { ...type.caption, color: colors.green, fontFamily: fonts.semibold, marginTop: 1 },
  note: { ...type.caption, color: colors.textSecondary, fontSize: 11.5, marginTop: 2 },
  right: { alignItems: 'flex-end' },
  amount: { fontFamily: fonts.extrabold, fontSize: 17, color: colors.forest, letterSpacing: -0.3 },
  sub: { ...type.caption, color: colors.textMuted, fontSize: 11, marginTop: 1 },
  bagBadge: {
    marginTop: 4,
    backgroundColor: colors.mint,
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 999,
  },
  bagText: { fontFamily: fonts.bold, fontSize: 10.5, color: colors.forest },
});
