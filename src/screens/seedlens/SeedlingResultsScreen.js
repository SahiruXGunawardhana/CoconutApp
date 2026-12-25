import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Modal,
  Share,
  StyleSheet,
  useWindowDimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBadge from '../../components/StatusBadge';
import PrimaryButton from '../../components/PrimaryButton';
import PressableScale from '../../components/PressableScale';
import DemoNotice from '../../components/DemoNotice';
import InfoModal from '../../components/InfoModal';
import FadeInView from '../../components/FadeInView';
import SeedlingIllustration from '../../components/seedlens/SeedlingIllustration';
import SeedlingGradeCard from '../../components/seedlens/SeedlingGradeCard';
import SeedlingMeasurementCard from '../../components/seedlens/SeedlingMeasurementCard';
import VarietyConfidenceBars from '../../components/seedlens/VarietyConfidenceBars';
import useStatusBar from '../../utils/useStatusBar';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import { SEEDLENS_STRINGS } from '../../data/seedLensDemoData';
import { buildShareableSeedlingReferralText } from '../../utils/seedLensHelpers';

export default function SeedlingResultsScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  useStatusBar('light');

  const record = route.params?.record;
  const scenarioId = route.params?.scenarioId || record?.scenarioId;

  const [whyOpen, setWhyOpen] = useState(true);
  const [zoomOpen, setZoomOpen] = useState(false);
  const [referralModal, setReferralModal] = useState(false);
  const [cocoGuideModal, setCocoGuideModal] = useState(false);
  const [shareNote, setShareNote] = useState('');

  if (!record) return null;

  const illusWidth = width - 40 - 32;

  const handleReturnToScan = (loadId = null) => {
    navigation.navigate('SeedlingScan', loadId ? { loadScenarioId: loadId, loadStamp: Date.now() } : { resetStamp: Date.now() });
  };

  const handleShareReferral = async () => {
    try {
      const message = buildShareableSeedlingReferralText(record);
      const res = await Share.share({
        title: `SeedLens Officer Referral (${record.passportId})`,
        message,
      });
      if (res.action === Share.sharedAction) {
        setShareNote('Referral summary opened in Android share sheet.');
      }
    } catch {
      setShareNote('Could not open the share sheet on this device.');
    }
  };

  // --- Special Case: Scenario 4 (Photo Retake Required — NO grade, NO measurements, NO passport!) ---
  if (record.outcomeType === 'retake') {
    return (
      <View style={styles.root}>
        <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 36 }}>
          <ScreenHeader
            title="Seedling Assessment"
            subtitle="Quality, variety and growth measurements"
            onBack={() => navigation.goBack()}
            compact
          >
            <View style={{ marginTop: 12 }}>
              <StatusBadge label={SEEDLENS_STRINGS.en.demoBadge} tone="gold" icon="flask-outline" />
            </View>
          </ScreenHeader>

          <View style={styles.pad}>
            <FadeInView>
              <View style={styles.retakeCard}>
                <View style={styles.retakeIcon}>
                  <Ionicons name="camera-reverse-outline" size={30} color="#fff" />
                </View>
                <Text style={styles.retakeHeading}>{record.retakeHeading}</Text>
                <Text style={styles.retakeMessage}>{record.retakeMessage}</Text>

                <View style={{ marginTop: 16, alignItems: 'center' }}>
                  <SeedlingIllustration
                    view="front"
                    variant="retake"
                    width={illusWidth}
                    height={Math.round(illusWidth * 0.72)}
                  />
                </View>

                <View style={styles.tipsBox}>
                  <Text style={styles.tipsTitle}>Quick Photo Tips</Text>
                  {(record.retakeTips || []).map((tip) => (
                    <View key={tip} style={styles.tipRow}>
                      <Ionicons name="checkmark-circle-outline" size={16} color={colors.green} style={{ marginTop: 2 }} />
                      <Text style={styles.tipText}>{tip}</Text>
                    </View>
                  ))}
                </View>
              </View>
            </FadeInView>

            <DemoNotice
              style={{ marginTop: 16 }}
              tone="mint"
              icon="shield-checkmark-outline"
              title="No grade generated"
              message="When image quality or scale-card visibility is insufficient, SeedLens requests a retake instead of guessing a grade or measurements."
            />

            <View style={{ marginTop: 20 }}>
              <PrimaryButton
                label="Retake Photo"
                icon="camera-outline"
                onPress={() => handleReturnToScan(scenarioId)}
              />
              <PrimaryButton
                label="Return to Seedling Scan"
                icon="arrow-back"
                iconRight={false}
                variant="secondary"
                style={{ marginTop: 12 }}
                onPress={() => handleReturnToScan(null)}
              />
            </View>
          </View>
        </ScrollView>
      </View>
    );
  }

  const isUncertain = record.outcomeType === 'uncertain';

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 36 }}>
        <ScreenHeader
          title="Seedling Assessment"
          subtitle="Quality, variety and growth measurements"
          onBack={() => navigation.goBack()}
          compact
        >
          <View style={{ marginTop: 12 }}>
            <StatusBadge label={SEEDLENS_STRINGS.en.demoBadge} tone="gold" icon="flask-outline" />
          </View>
        </ScreenHeader>

        <View style={styles.pad}>
          {/* 1. PRIORITY 1 & 2: Quality Grade & Reliability */}
          <FadeInView>
            <SeedlingGradeCard
              grade={record.grade}
              reliability={record.gradeReliability}
              possibleCategories={record.possibleCategories}
              explanation={record.explanation}
            />
          </FadeInView>

          {/* 2. Seedling Illustration with Simulated Measurement Overlay */}
          <FadeInView delay={70} style={{ marginTop: 18 }}>
            <View style={styles.card}>
              <View style={styles.cardHeadRow}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Seedling Visual Overview</Text>
                  <Text style={styles.cardSub}>Tap illustration to enlarge</Text>
                </View>
                <Pressable onPress={() => setZoomOpen(true)} style={styles.zoomBtn} hitSlop={8}>
                  <Ionicons name="expand-outline" size={16} color={colors.forest} />
                  <Text style={styles.zoomBtnText}>Enlarge</Text>
                </Pressable>
              </View>

              <Pressable onPress={() => setZoomOpen(true)} style={{ marginTop: 12, alignItems: 'center' }}>
                <SeedlingIllustration
                  view="front"
                  variant={record.illustrationVariant}
                  width={illusWidth}
                  height={Math.round(illusWidth * 0.74)}
                  showOverlay
                  measurements={record.measurements}
                />
              </Pressable>
            </View>
          </FadeInView>

          {/* 3. PRIORITY 3: Identified Variety */}
          <FadeInView delay={120} style={{ marginTop: 18 }}>
            <VarietyConfidenceBars
              varietyList={record.varietyConfidenceList}
              varietyAI={record.varietyAI}
              varietyUncertain={record.varietyUncertain}
              varietyNote={record.varietyNote}
              sellerVariety={record.varietySeller}
              ageUnknown={record.ageUnknown}
            />
          </FadeInView>

          {/* 4. PRIORITY 4: Physical Measurements */}
          <FadeInView delay={170} style={{ marginTop: 18 }}>
            <Text style={styles.secHeading}>Physical Measurements</Text>
            {record.measurements ? (
              <SeedlingMeasurementCard measurements={record.measurements} />
            ) : (
              <View style={styles.lowRelCard}>
                <View style={styles.lowRelIcon}>
                  <Ionicons name="alert-circle-outline" size={22} color="#9A6414" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.lowRelTitle}>{record.measurementReliability || 'Low Measurement Reliability'}</Text>
                  <Text style={styles.lowRelText}>
                    {record.measurementNote || 'Reliable physical measurements could not be issued for this case.'}
                  </Text>
                </View>
              </View>
            )}
          </FadeInView>

          {/* 5. PRIORITY 5: Explainable Quality Grading ("Why This Grade?") */}
          <FadeInView delay={210} style={{ marginTop: 22 }}>
            <View style={styles.card}>
              <Pressable onPress={() => setWhyOpen((v) => !v)} style={styles.cardHeadRow} hitSlop={8}>
                <View style={{ flex: 1 }}>
                  <Text style={styles.cardTitle}>Why This Grade?</Text>
                  <Text style={styles.cardSub}>Top factors in this simulated assessment</Text>
                </View>
                <Ionicons name={whyOpen ? 'chevron-up' : 'chevron-down'} size={18} color={colors.forest} />
              </Pressable>

              {whyOpen ? (
                <View style={{ marginTop: 14 }}>
                  {(record.reasons || []).map((reason) => {
                    const isPos = reason.impact === 'positive';
                    return (
                      <View key={reason.label} style={styles.reasonRow}>
                        <View style={styles.reasonTop}>
                          <Ionicons
                            name={isPos ? 'add-circle' : 'remove-circle'}
                            size={17}
                            color={isPos ? colors.green : '#D99326'}
                          />
                          <Text style={styles.reasonLabel}>{reason.label}</Text>
                        </View>
                        <View style={styles.reasonTrack}>
                          <View
                            style={[
                              styles.reasonFill,
                              {
                                width: `${Math.round((reason.strength || 0.7) * 100)}%`,
                                backgroundColor: isPos ? colors.green : colors.amber,
                              },
                            ]}
                          />
                        </View>
                      </View>
                    );
                  })}
                  <Text style={styles.explainFoot}>{SEEDLENS_STRINGS.en.explanationNote}</Text>
                </View>
              ) : null}
            </View>
          </FadeInView>

          {/* 6. Uncertainty / Referral Banner */}
          {isUncertain ? (
            <FadeInView delay={240} style={{ marginTop: 18 }}>
              <View style={styles.referBanner}>
                <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                  <Ionicons name="shield-half-outline" size={22} color="#9A6414" style={{ marginTop: 1 }} />
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.referTitle}>Professional Verification Recommended</Text>
                    <Text style={styles.referText}>
                      This seedling was not assigned a final grade because collar measurement reliability is low and variety scores are close.
                    </Text>
                  </View>
                </View>
                <View style={styles.referBtnRow}>
                  <PressableScale
                    scaleTo={0.97}
                    style={styles.referMiniBtn}
                    onPress={() => handleReturnToScan(scenarioId)}
                  >
                    <Ionicons name="camera-outline" size={16} color={colors.forest} />
                    <Text style={styles.referMiniText}>Retake Collar Photo</Text>
                  </PressableScale>
                  <PressableScale
                    scaleTo={0.97}
                    style={[styles.referMiniBtn, styles.referMiniPrimary, { marginLeft: 8 }]}
                    onPress={() => setReferralModal(true)}
                  >
                    <Ionicons name="people-outline" size={16} color="#fff" />
                    <Text style={[styles.referMiniText, { color: '#fff' }]}>Refer to Officer</Text>
                  </PressableScale>
                </View>
              </View>
            </FadeInView>
          ) : null}

          {/* Optional Health Flag Bridge (supported for future / flagged cases) */}
          {record.healthFlag ? (
            <View style={styles.healthFlagBox}>
              <Text style={styles.healthFlagTitle}>Possible Seedling Health Issue</Text>
              <Text style={styles.healthFlagText}>
                SeedLens does not diagnose diseases or prescribe fertilizers. You can inspect health or nutrition in the other CocoPulse AI modules.
              </Text>
              <View style={{ flexDirection: 'row', marginTop: 10 }}>
                <Pressable style={styles.linkPill} onPress={() => navigation.navigate('PlantHealth')}>
                  <Text style={styles.linkPillText}>Open Plant Health</Text>
                </Pressable>
                <Pressable style={[styles.linkPill, { marginLeft: 8 }]} onPress={() => navigation.navigate('NutritionAssessment')}>
                  <Text style={styles.linkPillText}>Open Nutrition</Text>
                </Pressable>
              </View>
            </View>
          ) : null}

          {/* 7. Bottom Actions */}
          <View style={{ marginTop: 22 }}>
            {record.canCreatePassport ? (
              <PrimaryButton
                label="Create Seedling Passport"
                icon="qr-code-outline"
                onPress={() => navigation.navigate('SeedlingPassport', { record, readOnlyBuyer: false })}
              />
            ) : (
              <PrimaryButton
                label="Refer to Agricultural Officer"
                icon="people-outline"
                onPress={() => setReferralModal(true)}
              />
            )}

            <View style={styles.secondaryPair}>
              <PressableScale style={styles.secBtn} scaleTo={0.97} onPress={() => setCocoGuideModal(true)}>
                <Ionicons name="chatbubble-ellipses-outline" size={18} color={colors.forest} />
                <Text style={styles.secBtnText}>Ask CocoGuide</Text>
              </PressableScale>

              <PressableScale
                style={[styles.secBtn, { marginLeft: 10 }]}
                scaleTo={0.97}
                onPress={() => handleReturnToScan(null)}
              >
                <Ionicons name="scan-outline" size={18} color={colors.forest} />
                <Text style={styles.secBtnText}>Scan Another</Text>
              </PressableScale>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Enlarged Illustration Modal */}
      <Modal visible={zoomOpen} transparent animationType="fade" onRequestClose={() => setZoomOpen(false)} statusBarTranslucent>
        <View style={styles.zoomBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setZoomOpen(false)} />
          <View style={styles.zoomCard}>
            <View style={styles.cardHeadRow}>
              <Text style={styles.cardTitle}>Seedling Measurement Overlay</Text>
              <Pressable onPress={() => setZoomOpen(false)} hitSlop={10}>
                <Ionicons name="close" size={22} color={colors.forest} />
              </Pressable>
            </View>
            <View style={{ marginTop: 12, alignItems: 'center' }}>
              <SeedlingIllustration
                view="front"
                variant={record.illustrationVariant}
                width={Math.min(width - 64, 340)}
                height={Math.round(Math.min(width - 64, 340) * 0.78)}
                showOverlay
                measurements={record.measurements}
              />
            </View>
            <Text style={styles.explainFoot}>
              Schematic illustration with simulated overlay guides — not an actual nursery photograph.
            </Text>
          </View>
        </View>
      </Modal>

      {/* Officer Referral Bottom-Sheet Modal */}
      <InfoModal
        visible={referralModal}
        onClose={() => setReferralModal(false)}
        icon="people-outline"
        badge="Demo Referral — Not Submitted"
        badgeTone="gold"
        title="Refer to Agricultural Officer"
        message="Share this demonstration summary manually with an authorized Coconut Development Officer or CRI specialist for field verification."
        footnote="This prototype does not contact officers automatically or store officer phone numbers."
        actionLabel="Close"
      >
        <View style={styles.refTable}>
          <RefRow label="Seedling ID" value={record.passportId} />
          <RefRow label="Nursery" value={record.nursery} />
          <RefRow label="Age" value={record.ageUnknown ? 'Unknown' : `${record.ageMonths} months`} />
          <RefRow label="Seller Variety" value={record.varietySeller} />
          <RefRow
            label="Demo Assessment"
            value={`${record.grade === 'NotSure' ? 'Not Sure' : `Grade ${record.grade}`}${record.possibleCategories ? ` (${record.possibleCategories})` : ''}`}
          />
          <RefRow label="Reliability" value={record.measurementReliability || record.gradeReliability} />
          <RefRow label="Reason" value={record.referralReason || 'Verification requested'} isLast />
        </View>
        {shareNote ? <Text style={styles.shareToast}>{shareNote}</Text> : null}
        <PrimaryButton
          label="Share Referral Summary"
          icon="share-social-outline"
          variant="secondary"
          onPress={handleShareReferral}
          style={{ marginTop: 14 }}
        />
      </InfoModal>

      {/* Ask CocoGuide Bridge Modal */}
      <InfoModal
        visible={cocoGuideModal}
        onClose={() => setCocoGuideModal(false)}
        icon="chatbubble-ellipses-outline"
        badge="Component 04 · CocoGuide"
        badgeTone="success"
        title="Ask CocoGuide Advisory"
        message="Automatic sharing of SeedLens seedling results into CocoGuide is planned for a future version. You can open CocoGuide now to explore its agricultural advisory scenarios."
        actionLabel="Stay on Results"
      >
        <PrimaryButton
          label="Open CocoGuide Advisory"
          icon="arrow-forward"
          variant="secondary"
          style={{ marginTop: 14 }}
          onPress={() => {
            setCocoGuideModal(false);
            navigation.navigate('AdvisoryHome');
          }}
        />
      </InfoModal>
    </View>
  );
}

