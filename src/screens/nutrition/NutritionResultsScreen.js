import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBadge from '../../components/StatusBadge';
import PrimaryButton from '../../components/PrimaryButton';
import PressableScale from '../../components/PressableScale';
import DemoNotice from '../../components/DemoNotice';
import FadeInView from '../../components/FadeInView';
import NutritionAlertCard from '../../components/nutrition/NutritionAlertCard';
import NutrientStatusBar, { LockupRiskGauge } from '../../components/nutrition/NutrientStatusBar';
import useStatusBar from '../../utils/useStatusBar';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import { NUTRITION_SCENARIOS, getNutritionScenario } from '../../data/nutritionDemoData';
import { buildNutritionPayload, cloneScenarioInputs } from '../../utils/nutritionHelpers';

export default function NutritionResultsScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const payload = route.params?.payload;
  const [eduOpen, setEduOpen] = useState(false);

  if (!payload) {
    return null;
  }

  const restoreScenario = (scenarioId) => {
    const sc = getNutritionScenario(scenarioId);
    if (!sc) return;
    const restored = buildNutritionPayload(cloneScenarioInputs(sc), sc.id);
    navigation.replace('NutritionResults', { payload: restored });
  };

  // Guard 1: Young Palm or unsupported custom-only input -> honest informational demonstration state
  if (payload.isYoungPalm || payload.isCustomOnly) {
    return (
      <View style={styles.root}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 36 }}>
          <ScreenHeader
            title="Nutrient Health Results"
            subtitle="Understand your coconut palms' nutrition"
            onBack={() => navigation.goBack()}
            right={<StatusBadge label="Simulated Assessment" tone="gold" icon="flask-outline" />}
            compact
          />

          <View style={styles.pad}>
            <FadeInView>
              <View style={styles.infoStateCard}>
                <View style={styles.infoStateIcon}>
                  <Ionicons name={payload.isYoungPalm ? 'leaf-outline' : 'flask-outline'} size={30} color={colors.green} />
                </View>
                <StatusBadge
                  label={payload.isYoungPalm ? 'Young Palm — Age-Specific Care' : 'Informational Demo Only'}
                  tone="amber"
                  style={{ alignSelf: 'center', marginBottom: 10 }}
                />
                <Text style={styles.infoStateTitle}>
                  {payload.isYoungPalm
                    ? 'Adult Fertilizer Examples Do Not Apply'
                    : 'No Live Model for Custom Inputs'}
                </Text>
                <Text style={styles.infoStateText}>
                  {payload.isYoungPalm
                    ? 'The reference scenarios in this prototype cover adult bearing palms only. Young coconut palms require age-specific nutrient schedules verified by an agricultural officer or CRI guidelines.'
                    : 'This prototype does not run a live machine-learning model or compute nutrient levels from arbitrary EC, TDS or pH numbers. Select one of the three demonstration scenarios below to explore full sample outputs.'}
                </Text>

                {/* Entered profile summary */}
                <View style={styles.profileSummary}>
                  <SummaryLine label="Location" value={`${payload.farmProfile.location} (${payload.farmProfile.zone})`} />
                  <SummaryLine
                    label="Soil Type"
                    value={
                      payload.soilAssumed
                        ? `Not Sure (sample assumption: ${payload.soilAssumed})`
                        : payload.farmProfile.soilType
                    }
                  />
                  <SummaryLine label="Palm Stage" value={`${payload.farmProfile.palmStage} · ${payload.farmProfile.palmCount} palms`} />
                  <SummaryLine
                    label="Meter Data"
                    value={payload.farmProfile.noMeter ? 'No meter (fallback demo)' : 'Entered for preview only'}
                  />
                </View>
              </View>
            </FadeInView>

            <FadeInView delay={100} style={{ marginTop: 22 }}>
              <Text style={styles.tryTitle}>Explore a Full Demo Scenario</Text>
              {NUTRITION_SCENARIOS.map((sc) => (
                <PressableScale
                  key={sc.id}
                  scaleTo={0.98}
                  style={styles.presetRow}
                  onPress={() => restoreScenario(sc.id)}
                >
                  <View style={styles.presetIcon}>
                    <Ionicons name="sparkles-outline" size={18} color={colors.green} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.presetName}>{sc.chipLabel}</Text>
                    <Text style={styles.presetSub}>{sc.subtitle}</Text>
                  </View>
                  <Ionicons name="arrow-forward" size={18} color={colors.green} />
                </PressableScale>
              ))}
            </FadeInView>

            <View style={{ marginTop: 18 }}>
              <PrimaryButton
                label="View Informational Plan Summary"
                icon="arrow-forward"
                variant="secondary"
                onPress={() => navigation.navigate('NutritionPlan', { payload })}
              />
              <PrimaryButton
                label="Edit Farm Inputs"
                icon="create-outline"
                iconRight={false}
                variant="outline"
                style={{ marginTop: 12 }}
                onPress={() => navigation.goBack()}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  const { weatherStatus, antagonismRisk, nutrientStatus, leachingSummary, inputCompleteness } = payload;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 36 }}>
        <ScreenHeader
          title="Nutrient Health Results"
          subtitle="Understand your coconut palms' nutrition"
          onBack={() => navigation.goBack()}
          right={<StatusBadge label="Simulated Assessment" tone="gold" icon="flask-outline" />}
          compact
        />

        <View style={styles.pad}>
          {/* Modified-from-preset transparency notice */}
          {payload.isModifiedFromPreset ? (
            <View style={styles.modBanner}>
              <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                <Ionicons name="alert-circle" size={20} color="#9A6414" style={{ marginTop: 1 }} />
                <View style={{ flex: 1, marginLeft: 9 }}>
                  <Text style={styles.modTitle}>Preset inputs were modified</Text>
                  <Text style={styles.modText}>
                    The sample results below belong to "{payload.scenarioLabel}" and were NOT calculated for your modified inputs.
                  </Text>
                </View>
              </View>
              <PressableScale
                scaleTo={0.98}
                style={styles.modBtn}
                onPress={() => restoreScenario(payload.scenarioId)}
              >
                <Ionicons name="refresh-outline" size={15} color={colors.forest} />
                <Text style={styles.modBtnText}>Restore Demo Preset</Text>
              </PressableScale>
            </View>
          ) : null}

          {/* Soil assumption notice if Not Sure was picked */}
          {payload.soilAssumed ? (
            <DemoNotice
              style={{ marginBottom: 14 }}
              tone="gold"
              icon="layers-outline"
              title="Sample soil assumption"
              message={`Soil was set to "Not Sure", so a sample district assumption (${payload.soilAssumed}) is noted. Confirm soil type manually.`}
            />
          ) : null}

          {/* 1. PRIORITY 1: Rainfall & Fertilizer Timing Alert */}
          <FadeInView>
            <NutritionAlertCard weatherStatus={weatherStatus} heading="Fertilizer Timing" />
          </FadeInView>

          {/* No-Meter Fallback transparency banner */}
          {inputCompleteness?.banner ? (
            <FadeInView delay={60} style={{ marginTop: 14 }}>
              <DemoNotice
                tone="gold"
                icon="warning-outline"
                title="Limited Input Demo — No Meter"
                message={inputCompleteness.banner}
              />
            </FadeInView>
          ) : null}

          {/* 2. PRIORITY 2: Hidden Nutrient Lockup Warning */}
          <FadeInView delay={100} style={{ marginTop: 18 }}>
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Hidden Nutrient Lockup</Text>
                  <Text style={styles.cardTechSub}>K–Mg / Mg–P Interaction</Text>
                </View>
                <StatusBadge
                  label={antagonismRisk.label}
                  tone={antagonismRisk.level === 'high' ? 'alert' : antagonismRisk.level === 'moderate' ? 'amber' : 'success'}
                />
              </View>

              <LockupRiskGauge
                level={antagonismRisk.level}
                label={antagonismRisk.label}
                gaugeValue={antagonismRisk.gaugeValue}
              />

              <Text style={styles.lockupHeadline}>{antagonismRisk.headline}</Text>
              <Text style={styles.lockupMsg}>{antagonismRisk.message}</Text>

              {/* Visual interaction chain */}
              {antagonismRisk.chain && antagonismRisk.chain.length ? (
                <View style={styles.chainRow}>
                  {antagonismRisk.chain.map((step, i) => (
                    <React.Fragment key={step}>
                      <View style={styles.chainPill}>
                        <Text style={styles.chainText}>{step}</Text>
                      </View>
                      {i < antagonismRisk.chain.length - 1 ? (
                        <Ionicons name="arrow-forward" size={14} color={colors.textMuted} style={{ marginHorizontal: 4 }} />
                      ) : null}
                    </React.Fragment>
                  ))}
                </View>
              ) : null}

              {/* Hidden Hunger indicator (when applicable) */}
              {antagonismRisk.hiddenHunger ? (
                <View style={styles.hiddenHungerBox}>
                  <StatusBadge label="Possible Hidden Nutrient Problem" tone="amber" icon="eye-off-outline" size="sm" />
                  <Text style={styles.hiddenHungerText}>{antagonismRisk.hiddenHungerNote}</Text>
                </View>
              ) : null}

              <Pressable onPress={() => setEduOpen((v) => !v)} style={styles.eduToggle} hitSlop={8}>
                <Ionicons name="book-outline" size={15} color={colors.green} />
                <Text style={styles.eduToggleText}>What causes nutrient lockup?</Text>
                <Ionicons name={eduOpen ? 'chevron-up' : 'chevron-down'} size={16} color={colors.green} style={{ marginLeft: 4 }} />
              </Pressable>
              {eduOpen ? (
                <View style={styles.eduBody}>
                  <Text style={styles.eduText}>{antagonismRisk.education}</Text>
                  <Text style={styles.eduNote}>Sample educational context — no real coconut palm was diagnosed.</Text>
                </View>
              ) : null}
            </View>
          </FadeInView>

          {/* 3. PRIORITY 3: Nutrient Health (N, P, K, Mg, B) */}
          <FadeInView delay={160} style={{ marginTop: 18 }}>
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Nutrient Health</Text>
                  <Text style={styles.cardSub}>Tap any nutrient for a short explanation</Text>
                </View>
              </View>

              <View style={styles.confBox}>
                <StatusBadge
                  label={inputCompleteness.badge}
                  tone={inputCompleteness.mode === 'full' ? 'success' : 'amber'}
                  icon={inputCompleteness.mode === 'full' ? 'checkmark-circle-outline' : 'cloud-outline'}
                />
                <Text style={styles.confText}>
                  {inputCompleteness.confidenceLabel} · {inputCompleteness.note}
                </Text>
              </View>

              {nutrientStatus.map((n, idx) => (
                <NutrientStatusBar key={n.symbol} item={n} isLast={idx === nutrientStatus.length - 1} />
              ))}
            </View>
          </FadeInView>

          {/* 4. PRIORITY 4: Nutrient Retention & Leaching */}
          <FadeInView delay={220} style={{ marginTop: 18 }}>
            <View style={styles.card}>
              <View style={styles.cardHeaderRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Nutrients Retained in Soil</Text>
                  <Text style={styles.cardSub}>Understanding possible nutrient loss</Text>
                </View>
                <StatusBadge label="Illustrative" tone="gold" size="sm" dot={false} />
              </View>

              {/* Stacked bar: Optimized / Demo scenario */}
              <RetentionBar
                label={leachingSummary.hasComparison ? 'Organic–Inorganic Blend (Demo)' : 'Estimated Root-Zone Retention (Demo)'}
                retained={leachingSummary.retainedPct}
                loss={leachingSummary.lossPct}
                highlight
              />

              {/* Optional baseline comparison (Scenario 1) */}
              {leachingSummary.hasComparison ? (
                <RetentionBar
                  label="Standard Fertilizer Example"
                  retained={leachingSummary.baselineRetainedPct}
                  loss={leachingSummary.baselineLossPct}
                  style={{ marginTop: 14 }}
                />
              ) : null}

              <View style={styles.legendRow}>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: colors.green }]} />
                  <Text style={styles.legendText}>Estimated retained</Text>
                </View>
                <View style={styles.legendItem}>
                  <View style={[styles.legendDot, { backgroundColor: '#E26D5C' }]} />
                  <Text style={styles.legendText}>Estimated leaching loss</Text>
                </View>
              </View>

              <Text style={styles.leachExplain}>{leachingSummary.explanation}</Text>
            </View>
          </FadeInView>

          {/* 5. PRIORITY 5: Actions */}
          <View style={{ marginTop: 24 }}>
            <PrimaryButton
              label="View Fertilizer Plan & Savings"
              icon="arrow-forward"
              onPress={() => navigation.navigate('NutritionPlan', { payload })}
            />
            <PrimaryButton
              label="Edit Farm Inputs"
              icon="create-outline"
              iconRight={false}
              variant="secondary"
              style={{ marginTop: 12 }}
              onPress={() => navigation.goBack()}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

