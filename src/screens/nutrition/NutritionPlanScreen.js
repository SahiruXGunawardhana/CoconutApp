import React, { useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBadge from '../../components/StatusBadge';
import PrimaryButton from '../../components/PrimaryButton';
import PressableScale from '../../components/PressableScale';
import DemoNotice from '../../components/DemoNotice';
import InfoModal from '../../components/InfoModal';
import FadeInView from '../../components/FadeInView';
import { FrondSvg } from '../../components/PalmLogo';
import NutritionAlertCard from '../../components/nutrition/NutritionAlertCard';
import FertilizerQuantityRow from '../../components/nutrition/FertilizerQuantityRow';
import useStatusBar from '../../utils/useStatusBar';
import { colors, gradients } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import {
  APPLICATION_GUIDANCE_ITEMS,
  UREA_DOLOMITE_WARNING,
  SUBSIDY_INFO,
  getNutritionScenario,
} from '../../data/nutritionDemoData';
import {
  formatLkr,
  saveDemoPlanLocally,
  buildNutritionPayload,
  cloneScenarioInputs,
} from '../../utils/nutritionHelpers';

export default function NutritionPlanScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const payload = route.params?.payload;
  const [scaleMode, setScaleMode] = useState('palm'); // 'palm' | 'plot'
  const [whyOpen, setWhyOpen] = useState(false);
  const [subsidyOpen, setSubsidyOpen] = useState(false);
  const [guidanceOpen, setGuidanceOpen] = useState(false);

  const [savedNotice, setSavedNotice] = useState('');
  const [advisorModal, setAdvisorModal] = useState(false);
  const [officerModal, setOfficerModal] = useState(false);

  if (!payload) {
    return null;
  }

  const palmCount = payload.farmProfile?.palmCount || 1;
  const isEntirePlot = scaleMode === 'plot';
  const multiplier = isEntirePlot ? palmCount : 1;

  const handleSave = async () => {
    const res = await saveDemoPlanLocally(payload);
    if (res.ok) {
      setSavedNotice(
        res.persisted
          ? 'Saved locally as a simulated demo plan. You can reopen it from Precision Nutrition.'
          : 'Saved for this session as a simulated demo plan.'
      );
    }
  };

  const handleNewAssessment = () => {
    navigation.popTo('NutritionAssessment', { resetStamp: Date.now() });
  };

  const restorePreset = () => {
    const sc = getNutritionScenario(payload.scenarioId);
    if (!sc) return;
    const restored = buildNutritionPayload(cloneScenarioInputs(sc), sc.id);
    navigation.replace('NutritionPlan', { payload: restored });
  };

  // Young palm or custom-only state: do not present adult fertilizer doses
  if (payload.isYoungPalm || payload.isCustomOnly) {
    return (
      <View style={styles.root}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 36 }}>
          <ScreenHeader
            title="Your Fertilizer Plan"
            subtitle="Explore a smarter approach to coconut nutrition"
            onBack={() => navigation.goBack()}
            compact
          >
            <View style={{ marginTop: 12 }}>
              <StatusBadge label="Illustrative Plan — Not for Field Application" tone="gold" icon="flask-outline" />
            </View>
          </ScreenHeader>

          <View style={styles.pad}>
            <View style={styles.card}>
              <Text style={styles.cardTitle}>
                {payload.isYoungPalm ? 'Young Palm Plan Requires Expert Verification' : 'Informational Demo Summary'}
              </Text>
              <Text style={[styles.bodyMuted, { marginTop: 8 }]}>
                {payload.isYoungPalm
                  ? 'Adult bearing palm fertilizer examples are not displayed for young palms. Please consult a qualified agricultural officer or verified CRI guidance for age-appropriate young palm nutrition.'
                  : 'No custom fertilizer mix is generated from unverified custom inputs in this prototype. Select one of the three predefined scenarios on the assessment screen to view an illustrative plan.'}
              </Text>
            </View>

            <View style={{ marginTop: 20 }}>
              <PrimaryButton label="Consult Agricultural Officer" icon="people-outline" onPress={() => setOfficerModal(true)} />
              <PrimaryButton
                label="New Assessment"
                icon="refresh-outline"
                iconRight={false}
                variant="secondary"
                style={{ marginTop: 12 }}
                onPress={handleNewAssessment}
              />
            </View>
          </View>
        </ScrollView>

        <OfficerModal visible={officerModal} onClose={() => setOfficerModal(false)} />
      </View>
    );
  }

  const { fertilizerPlan, estimatedCosts, weatherStatus } = payload;
  const standardCost = estimatedCosts.standardPerPalm * multiplier;
  const optimizedCost = estimatedCosts.optimizedPerPalm * multiplier;
  const savings = Math.max(0, standardCost - optimizedCost);
  const savingsPct = standardCost > 0 ? Math.round((savings / standardCost) * 100) : 0;
  const optBarRatio = standardCost > 0 ? Math.max(0.15, optimizedCost / standardCost) : 0.75;

  // Respect inorganic-only selection if user unchecked all organic materials on a preset
  const showOrganic = !payload.isInorganicOnly && fertilizerPlan.organic && fertilizerPlan.organic.length > 0;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 36 }}>
        <ScreenHeader
          title="Your Fertilizer Plan"
          subtitle="Explore a smarter approach to coconut nutrition"
          onBack={() => navigation.goBack()}
          compact
        >
          <View style={{ marginTop: 12 }}>
            <StatusBadge label="Illustrative Plan — Not for Field Application" tone="gold" icon="flask-outline" />
          </View>
        </ScreenHeader>

        <View style={styles.pad}>
          {/* Modified-from-preset notice */}
          {payload.isModifiedFromPreset ? (
            <View style={styles.modBanner}>
              <Text style={styles.modText}>
                Inputs were modified from "{payload.scenarioLabel}". Quantities below are still from the original preset and were not recalculated for your edits.
              </Text>
              <Pressable onPress={restorePreset} style={styles.modBtn}>
                <Ionicons name="refresh-outline" size={14} color={colors.forest} />
                <Text style={styles.modBtnText}>Restore Demo Preset</Text>
              </Pressable>
            </View>
          ) : null}

          {/* Per Palm | Entire Plantation Toggle */}
          <FadeInView>
            <View style={styles.scaleToggle}>
              {[
                { id: 'palm', label: 'Per Palm' },
                { id: 'plot', label: `Entire Plantation (${palmCount})` },
              ].map((opt) => {
                const active = scaleMode === opt.id;
                return (
                  <Pressable
                    key={opt.id}
                    onPress={() => setScaleMode(opt.id)}
                    style={[styles.scaleItem, active && styles.scaleItemActive]}
                  >
                    <Text style={[styles.scaleText, active && { color: '#fff' }]} numberOfLines={1}>
                      {opt.label}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
          </FadeInView>

          {/* 1. Fertilizer Recipe Card */}
          <FadeInView delay={60} style={{ marginTop: 16 }}>
            <View style={styles.card}>
              <View style={styles.cardHeadRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Suggested Fertilizer Mix — Demo</Text>
                  <Text style={styles.cardSub}>{fertilizerPlan.periodHeading}</Text>
                </View>
                <StatusBadge label="Simulated" tone="gold" size="sm" dot={false} />
              </View>

              {/* Inorganic Fertilizers */}
              <Text style={styles.groupLabel}>INORGANIC FERTILIZERS ({fertilizerPlan.inorganicPeriod.toUpperCase()})</Text>
              {fertilizerPlan.inorganic.map((item, idx) => (
                <FertilizerQuantityRow
                  key={item.name}
                  item={item}
                  palmCount={palmCount}
                  isEntirePlot={isEntirePlot}
                  isLast={idx === fertilizerPlan.inorganic.length - 1}
                />
              ))}

              {/* Available Organic Materials */}
              <Text style={[styles.groupLabel, { marginTop: 18 }]}>AVAILABLE ORGANIC MATERIALS</Text>
              {showOrganic ? (
                fertilizerPlan.organic.map((item, idx) => (
                  <FertilizerQuantityRow
                    key={item.name}
                    item={item}
                    palmCount={palmCount}
                    isEntirePlot={isEntirePlot}
                    isOrganic
                    isLast={idx === fertilizerPlan.organic.length - 1}
                  />
                ))
              ) : (
                <View style={styles.inorgOnlyBox}>
                  <Ionicons name="information-circle-outline" size={16} color={colors.green} />
                  <Text style={styles.inorgOnlyText}>
                    No organic materials selected — showing inorganic demonstration items only.
                  </Text>
                </View>
              )}

              {/* Expandable Why this Mix? */}
              <Pressable onPress={() => setWhyOpen((v) => !v)} style={styles.expandToggle} hitSlop={8}>
                <Ionicons name="bulb-outline" size={16} color={colors.green} />
                <Text style={styles.expandToggleText}>Why this Mix?</Text>
                <Ionicons name={whyOpen ? 'chevron-up' : 'chevron-down'} size={16} color={colors.green} style={{ marginLeft: 4 }} />
              </Pressable>
              {whyOpen ? (
                <View style={styles.expandBody}>
                  <Text style={styles.expandText}>{fertilizerPlan.whyMix}</Text>
                  <Text style={styles.expandFoot}>
                    Illustrative scenario explanation — not produced by an operating optimization model.
                  </Text>
                </View>
              ) : null}
            </View>
          </FadeInView>

          {/* 2. Cost & Savings Comparison */}
          <FadeInView delay={120} style={{ marginTop: 18 }}>
            <View style={styles.card}>
              <View style={styles.cardHeadRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Estimated Fertilizer Cost</Text>
                  <Text style={styles.cardSub}>
                    {isEntirePlot ? `Entire plantation (${palmCount} palms)` : 'Per palm'} · {estimatedCosts.periodLabel}
                  </Text>
                </View>
                <StatusBadge label={`~${savingsPct}% lower`} tone="success" size="sm" dot={false} />
              </View>

              {/* Horizontal bar comparison */}
              <View style={{ marginTop: 16 }}>
                <View style={styles.costRow}>
                  <Text style={styles.costLabel}>Standard Inorganic Example</Text>
                  <Text style={styles.costValueMuted}>{formatLkr(standardCost)}</Text>
                </View>
                <View style={styles.costTrack}>
                  <View style={[styles.costFill, { width: '100%', backgroundColor: '#B8C6BE' }]} />
                </View>

                <View style={[styles.costRow, { marginTop: 14 }]}>
                  <Text style={[styles.costLabel, { color: colors.forest }]}>Optimized Combination Example</Text>
                  <Text style={styles.costValueMain}>{formatLkr(optimizedCost)}</Text>
                </View>
                <View style={styles.costTrack}>
                  <View style={[styles.costFill, { width: `${Math.round(optBarRatio * 100)}%`, backgroundColor: colors.green }]} />
                </View>
              </View>

              {/* Illustrative savings highlight */}
              <View style={styles.savingsBox}>
                <View style={styles.savingsIcon}>
                  <Ionicons name="wallet-outline" size={20} color={colors.green} />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.savingsLabel}>Illustrative Estimated Difference</Text>
                  <Text style={styles.savingsAmount}>{formatLkr(savings)}</Text>
                </View>
              </View>

              <Text style={styles.priceDisclaimer}>Illustrative Prices — Not Current Market Quotes</Text>

              {/* Expandable Subsidy Information */}
              <Pressable onPress={() => setSubsidyOpen((v) => !v)} style={styles.expandToggle} hitSlop={8}>
                <Ionicons name="ribbon-outline" size={16} color={colors.green} />
                <Text style={styles.expandToggleText}>{SUBSIDY_INFO.title}</Text>
                <Ionicons name={subsidyOpen ? 'chevron-up' : 'chevron-down'} size={16} color={colors.green} style={{ marginLeft: 4 }} />
              </Pressable>
              {subsidyOpen ? (
                <View style={styles.expandBody}>
                  <Text style={styles.expandText}>{SUBSIDY_INFO.summary}</Text>
                  <Text style={[styles.expandFoot, { color: '#7A4D0D', marginTop: 8 }]}>{SUBSIDY_INFO.disclaimer}</Text>
                </View>
              ) : null}
            </View>
          </FadeInView>

          {/* 3. Rainfall-Aware Application Timing */}
          <FadeInView delay={180} style={{ marginTop: 18 }}>
            <NutritionAlertCard weatherStatus={weatherStatus} heading="Application Timing" usePlanTitle compact />
            {fertilizerPlan.splitNote ? (
              <View style={styles.splitNoteBox}>
                <Ionicons name="calendar-outline" size={16} color={colors.green} style={{ marginTop: 1 }} />
                <Text style={styles.splitNoteText}>{fertilizerPlan.splitNote}</Text>
              </View>
            ) : null}
          </FadeInView>

          {/* 4. Storage Warning (Urea + Dolomite) */}
          <FadeInView delay={220} style={{ marginTop: 18 }}>
            <View style={styles.warningCard}>
              <View style={styles.warningIcon}>
                <Ionicons name="warning" size={22} color="#fff" />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.warningOver}>{UREA_DOLOMITE_WARNING.title.toUpperCase()}</Text>
                <Text style={styles.warningHead}>{UREA_DOLOMITE_WARNING.headline}</Text>
                <Text style={styles.warningText}>{UREA_DOLOMITE_WARNING.detail}</Text>
              </View>
            </View>
          </FadeInView>

          {/* 5. Expandable General Application Guidance */}
          <FadeInView delay={250} style={{ marginTop: 16 }}>
            <LinearGradient colors={gradients.splash} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.guidePanel}>
              <FrondSvg size={200} opacity={0.08} rotate={20} mirror style={styles.guideFrond} />
              <Pressable onPress={() => setGuidanceOpen((v) => !v)} style={styles.guideHeader}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.guideOver}>GENERAL EDUCATIONAL CHECKLIST</Text>
                  <Text style={styles.guideTitle}>Application Guidance</Text>
                </View>
                <View style={styles.guideChev}>
                  <Ionicons name={guidanceOpen ? 'chevron-up' : 'chevron-down'} size={18} color="#fff" />
                </View>
              </Pressable>

              {guidanceOpen ? (
                <View style={{ marginTop: 12 }}>
                  {APPLICATION_GUIDANCE_ITEMS.map((g) => (
                    <View key={g.id} style={styles.guideItem}>
                      <View style={styles.guideItemIcon}>
                        <Ionicons name={g.icon} size={17} color={colors.gold} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.guideItemTitle}>{g.title}</Text>
                        <Text style={styles.guideItemText}>{g.text}</Text>
                      </View>
                    </View>
                  ))}
                  <Text style={styles.guideFoot}>
                    Attributed to CRI advisory circulars cited in the project specification. Verify exact rates and methods with a qualified officer before field application.
                  </Text>
                </View>
              ) : (
                <Text style={styles.guideCollapsed}>
                  Tap to view placement, moisture, sandy-soil split and organic manure preparation notes.
                </Text>
              )}
            </LinearGradient>
          </FadeInView>

          <DemoNotice
            style={{ marginTop: 18 }}
            title="Illustrative plan only"
            message="Quantities and costs are demonstration examples pending CRI field validation and should not be used directly for field fertilizer application."
          />

          {/* 6. Four Action Buttons */}
          <View style={{ marginTop: 22 }}>
            {savedNotice ? (
              <View style={styles.savedToast}>
                <Ionicons name="checkmark-circle" size={18} color={colors.green} />
                <Text style={styles.savedToastText}>{savedNotice}</Text>
              </View>
            ) : null}

            <PrimaryButton
              label={savedNotice ? 'Demo Plan Saved Locally' : 'Save Demo Plan'}
              icon={savedNotice ? 'checkmark-circle' : 'bookmark-outline'}
              onPress={handleSave}
            />

            <View style={styles.actionPair}>
              <PressableScale style={styles.actionTile} scaleTo={0.97} onPress={() => setAdvisorModal(true)}>
                <View style={[styles.actionTileIcon, { backgroundColor: '#E8EFF5' }]}>
                  <Ionicons name="chatbubble-ellipses-outline" size={20} color="#5B7C99" />
                </View>
                <Text style={styles.actionTileText}>Ask AI Advisor</Text>
              </PressableScale>

              <PressableScale style={[styles.actionTile, { marginLeft: 10 }]} scaleTo={0.97} onPress={() => setOfficerModal(true)}>
                <View style={[styles.actionTileIcon, { backgroundColor: colors.mint }]}>
                  <Ionicons name="people-outline" size={20} color={colors.green} />
                </View>
                <Text style={styles.actionTileText}>Consult Agricultural Officer</Text>
              </PressableScale>
            </View>

            <PrimaryButton
              label="New Assessment"
              icon="refresh-outline"
              iconRight={false}
              variant="secondary"
              style={{ marginTop: 12 }}
              onPress={handleNewAssessment}
            />
          </View>
        </View>
      </ScrollView>

      {/* Ask AI Advisor Modal (Component 4 preview) */}
      <InfoModal
        visible={advisorModal}
        onClose={() => setAdvisorModal(false)}
        icon="chatbubble-ellipses-outline"
        accent="#5B7C99"
        tint="#E8EFF5"
        badge="Coming Soon · Component 04"
        badgeTone="amber"
        title="AI Farming Advisor"
        message="AI Farming Advisor will be available in a future version."
        footnote="In the full system, your nutrition summary can be shared with the advisor so it answers in context without repeating questions."
        actionLabel="Close"
      >
        <View style={styles.shareBox}>
          <Text style={styles.shareHead}>Context ready to share later (demo preview):</Text>
          <Text style={styles.shareItem}>• Scenario: {payload.scenarioLabel}</Text>
          <Text style={styles.shareItem}>• Farm: {payload.farmProfile.location} · {palmCount} palms</Text>
          <Text style={styles.shareItem}>• Timing: {weatherStatus.title}</Text>
          <Text style={styles.shareItem}>• Lockup Risk: {payload.antagonismRisk.label}</Text>
        </View>
      </InfoModal>

      {/* Consult Agricultural Officer Modal */}
      <OfficerModal visible={officerModal} onClose={() => setOfficerModal(false)} />
    </View>
  );
}