function RefRow({ label, value, isLast }) {
  return (
    <View style={[styles.refRow, !isLast && styles.refBorder]}>
      <Text style={styles.refLabel}>{label}</Text>
      <Text style={styles.refVal}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 20 },

  card: { backgroundColor: colors.white, borderRadius: 24, padding: 16, ...shadow.soft },
  cardHeadRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  cardTitle: { ...type.h2, fontSize: 17.5, color: colors.text },
  cardSub: { ...type.caption, color: colors.textSecondary, marginTop: 1 },
  zoomBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  zoomBtnText: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.forest, marginLeft: 4 },

  secHeading: { ...type.h2, fontSize: 18, color: colors.text, marginBottom: 10 },
  lowRelCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.amberSoft,
    borderRadius: 20,
    padding: 15,
    borderWidth: 1,
    borderColor: '#F0D39A',
  },
  lowRelIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  lowRelTitle: { fontFamily: fonts.bold, fontSize: 14, color: '#7A4D0D' },
  lowRelText: { ...type.caption, color: '#7A4D0D', marginTop: 3, lineHeight: 18 },

  reasonRow: { marginBottom: 12 },
  reasonTop: { flexDirection: 'row', alignItems: 'center', marginBottom: 6 },
  reasonLabel: { ...type.bodyStrong, fontSize: 13.5, color: colors.text, marginLeft: 8, flex: 1 },
  reasonTrack: { height: 7, borderRadius: 4, backgroundColor: '#EDF1EC', overflow: 'hidden' },
  reasonFill: { height: '100%', borderRadius: 4 },
  explainFoot: { ...type.caption, fontSize: 11, color: colors.textMuted, marginTop: 6 },

  referBanner: {
    backgroundColor: colors.amberSoft,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1.5,
    borderColor: '#F0D39A',
  },
  referTitle: { fontFamily: fonts.extrabold, fontSize: 15, color: '#7A4D0D' },
  referText: { ...type.caption, color: '#7A4D0D', marginTop: 3, lineHeight: 18 },
  referBtnRow: { flexDirection: 'row', marginTop: 14 },
  referMiniBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  referMiniPrimary: { backgroundColor: colors.forest },
  referMiniText: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.forest, marginLeft: 6 },

  healthFlagBox: {
    marginTop: 16,
    backgroundColor: colors.alertSoft,
    borderRadius: 20,
    padding: 15,
  },
  healthFlagTitle: { fontFamily: fonts.bold, fontSize: 14, color: '#8A281E' },
  healthFlagText: { ...type.caption, color: '#7A3028', marginTop: 3, lineHeight: 17 },
  linkPill: { backgroundColor: colors.white, paddingHorizontal: 12, paddingVertical: 8, borderRadius: 999 },
  linkPillText: { fontFamily: fonts.bold, fontSize: 12, color: colors.forest },

  secondaryPair: { flexDirection: 'row', marginTop: 12 },
  secBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 50,
    borderRadius: 16,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    ...shadow.soft,
  },
  secBtnText: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.forest, marginLeft: 7 },

  retakeCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    padding: 18,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#F1BDB5',
    ...shadow.soft,
  },
  retakeIcon: {
    width: 60,
    height: 60,
    borderRadius: 20,
    backgroundColor: '#C94B3E',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  retakeHeading: { ...type.h2, color: '#8A281E', textAlign: 'center' },
  retakeMessage: { ...type.bodyStrong, color: colors.text, textAlign: 'center', marginTop: 6 },
  tipsBox: { width: '100%', marginTop: 16, backgroundColor: colors.background, borderRadius: 16, padding: 14 },
  tipsTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.forest, marginBottom: 6 },
  tipRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 4 },
  tipText: { ...type.caption, color: colors.textSecondary, marginLeft: 8, flex: 1, lineHeight: 17 },

  zoomBackdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'center', padding: 18 },
  zoomCard: { backgroundColor: colors.white, borderRadius: 26, padding: 18 },

  refTable: { marginTop: 14, backgroundColor: colors.background, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 4 },
  refRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: 8 },
  refBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  refLabel: { ...type.caption, color: colors.textSecondary, flex: 0.9, paddingRight: 8 },
  refVal: { ...type.caption, fontFamily: fonts.bold, color: colors.text, flex: 1.2, textAlign: 'right' },
  shareToast: { ...type.caption, color: colors.green, fontFamily: fonts.bold, textAlign: 'center', marginTop: 10 },
});