function RetentionBar({ label, retained, loss, highlight = false, style }) {
  return (
    <View style={[{ marginTop: 14 }, style]}>
      <View style={styles.retRow}>
        <Text style={[styles.retLabel, highlight && { color: colors.forest }]}>{label}</Text>
        <Text style={styles.retValues}>
          <Text style={{ color: colors.green }}>{retained}% kept</Text> · <Text style={{ color: '#C94B3E' }}>{loss}% lost</Text>
        </Text>
      </View>
      <View style={styles.retTrack}>
        <View style={{ flex: retained, backgroundColor: highlight ? colors.green : '#78A88E' }} />
        <View style={{ flex: loss, backgroundColor: highlight ? '#E26D5C' : '#E7A399' }} />
      </View>
    </View>
  );
}

function SummaryLine({ label, value }) {
  return (
    <View style={styles.sumRow}>
      <Text style={styles.sumLabel}>{label}</Text>
      <Text style={styles.sumVal}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 20 },

  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    ...shadow.soft,
  },
  cardHeaderRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  cardTitle: { ...type.h2, fontSize: 18, lineHeight: 24, color: colors.text },
  cardTechSub: { ...type.caption, color: colors.green, fontFamily: fonts.bold, marginTop: 2 },
  cardSub: { ...type.caption, color: colors.textSecondary, marginTop: 2 },

  modBanner: {
    backgroundColor: colors.amberSoft,
    borderRadius: 20,
    padding: 14,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: '#F0D39A',
  },
  modTitle: { fontFamily: fonts.bold, fontSize: 14, color: '#7A4D0D' },
  modText: { ...type.caption, color: '#7A4D0D', marginTop: 2, lineHeight: 17 },
  modBtn: {
    marginTop: 10,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 999,
  },
  modBtnText: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.forest, marginLeft: 6 },

  lockupHeadline: { ...type.h3, color: colors.text, textAlign: 'center', marginTop: 10 },
  lockupMsg: { ...type.body, color: colors.textSecondary, textAlign: 'center', marginTop: 4 },
  chainRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 14,
  },
  chainPill: {
    backgroundColor: colors.background,
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
    marginVertical: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chainText: { fontFamily: fonts.bold, fontSize: 11, color: colors.forest },
  hiddenHungerBox: {
    marginTop: 14,
    backgroundColor: colors.amberSoft,
    borderRadius: 16,
    padding: 12,
  },
  hiddenHungerText: { ...type.caption, color: '#7A4D0D', marginTop: 6, lineHeight: 18 },
  eduToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 14,
    paddingVertical: 4,
  },
  eduToggleText: { fontFamily: fonts.bold, fontSize: 13, color: colors.green, marginLeft: 6 },
  eduBody: { marginTop: 8, backgroundColor: colors.background, borderRadius: 14, padding: 12 },
  eduText: { ...type.caption, color: colors.text, lineHeight: 19 },
  eduNote: { ...type.caption, fontSize: 11, color: colors.textMuted, marginTop: 6 },

  confBox: {
    marginTop: 12,
    marginBottom: 8,
    backgroundColor: colors.background,
    borderRadius: 14,
    padding: 12,
  },
  confText: { ...type.caption, color: colors.textSecondary, marginTop: 6, fontSize: 11.5 },

  retRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  retLabel: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.textSecondary, flex: 1, paddingRight: 8 },
  retValues: { fontFamily: fonts.bold, fontSize: 12 },
  retTrack: { flexDirection: 'row', height: 14, borderRadius: 7, overflow: 'hidden', backgroundColor: '#EDF1EC' },
  legendRow: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 16, marginBottom: 4 },
  legendDot: { width: 9, height: 9, borderRadius: 4.5, marginRight: 6 },
  legendText: { ...type.caption, color: colors.textSecondary, fontSize: 11.5 },
  leachExplain: { ...type.caption, color: colors.textSecondary, marginTop: 10, lineHeight: 18 },

  infoStateCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    padding: 22,
    ...shadow.soft,
  },
  infoStateIcon: {
    width: 64,
    height: 64,
    borderRadius: 22,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginBottom: 14,
  },
  infoStateTitle: { ...type.h2, color: colors.text, textAlign: 'center' },
  infoStateText: { ...type.body, color: colors.textSecondary, textAlign: 'center', marginTop: 8 },
  profileSummary: { marginTop: 16, backgroundColor: colors.background, borderRadius: 16, padding: 14 },
  sumRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 5 },
  sumLabel: { ...type.caption, color: colors.textSecondary },
  sumVal: { ...type.caption, fontFamily: fonts.bold, color: colors.text, textAlign: 'right', flex: 1, marginLeft: 12 },

  tryTitle: { ...type.h3, color: colors.text, marginBottom: 10 },
  presetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 14,
    marginBottom: 10,
    ...shadow.soft,
  },
  presetIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  presetName: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  presetSub: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
});
