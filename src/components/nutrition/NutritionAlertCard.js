import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

const THEMES = {
  green: {
    bg: '#E8F5EC',
    border: '#B8DEC4',
    accent: '#246B50',
    iconBg: '#246B50',
    icon: 'rainy-outline',
    chipBg: '#D4ECDC',
    chipFg: '#123D32',
    stripDot: '#2E8B57',
  },
  amber: {
    bg: '#FDF4E3',
    border: '#F0D39A',
    accent: '#9A6414',
    iconBg: '#D99326',
    icon: 'sunny-outline',
    chipBg: '#F8E3B9',
    chipFg: '#7A4D0D',
    stripDot: '#E09A2B',
  },
  red: {
    bg: '#FCECE9',
    border: '#F1BDB5',
    accent: '#A53528',
    iconBg: '#C94B3E',
    icon: 'thunderstorm-outline',
    chipBg: '#F7D4CE',
    chipFg: '#8A281E',
    stripDot: '#D4493B',
  },
};

const DAY_COLORS = {
  green: '#2E8B57',
  amber: '#E09A2B',
  red: '#D4493B',
};

// Prominent weather & fertilizer timing banner with relative scenario strip and expandable rationale.
export default function NutritionAlertCard({
  weatherStatus,
  heading = 'Fertilizer Timing',
  usePlanTitle = false,
  compact = false,
}) {
  const [open, setOpen] = useState(false);
  if (!weatherStatus) return null;

  const t = THEMES[weatherStatus.tone] || THEMES.amber;
  const displayTitle = usePlanTitle && weatherStatus.planTitle ? weatherStatus.planTitle : weatherStatus.title;

  return (
    <View style={[styles.card, { backgroundColor: t.bg, borderColor: t.border }]}>
      <View style={styles.topRow}>
        <View style={[styles.iconWrap, { backgroundColor: t.iconBg }]}>
          <Ionicons name={t.icon} size={22} color="#fff" />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={[styles.overline, { color: t.accent }]}>{heading.toUpperCase()}</Text>
          <Text style={[styles.title, { color: t.accent }]}>{displayTitle}</Text>
        </View>
      </View>

      <Text style={styles.summary}>{weatherStatus.summary}</Text>

      {weatherStatus.windowNote ? (
        <View style={[styles.windowPill, { backgroundColor: t.chipBg }]}>
          <Ionicons name="time-outline" size={14} color={t.chipFg} />
          <Text style={[styles.windowText, { color: t.chipFg }]}>{weatherStatus.windowNote}</Text>
        </View>
      ) : null}

      {!compact && weatherStatus.days && weatherStatus.days.length ? (
        <View style={styles.strip}>
          <Text style={styles.stripTitle}>7-day scenario window (relative, not live weather)</Text>
          <View style={styles.daysRow}>
            {weatherStatus.days.map((d) => (
              <View key={d.label} style={styles.dayItem}>
                <View style={[styles.dayDot, { backgroundColor: DAY_COLORS[d.state] || colors.sage }]}>
                  <Ionicons
                    name={d.state === 'red' ? 'rainy' : d.state === 'amber' ? 'sunny' : 'checkmark'}
                    size={12}
                    color="#fff"
                  />
                </View>
                <Text style={styles.dayLabel}>{d.label}</Text>
              </View>
            ))}
          </View>
        </View>
      ) : null}

      <Pressable onPress={() => setOpen((v) => !v)} style={styles.whyToggle} hitSlop={8}>
        <Ionicons name="help-circle-outline" size={16} color={t.accent} />
        <Text style={[styles.whyToggleText, { color: t.accent }]}>Why this timing?</Text>
        <Ionicons name={open ? 'chevron-up' : 'chevron-down'} size={16} color={t.accent} style={{ marginLeft: 4 }} />
      </Pressable>

      {open ? (
        <View style={styles.whyBody}>
          <Text style={styles.whyText}>{weatherStatus.why}</Text>
          <Text style={styles.whyDisclaimer}>Illustrative scenario status — not a live weather forecast.</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 24,
    padding: 18,
    borderWidth: 1.5,
    ...shadow.soft,
  },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  iconWrap: {
    width: 44,
    height: 44,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  overline: { ...type.overline, fontSize: 10 },
  title: { fontFamily: fonts.extrabold, fontSize: 17, lineHeight: 22, marginTop: 2 },
  summary: { ...type.bodyStrong, color: colors.text, marginTop: 12 },
  windowPill: {
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 8,
    marginTop: 10,
  },
  windowText: { ...type.caption, fontFamily: fonts.bold, marginLeft: 7, flex: 1 },
  strip: {
    marginTop: 14,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(18,61,50,0.08)',
  },
  stripTitle: { ...type.caption, fontSize: 11, color: colors.textSecondary, marginBottom: 8 },
  daysRow: { flexDirection: 'row', justifyContent: 'space-between' },
  dayItem: { alignItems: 'center', flex: 1 },
  dayDot: { width: 26, height: 26, borderRadius: 13, alignItems: 'center', justifyContent: 'center' },
  dayLabel: { ...type.caption, fontSize: 10.5, fontFamily: fonts.bold, color: colors.textSecondary, marginTop: 4 },
  whyToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 12,
    paddingVertical: 4,
  },
  whyToggleText: { fontFamily: fonts.bold, fontSize: 13, marginLeft: 5 },
  whyBody: {
    marginTop: 8,
    backgroundColor: 'rgba(255,255,255,0.72)',
    borderRadius: 14,
    padding: 12,
  },
  whyText: { ...type.caption, color: colors.text, lineHeight: 19 },
  whyDisclaimer: { ...type.caption, fontSize: 11, color: colors.textMuted, marginTop: 6 },
});
