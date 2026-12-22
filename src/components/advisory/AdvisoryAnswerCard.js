import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import RiskBadge from './RiskBadge';
import PrimaryButton from '../PrimaryButton';
import StatusBadge from '../StatusBadge';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import { ADVISORY_STRINGS } from '../../data/advisoryDemoData';

// Inline answer or referral warning card shown inside AdvisoryChatScreen.
export default function AdvisoryAnswerCard({
  decision,
  outcome,
  score,
  threshold,
  riskLevel,
  riskNote,
  onViewSource,
  onViewReferral,
  onAskAnother,
}) {
  const isReferral = decision === 'refer';
  const steps = isReferral ? outcome.cautionSteps : outcome.nextSteps;
  const strings = ADVISORY_STRINGS.en;

  return (
    <View style={[styles.card, isReferral && styles.cardRefer]}>
      {/* Top status row */}
      <View style={styles.topRow}>
        <StatusBadge
          label={isReferral ? 'Expert Referral Recommended' : 'Sample Demo Answer'}
          tone={isReferral ? (riskLevel === 'high' ? 'alert' : 'amber') : 'success'}
          icon={isReferral ? 'alert-circle-outline' : 'checkmark-circle-outline'}
          size="sm"
        />
        <RiskBadge level={riskLevel} size="sm" />
      </View>

      <Text style={styles.heading}>{outcome.heading}</Text>
      <Text style={styles.body}>{outcome.body}</Text>

      {riskNote ? <Text style={styles.riskNote}>{riskNote}</Text> : null}

      {/* Simulated sufficiency summary pill */}
      <View style={styles.scoreRow}>
        <Ionicons name="analytics-outline" size={16} color={colors.forest} />
        <Text style={styles.scoreText}>
          Demo sufficiency: <Text style={{ fontFamily: fonts.extrabold }}>{score}%</Text> (threshold {threshold}%) · Simulated
        </Text>
      </View>

      {/* Suggested next steps or cautious inspection guidance */}
      {steps && steps.length ? (
        <View style={styles.stepsBox}>
          <Text style={styles.stepsTitle}>
            {isReferral ? 'Safe General Steps While Waiting' : 'Suggested Next Steps'}
          </Text>
          {steps.map((s, i) => (
            <View key={s} style={styles.stepRow}>
              <View style={styles.stepNum}>
                <Text style={styles.stepNumText}>{i + 1}</Text>
              </View>
              <Text style={styles.stepText}>{s}</Text>
            </View>
          ))}
        </View>
      ) : null}

      {/* Source Verification Pending section */}
      <View style={styles.sourceBox}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <Ionicons name="document-text-outline" size={17} color="#8A6420" />
          <Text style={styles.sourceTitle}>{strings.sourcePendingTitle}</Text>
        </View>
        <Text style={styles.sourceText}>{strings.sourcePendingShort}</Text>
        <Pressable onPress={onViewSource} style={styles.sourceBtn} hitSlop={8}>
          <Text style={styles.sourceBtnText}>View Source Status</Text>
          <Ionicons name="chevron-forward" size={14} color={colors.forest} />
        </Pressable>
      </View>

      {/* Primary actions */}
      {isReferral ? (
        <PrimaryButton
          label="View Expert Referral"
          icon="arrow-forward"
          onPress={onViewReferral}
          style={{ marginTop: 16 }}
        />
      ) : null}

      <PrimaryButton
        label="Ask Another Question"
        icon="chatbubble-outline"
        iconRight={false}
        variant={isReferral ? 'secondary' : 'primary'}
        onPress={onAskAnother}
        style={{ marginTop: isReferral ? 10 : 16 }}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    marginTop: 6,
    marginBottom: 14,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    ...shadow.lifted,
  },
  cardRefer: {
    borderColor: '#F0D39A',
  },
  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 6 },
  heading: { ...type.h2, fontSize: 19, lineHeight: 25, color: colors.text, marginTop: 12 },
  body: { ...type.body, color: colors.textSecondary, marginTop: 8, lineHeight: 21 },
  riskNote: { ...type.caption, color: colors.textMuted, fontSize: 11, marginTop: 6, fontStyle: 'italic' },

  scoreRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 12,
    paddingHorizontal: 11,
    paddingVertical: 8,
    marginTop: 12,
  },
  scoreText: { ...type.caption, color: colors.forest, marginLeft: 7, flex: 1 },

  stepsBox: {
    marginTop: 14,
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 14,
  },
  stepsTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.forest, marginBottom: 8 },
  stepRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 5 },
  stepNum: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    marginTop: 1,
  },
  stepNumText: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.green },
  stepText: { ...type.caption, color: colors.text, flex: 1, fontSize: 13, lineHeight: 19 },

  sourceBox: {
    marginTop: 14,
    backgroundColor: colors.goldSoft,
    borderRadius: 16,
    padding: 13,
  },
  sourceTitle: { fontFamily: fonts.bold, fontSize: 13, color: '#6E4F17', marginLeft: 7 },
  sourceText: { ...type.caption, color: '#8A7248', marginTop: 4, lineHeight: 17 },
  sourceBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 8,
    backgroundColor: colors.white,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  sourceBtnText: { fontFamily: fonts.bold, fontSize: 12, color: colors.forest, marginRight: 3 },
});
