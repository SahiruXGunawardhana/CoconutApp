import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PressableScale from './PressableScale';
import StatusBadge from './StatusBadge';
import { colors } from '../theme/colors';
import { type, fonts } from '../theme/typography';
import { shadow } from '../theme/spacing';

function LiveDot({ color }) {
  const pulse = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(pulse, { toValue: 1, duration: 1600, useNativeDriver: true })
    );
    loop.start();
    return () => loop.stop();
  }, [pulse]);
  return (
    <View style={styles.liveWrap}>
      <Animated.View
        style={[
          styles.liveRing,
          {
            borderColor: color,
            opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 0] }),
            transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.6, 1.8] }) }],
          },
        ]}
      />
      <View style={[styles.liveCore, { backgroundColor: color }]} />
    </View>
  );
}

export default function ComponentCard({ item, onPress, customIcon }) {
  return (
    <PressableScale onPress={onPress} style={[styles.card, item.available && styles.cardActive]} scaleTo={0.98}>
      <Text style={[styles.number, { color: item.accent }]}>{item.number}</Text>

      <View style={styles.row}>
        <View style={[styles.iconTile, { backgroundColor: item.tint }]}>
          {customIcon || <Ionicons name={item.icon} size={28} color={item.accent} />}
        </View>
        <View style={styles.texts}>
          <Text style={styles.title}>{item.title}</Text>
          <Text style={styles.subtitle}>{item.subtitle}</Text>
        </View>
      </View>

      <View style={styles.footer}>
        {item.available ? (
          <View style={styles.statusRow}>
            <LiveDot color={colors.greenSoft} />
            <StatusBadge label={item.status} tone="success" dot={false} style={{ marginLeft: 6 }} />
          </View>
        ) : (
          <StatusBadge label={item.status} tone="amber" icon="time-outline" />
        )}
        <View style={[styles.cta, item.available ? styles.ctaActive : styles.ctaIdle]}>
          <Text style={[styles.ctaText, { color: item.available ? '#fff' : colors.textSecondary }]}>
            {item.available ? 'Open demo' : 'Learn more'}
          </Text>
          <Ionicons
            name={item.available ? 'arrow-forward' : 'chevron-forward'}
            size={14}
            color={item.available ? '#fff' : colors.textSecondary}
            style={{ marginLeft: 4 }}
          />
        </View>
      </View>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    marginBottom: 14,
    ...shadow.soft,
    borderWidth: 1,
    borderColor: 'rgba(18,61,50,0.04)',
  },
  cardActive: { borderColor: 'rgba(36,107,80,0.25)' },
  number: {
    position: 'absolute',
    top: 10,
    right: 18,
    fontFamily: fonts.extrabold,
    fontSize: 38,
    opacity: 0.08,
    letterSpacing: -1,
  },
  row: { flexDirection: 'row', alignItems: 'center' },
  iconTile: { width: 58, height: 58, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  texts: { flex: 1, marginLeft: 14, paddingRight: 24 },
  title: { ...type.h3, color: colors.text },
  subtitle: { ...type.caption, color: colors.textSecondary, marginTop: 3 },
  footer: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  statusRow: { flexDirection: 'row', alignItems: 'center' },
  cta: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 999 },
  ctaActive: { backgroundColor: colors.green },
  ctaIdle: { backgroundColor: '#F0F3EF' },
  ctaText: { fontFamily: fonts.bold, fontSize: 12.5 },
  liveWrap: { width: 14, height: 14, alignItems: 'center', justifyContent: 'center' },
  liveRing: { position: 'absolute', width: 14, height: 14, borderRadius: 7, borderWidth: 2 },
  liveCore: { width: 7, height: 7, borderRadius: 3.5 },
});
