import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { type } from '../theme/typography';

// Soft inline notice used to make clear that content is simulated.
export default function DemoNotice({ title = 'Simulated demo', message, icon = 'information-circle', tone = 'gold', style }) {
  const palette =
    tone === 'dark'
      ? { bg: 'rgba(255,255,255,0.1)', icon: colors.gold, title: '#FFFFFF', text: 'rgba(255,255,255,0.78)' }
      : tone === 'mint'
      ? { bg: colors.mint, icon: colors.green, title: colors.forest, text: colors.textSecondary }
      : { bg: colors.goldSoft, icon: '#B58A3E', title: '#6E4F17', text: '#8A7248' };

  return (
    <View style={[styles.wrap, { backgroundColor: palette.bg }, style]}>
      <Ionicons name={icon} size={20} color={palette.icon} style={{ marginTop: 1 }} />
      <View style={{ flex: 1, marginLeft: 10 }}>
        {title ? <Text style={[styles.title, { color: palette.title }]}>{title}</Text> : null}
        <Text style={[styles.text, { color: palette.text }]}>{message}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', padding: 14, borderRadius: 16 },
  title: { ...type.label, marginBottom: 2 },
  text: { ...type.caption, lineHeight: 18 },
});
