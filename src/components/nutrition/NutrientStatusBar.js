import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import Svg, { Path, Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';

const BAR_TONES = {
  low: { bar: '#D45244', bg: '#FCEAE7', text: '#A53528' },
  optimal: { bar: '#2A7A5B', bg: '#EAF3EC', text: '#1C5A42' },
  excess: { bar: '#D99326', bg: '#FCF1DE', text: '#8C5B0F' },
  uncertain: { bar: '#7D8F88', bg: '#EEF1EE', text: '#566761' },
};

// Interactive horizontal status bar for a single nutrient (N, P, K, Mg, B).
export default function NutrientStatusBar({ item, isLast = false }) {
  const [open, setOpen] = useState(false);
  const t = BAR_TONES[item.tone] || BAR_TONES.uncertain;
  const pct = `${Math.round((item.fill || 0.5) * 100)}%`;

  return (
    <Pressable onPress={() => setOpen((v) => !v)} style={[styles.wrap, !isLast && styles.border]}>
      <View style={styles.topRow}>
        <View style={[styles.symbolBadge, { backgroundColor: t.bg }]}>
          <Text style={[styles.symbolText, { color: t.text }]}>{item.symbol}</Text>
        </View>
        <Text style={styles.name}>{item.name}</Text>
        <View style={[styles.statusPill, { backgroundColor: t.bg }]}>
          <Text style={[styles.statusText, { color: t.text }]}>{item.status}</Text>
        </View>
        <Ionicons
          name={open ? 'information-circle' : 'information-circle-outline'}
          size={18}
          color={colors.textMuted}
          style={{ marginLeft: 8 }}
        />
      </View>

      <View style={styles.track}>
        <View
          style={[
            styles.fill,
            {
              width: pct,
              backgroundColor: t.bar,
              opacity: item.tone === 'uncertain' ? 0.55 : 1,
            },
          ]}
        />
      </View>

      {open ? (
        <View style={styles.infoBox}>
          <Text style={styles.infoText}>
            <Text style={{ fontFamily: fonts.bold, color: colors.forest }}>{item.name}: </Text>
            {item.info}
          </Text>
        </View>
      ) : null}
    </Pressable>
  );
}

// Compact semicircular gauge for K-Mg / Mg-P Hidden Nutrient Lockup risk.
export function LockupRiskGauge({ level = 'low', label = 'Low Risk', gaugeValue = 0.2 }) {
  const cx = 100;
  const cy = 92;
  const r = 74;
  // Angle from 180 deg (left, low) to 0 deg (right, high)
  const clamped = Math.max(0.05, Math.min(0.95, gaugeValue));
  const angleRad = Math.PI * (1 - clamped);
  const nx = cx + Math.cos(angleRad) * (r - 12);
  const ny = cy - Math.sin(angleRad) * (r - 12);

  const toneColor =
    level === 'high' ? '#C94B3E' : level === 'moderate' ? '#D99326' : '#2A7A5B';

  const arcPoint = (frac) => {
    const a = Math.PI * (1 - frac);
    return { x: (cx + Math.cos(a) * r).toFixed(1), y: (cy - Math.sin(a) * r).toFixed(1) };
  };
  const p0 = arcPoint(0);
  const p1 = arcPoint(0.33);
  const p2 = arcPoint(0.66);
  const p3 = arcPoint(1);

  return (
    <View style={styles.gaugeWrap}>
      <Svg width={200} height={112} viewBox="0 0 200 112">
        <Path
          d={`M ${p0.x} ${p0.y} A ${r} ${r} 0 0 1 ${p1.x} ${p1.y}`}
          stroke="#59B382"
          strokeWidth={14}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d={`M ${p1.x} ${p1.y} A ${r} ${r} 0 0 1 ${p2.x} ${p2.y}`}
          stroke="#E8AB52"
          strokeWidth={14}
          fill="none"
        />
        <Path
          d={`M ${p2.x} ${p2.y} A ${r} ${r} 0 0 1 ${p3.x} ${p3.y}`}
          stroke="#D9574A"
          strokeWidth={14}
          strokeLinecap="round"
          fill="none"
        />
        <Path
          d={`M ${cx} ${cy} L ${nx.toFixed(1)} ${ny.toFixed(1)}`}
          stroke={colors.forest}
          strokeWidth={4}
          strokeLinecap="round"
        />
        <Circle cx={cx} cy={cy} r={7} fill={colors.forest} />
        <Circle cx={cx} cy={cy} r={3} fill={colors.gold} />
      </Svg>
      <View style={styles.gaugeLabels}>
        <Text style={styles.gaugeEnd}>Low</Text>
        <Text style={[styles.gaugeActive, { color: toneColor }]}>{label}</Text>
        <Text style={styles.gaugeEnd}>High</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { paddingVertical: 12 },
  border: { borderBottomWidth: 1, borderBottomColor: colors.border },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  symbolBadge: {
    width: 30,
    height: 30,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  symbolText: { fontFamily: fonts.extrabold, fontSize: 12.5 },
  name: { ...type.bodyStrong, color: colors.text, flex: 1 },
  statusPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  statusText: { fontFamily: fonts.bold, fontSize: 11.5 },
  track: {
    height: 8,
    borderRadius: 4,
    backgroundColor: '#EDF1EC',
    overflow: 'hidden',
    marginTop: 9,
  },
  fill: { height: '100%', borderRadius: 4 },
  infoBox: {
    marginTop: 9,
    backgroundColor: colors.background,
    borderRadius: 12,
    padding: 10,
  },
  infoText: { ...type.caption, color: colors.textSecondary, lineHeight: 18 },
  gaugeWrap: { alignItems: 'center', marginTop: 6 },
  gaugeLabels: {
    width: 200,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: -6,
  },
  gaugeEnd: { ...type.caption, fontSize: 11, color: colors.textMuted },
  gaugeActive: { fontFamily: fonts.extrabold, fontSize: 14 },
});
