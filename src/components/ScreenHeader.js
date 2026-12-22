import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { FrondSvg } from './PalmLogo';
import { colors, gradients } from '../theme/colors';
import { type } from '../theme/typography';

// Forest-green rounded header with back button. Used by screens 3, 4 and 5.
export default function ScreenHeader({ title, subtitle, onBack, right, overline, children, compact }) {
  const insets = useSafeAreaInsets();
  return (
    <LinearGradient
      colors={gradients.splash}
      start={{ x: 0, y: 0 }}
      end={{ x: 1, y: 1 }}
      style={[styles.header, { paddingTop: insets.top + 10 }, compact && { paddingBottom: 22 }]}
    >
      <FrondSvg size={230} opacity={0.1} rotate={20} mirror style={styles.frondRight} />
      <FrondSvg size={170} opacity={0.07} rotate={-10} style={styles.frondLeft} />

      <View style={styles.topRow}>
        <Pressable onPress={onBack} style={styles.back} hitSlop={8} accessibilityLabel="Go back">
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </Pressable>
        <View style={{ flex: 1 }} />
        {right}
      </View>

      {overline ? <Text style={styles.overline}>{overline}</Text> : null}
      <Text style={styles.title}>{title}</Text>
      {subtitle ? <Text style={styles.subtitle}>{subtitle}</Text> : null}
      {children}
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingBottom: 28,
    borderBottomLeftRadius: 34,
    borderBottomRightRadius: 34,
    overflow: 'hidden',
  },
  frondRight: { position: 'absolute', right: -60, top: -30 },
  frondLeft: { position: 'absolute', left: -50, bottom: -60 },
  topRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 16 },
  back: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overline: { ...type.overline, color: colors.gold, marginBottom: 6 },
  title: { ...type.h1, color: '#fff' },
  subtitle: { ...type.body, color: 'rgba(255,255,255,0.75)', marginTop: 6 },
});
