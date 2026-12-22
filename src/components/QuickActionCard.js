import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PressableScale from './PressableScale';
import { colors } from '../theme/colors';
import { fonts } from '../theme/typography';
import { shadow } from '../theme/spacing';

export default function QuickActionCard({ icon, label, onPress, accent = colors.green, tint = colors.mint }) {
  return (
    <PressableScale onPress={onPress} style={styles.card} scaleTo={0.95}>
      <View style={[styles.icon, { backgroundColor: tint }]}>
        <Ionicons name={icon} size={24} color={accent} />
      </View>
      <Text style={styles.label} numberOfLines={2}>
        {label}
      </Text>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 22,
    paddingVertical: 16,
    paddingHorizontal: 10,
    alignItems: 'center',
    minHeight: 118,
    ...shadow.soft,
  },
  icon: { width: 50, height: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 10 },
  label: { fontFamily: fonts.bold, fontSize: 12.5, lineHeight: 16, color: colors.text, textAlign: 'center' },
});
