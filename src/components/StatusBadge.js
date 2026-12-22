import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';

const tones = {
  success: { bg: colors.mint, fg: colors.green, dot: colors.greenSoft },
  amber: { bg: colors.amberSoft, fg: '#9A6A1B', dot: colors.amber },
  alert: { bg: colors.alertSoft, fg: '#A5392C', dot: '#D9574A' },
  neutral: { bg: '#EEF1EC', fg: colors.textSecondary, dot: colors.textMuted },
  gold: { bg: colors.goldSoft, fg: '#8A6420', dot: colors.gold },
  dark: { bg: 'rgba(255,255,255,0.16)', fg: '#FFFFFF', dot: colors.gold },
};

export default function StatusBadge({ label, tone = 'success', dot = true, icon, style, size = 'md' }) {
  const t = tones[tone] || tones.success;
  const small = size === 'sm';
  return (
    <View style={[styles.badge, small && styles.badgeSm, { backgroundColor: t.bg }, style]}>
      {icon ? (
        <Ionicons name={icon} size={small ? 11 : 13} color={t.fg} style={{ marginRight: 5 }} />
      ) : dot ? (
        <View style={[styles.dot, { backgroundColor: t.dot }]} />
      ) : null}
      <Text style={[styles.label, small && styles.labelSm, { color: t.fg }]} numberOfLines={1}>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  badge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  badgeSm: { paddingHorizontal: 8, paddingVertical: 3 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  label: { fontFamily: fonts.bold, fontSize: 11.5, letterSpacing: 0.2 },
  labelSm: { fontSize: 10.5 },
});
