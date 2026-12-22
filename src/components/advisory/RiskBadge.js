import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { RISK_CONFIG } from '../../data/advisoryDemoData';
import { fonts } from '../../theme/typography';

export default function RiskBadge({ level = 'medium', size = 'md', style }) {
  const cfg = RISK_CONFIG[level] || RISK_CONFIG.medium;
  const small = size === 'sm';

  return (
    <View
      style={[
        styles.badge,
        small && styles.badgeSm,
        { backgroundColor: cfg.bg, borderColor: cfg.border },
        style,
      ]}
    >
      <View style={[styles.dot, { backgroundColor: cfg.color }]} />
      <Text style={[styles.text, small && styles.textSm, { color: cfg.color }]}>{cfg.label}</Text>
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
    borderWidth: 1,
  },
  badgeSm: { paddingHorizontal: 8, paddingVertical: 3 },
  dot: { width: 6, height: 6, borderRadius: 3, marginRight: 6 },
  text: { fontFamily: fonts.bold, fontSize: 11.5 },
  textSm: { fontSize: 10.5 },
});
