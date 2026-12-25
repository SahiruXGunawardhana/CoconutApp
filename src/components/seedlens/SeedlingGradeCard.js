import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { GRADE_THEMES } from '../../data/seedLensDemoData';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

// Prominent Seedling Quality Grade card supporting Grade A, Grade B, Reject and NotSure.
export default function SeedlingGradeCard({
  grade = 'NotSure',
  reliability,
  possibleCategories,
  explanation,
}) {
  const t = GRADE_THEMES[grade] || GRADE_THEMES.NotSure;
  const isLetterGrade = grade === 'A' || grade === 'B';

  return (
    <View style={[styles.card, { backgroundColor: t.bg, borderColor: t.border }]}>
      <View style={styles.topRow}>
        <View style={[styles.gradePill, { backgroundColor: t.badgeBg }]}>
          {isLetterGrade ? (
            <Text style={styles.gradeLetter}>{grade}</Text>
          ) : (
            <Ionicons name={t.icon} size={30} color="#fff" />
          )}
        </View>

        <View style={{ flex: 1 }}>
          <Text style={[styles.overline, { color: t.accent }]}>QUALITY ASSESSMENT</Text>
          <Text style={[styles.code, { color: t.accent }]}>{t.code}</Text>
          <Text style={styles.status}>{t.status}</Text>
        </View>
      </View>

      <View style={styles.metaRow}>
        <View style={styles.metaPill}>
          <Ionicons name="shield-checkmark-outline" size={14} color={t.accent} />
          <Text style={[styles.metaText, { color: t.accent }]}>
            Reliability: <Text style={{ fontFamily: fonts.extrabold }}>{reliability || 'Demo'}</Text>
          </Text>
        </View>
        {possibleCategories ? (
          <View style={styles.metaPill}>
            <Text style={[styles.metaText, { color: t.accent }]}>Possible: {possibleCategories}</Text>
          </View>
        ) : null}
      </View>

      {explanation ? <Text style={styles.explanation}>{explanation}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderRadius: 26,
    padding: 18,
    borderWidth: 1.5,
    ...shadow.lifted,
  },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  gradePill: {
    width: 62,
    height: 62,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  gradeLetter: { fontFamily: fonts.extrabold, fontSize: 32, color: '#FFFFFF' },
  overline: { ...type.overline, fontSize: 10 },
  code: { fontFamily: fonts.extrabold, fontSize: 23, lineHeight: 28, marginTop: 1 },
  status: { ...type.bodyStrong, color: colors.text, marginTop: 2 },
  metaRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14, gap: 8 },
  metaPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.78)',
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  metaText: { fontFamily: fonts.semibold, fontSize: 12, marginLeft: 5 },
  explanation: { ...type.body, color: colors.text, marginTop: 12, lineHeight: 20 },
});