function OfficerModal({ visible, onClose }) {
  return (
    <InfoModal
      visible={visible}
      onClose={onClose}
      icon="people-outline"
      badge="Expert Confirmation"
      badgeTone="success"
      title="Consult an Agricultural Officer"
      message="Before purchasing or applying fertilizers based on any digital tool, please consult a qualified agricultural officer or official Coconut Research Institute (CRI) / Coconut Cultivation Board (CCB) advisory service."
      bullets={[
        'Confirm soil texture and local agro-ecological conditions',
        'Verify suitable fertilizer rates for your palm age and yield',
        'Check current subsidy eligibility and local advisory circulars',
      ]}
      footnote="This prototype does not store officer contact details or schedule appointments."
      actionLabel="Understood"
    />
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 20 },

  modBanner: {
    backgroundColor: colors.amberSoft,
    borderRadius: 18,
    padding: 13,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: '#F0D39A',
  },
  modText: { ...type.caption, color: '#7A4D0D', lineHeight: 17 },
  modBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 999,
  },
  modBtnText: { fontFamily: fonts.bold, fontSize: 12, color: colors.forest, marginLeft: 5 },

  scaleToggle: {
    flexDirection: 'row',
    backgroundColor: '#E9EEE8',
    borderRadius: 18,
    padding: 4,
  },
  scaleItem: { flex: 1, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  scaleItemActive: { backgroundColor: colors.forest, ...shadow.soft },
  scaleText: { fontFamily: fonts.bold, fontSize: 13, color: colors.textSecondary },

  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    ...shadow.soft,
  },
  cardHeadRow: { flexDirection: 'row', alignItems: 'flex-start', justifyContent: 'space-between' },
  cardTitle: { ...type.h2, fontSize: 18, lineHeight: 24, color: colors.text },
  cardSub: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  bodyMuted: { ...type.body, color: colors.textSecondary },

  groupLabel: { ...type.overline, color: colors.textMuted, fontSize: 10.5, marginTop: 16, marginBottom: 4 },
  inorgOnlyBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    padding: 12,
    marginTop: 6,
  },
  inorgOnlyText: { ...type.caption, color: colors.forest, marginLeft: 8, flex: 1 },

  expandToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    marginTop: 14,
    paddingVertical: 4,
  },
  expandToggleText: { fontFamily: fonts.bold, fontSize: 13, color: colors.green, marginLeft: 6 },
  expandBody: { marginTop: 8, backgroundColor: colors.background, borderRadius: 14, padding: 12 },
  expandText: { ...type.caption, color: colors.text, lineHeight: 19 },
  expandFoot: { ...type.caption, fontSize: 11, color: colors.textMuted, marginTop: 6 },

  costRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 },
  costLabel: { fontFamily: fonts.semibold, fontSize: 13, color: colors.textSecondary, flex: 1, paddingRight: 8 },
  costValueMuted: { fontFamily: fonts.bold, fontSize: 14.5, color: colors.textSecondary },
  costValueMain: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.forest },
  costTrack: { height: 12, borderRadius: 6, backgroundColor: '#EDF1EC', overflow: 'hidden' },
  costFill: { height: '100%', borderRadius: 6 },
  savingsBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 16,
    padding: 14,
    marginTop: 16,
  },
  savingsIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  savingsLabel: { ...type.caption, color: colors.textSecondary },
  savingsAmount: { fontFamily: fonts.extrabold, fontSize: 20, color: colors.forest, marginTop: 1 },
  priceDisclaimer: { ...type.caption, color: colors.textMuted, fontSize: 11, textAlign: 'center', marginTop: 10 },

  splitNoteBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.white,
    borderRadius: 16,
    padding: 13,
    marginTop: 10,
    ...shadow.soft,
  },
  splitNoteText: { ...type.caption, color: colors.textSecondary, marginLeft: 9, flex: 1, lineHeight: 18 },

  warningCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: '#FCECE9',
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#F1BDB5',
  },
  warningIcon: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: '#C94B3E',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  warningOver: { ...type.overline, fontSize: 10, color: '#A53528' },
  warningHead: { fontFamily: fonts.extrabold, fontSize: 15, color: '#8A281E', marginTop: 2 },
  warningText: { ...type.caption, color: '#7A3028', marginTop: 4, lineHeight: 18 },

  guidePanel: { borderRadius: 26, padding: 20, overflow: 'hidden' },
  guideFrond: { position: 'absolute', right: -60, top: -40 },
  guideHeader: { flexDirection: 'row', alignItems: 'center' },
  guideOver: { ...type.overline, color: colors.gold, fontSize: 10 },
  guideTitle: { ...type.h2, color: '#fff', marginTop: 3 },
  guideChev: {
    width: 34,
    height: 34,
    borderRadius: 17,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  guideCollapsed: { ...type.caption, color: 'rgba(255,255,255,0.75)', marginTop: 8 },
  guideItem: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8 },
  guideItemIcon: {
    width: 34,
    height: 34,
    borderRadius: 11,
    backgroundColor: 'rgba(255,255,255,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  guideItemTitle: { fontFamily: fonts.bold, fontSize: 13.5, color: '#fff' },
  guideItemText: { ...type.caption, color: 'rgba(255,255,255,0.8)', marginTop: 2, lineHeight: 18 },
  guideFoot: { ...type.caption, color: 'rgba(255,255,255,0.58)', marginTop: 10, fontSize: 11 },

  savedToast: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: colors.mintDeep,
  },
  savedToastText: { ...type.caption, fontFamily: fonts.bold, color: colors.forest, marginLeft: 8, flex: 1 },

  actionPair: { flexDirection: 'row', marginTop: 12 },
  actionTile: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 18,
    padding: 14,
    alignItems: 'center',
    ...shadow.soft,
  },
  actionTileIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  actionTileText: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.text, textAlign: 'center' },

  shareBox: { marginTop: 16, backgroundColor: colors.background, borderRadius: 16, padding: 14 },
  shareHead: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.forest, marginBottom: 6 },
  shareItem: { ...type.caption, color: colors.textSecondary, paddingVertical: 2 },
});
