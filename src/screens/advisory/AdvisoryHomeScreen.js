import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  Keyboard,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBadge from '../../components/StatusBadge';
import PressableScale from '../../components/PressableScale';
import PrimaryButton from '../../components/PrimaryButton';
import DemoNotice from '../../components/DemoNotice';
import InfoModal from '../../components/InfoModal';
import FadeInView from '../../components/FadeInView';
import BottomNav from '../../components/BottomNav';
import CocoGuideAvatar from '../../components/advisory/CocoGuideAvatar';
import useStatusBar from '../../utils/useStatusBar';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import {
  ADVISORY_LANGUAGES,
  ADVISORY_STRINGS,
  ADVISORY_DISTRICTS,
  ADVISORY_PALM_AGES,
  ADVISORY_SCENARIOS,
} from '../../data/advisoryDemoData';
import {
  getSessionFarmContext,
  updateSessionFarmContext,
  matchCustomQuestion,
  buildCustomReferral,
} from '../../utils/advisoryDemoHelpers';

export default function AdvisoryHomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const strings = ADVISORY_STRINGS.en;
  const [farmContext, setFarmContext] = useState(() => getSessionFarmContext());
  const [questionText, setQuestionText] = useState('');
  const [unsupportedInfo, setUnsupportedInfo] = useState(null);

  const [langModal, setLangModal] = useState(null);
  const [contextModal, setContextModal] = useState(false);

  const openScenario = (scenarioId, customQuestion = null) => {
    Keyboard.dismiss();
    setUnsupportedInfo(null);
    navigation.navigate('AdvisoryChat', {
      scenarioId,
      farmContext,
      customQuestion,
      stamp: Date.now(),
    });
  };

  const handleSendCustom = () => {
    const match = matchCustomQuestion(questionText);
    if (match.type === 'empty') return;

    if (match.type === 'scenario') {
      const typed = questionText.trim();
      setQuestionText('');
      openScenario(match.scenarioId, typed);
      return;
    }

    Keyboard.dismiss();
    setUnsupportedInfo(match);
  };

  const handleSelectDistrict = (entry) => {
    const next = updateSessionFarmContext({ district: entry.district, zone: entry.zone });
    setFarmContext(next);
  };

  const handleSelectPalmAge = (age) => {
    const next = updateSessionFarmContext({ palmAge: age });
    setFarmContext(next);
  };

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
        >
          <ScreenHeader
            overline="COMPONENT 04 · AGRICULTURAL ADVISORY"
            title="AI Farming Advisor"
            subtitle="Ask questions. Get guidance. Farm confidently."
            onBack={() => navigation.goBack()}
            right={<StatusBadge label="Demo Available" tone="dark" />}
          />

          <View style={styles.pad}>
            {/* CocoGuide Welcome Card */}
            <FadeInView>
              <View style={styles.welcomeCard}>
                <View style={styles.welcomeTop}>
                  <CocoGuideAvatar size={56} />
                  <View style={{ flex: 1, marginLeft: 14 }}>
                    <Text style={styles.welcomeTitle}>Hello! I'm {strings.assistantName}.</Text>
                    <Text style={styles.welcomeSub}>{strings.assistantSubtitle}</Text>
                  </View>
                </View>
                <Text style={styles.welcomeBody}>
                  Tell me what's happening with your coconut palms. I'll guide you through a few simple questions.
                </Text>
                <Text style={styles.welcomeNote}>
                  This demo shows how the proposed system could collect important information before providing advice or recommending expert support.
                </Text>
              </View>
            </FadeInView>

            {/* Language Selector */}
            <FadeInView delay={60} style={{ marginTop: 18 }}>
              <Text style={styles.sectionLabel}>LANGUAGE</Text>
              <View style={styles.langRow}>
                {ADVISORY_LANGUAGES.map((lang) => (
                  <PressableScale
                    key={lang.id}
                    scaleTo={0.96}
                    onPress={() => {
                      if (!lang.available) setLangModal(lang);
                    }}
                    style={[styles.langCard, lang.available ? styles.langActive : styles.langDisabled]}
                  >
                    <Text style={[styles.langNative, lang.available && { color: '#fff' }]}>
                      {lang.nativeLabel}
                    </Text>
                    {lang.available ? (
                      <View style={styles.langActiveTag}>
                        <Ionicons name="checkmark-circle" size={12} color={colors.gold} />
                        <Text style={styles.langActiveTagText}>Active</Text>
                      </View>
                    ) : (
                      <Text style={styles.langSoon}>Coming Soon</Text>
                    )}
                  </PressableScale>
                ))}
              </View>
            </FadeInView>

            {/* Your Farm Context */}
            <FadeInView delay={110} style={{ marginTop: 20 }}>
              <View style={styles.contextCard}>
                <View style={styles.contextHead}>
                  <View style={styles.contextIcon}>
                    <Ionicons name="location-outline" size={18} color={colors.green} />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.contextTitle}>Your Farm Context</Text>
                    <Text style={styles.contextSub}>Simulated example context · not live GPS</Text>
                  </View>
                  <Pressable onPress={() => setContextModal(true)} style={styles.editBtn} hitSlop={8}>
                    <Ionicons name="create-outline" size={14} color={colors.forest} />
                    <Text style={styles.editBtnText}>Adjust</Text>
                  </Pressable>
                </View>

                <View style={styles.contextChips}>
                  <ContextPill icon="pin-outline" label={`District: ${farmContext.district}`} />
                  <ContextPill icon="partly-sunny-outline" label={`Zone: ${farmContext.zone}`} />
                  <ContextPill icon="calendar-outline" label={`Season: ${farmContext.season}`} />
                  {farmContext.palmAge !== 'Not specified' ? (
                    <ContextPill icon="leaf-outline" label={`Palm age: ${farmContext.palmAge}`} />
                  ) : null}
                </View>
              </View>
            </FadeInView>

            {/* Try an Example Question */}
            <FadeInView delay={160} style={{ marginTop: 24 }}>
              <Text style={styles.sectionHeading}>Try an Example Question</Text>
              <Text style={styles.sectionSub}>
                Select one of the three predefined scenarios to test adaptive clarification and risk-aware referral.
              </Text>

              {ADVISORY_SCENARIOS.map((sc) => (
                <PressableScale
                  key={sc.id}
                  scaleTo={0.98}
                  style={styles.exampleCard}
                  onPress={() => openScenario(sc.id)}
                >
                  <View style={[styles.exampleIcon, { backgroundColor: sc.tint }]}>
                    <Ionicons name={sc.icon} size={22} color={sc.accent} />
                  </View>
                  <View style={{ flex: 1, marginHorizontal: 13 }}>
                    <View style={styles.exampleTopRow}>
                      <Text style={styles.exampleTitle}>{sc.cardTitle}</Text>
                      <Text style={[styles.exampleTag, { color: sc.accent }]}>{sc.cardTag}</Text>
                    </View>
                    <Text style={styles.exampleQuestion}>"{sc.initialQuestion}"</Text>
                  </View>
                  <View style={styles.exampleArrow}>
                    <Ionicons name="arrow-forward" size={16} color={colors.forest} />
                  </View>
                </PressableScale>
              ))}
            </FadeInView>

            {/* Custom Question Input */}
            <FadeInView delay={210} style={{ marginTop: 22 }}>
              <Text style={styles.sectionHeading}>Or Type a Question</Text>
              <View style={styles.inputRow}>
                <TextInput
                  value={questionText}
                  onChangeText={(t) => {
                    setQuestionText(t);
                    if (unsupportedInfo) setUnsupportedInfo(null);
                  }}
                  placeholder="Ask about your coconut palms..."
                  placeholderTextColor={colors.textMuted}
                  returnKeyType="send"
                  onSubmitEditing={handleSendCustom}
                  style={styles.input}
                />
                <PressableScale
                  scaleTo={0.93}
                  onPress={handleSendCustom}
                  disabled={!questionText.trim()}
                  style={[styles.sendBtn, !questionText.trim() && { opacity: 0.45 }]}
                  accessibilityLabel="Send question"
                >
                  <Ionicons name="send" size={18} color="#fff" />
                </PressableScale>
              </View>

              {unsupportedInfo ? (
                <View style={styles.unsupportedBox}>
                  <View style={{ flexDirection: 'row', alignItems: 'flex-start' }}>
                    <Ionicons name="information-circle" size={19} color="#9A6414" style={{ marginTop: 1 }} />
                    <View style={{ flex: 1, marginLeft: 9 }}>
                      <Text style={styles.unsupportedTitle}>Topic outside this demo</Text>
                      <Text style={styles.unsupportedText}>{strings.unsupportedMessage}</Text>
                      <Text style={styles.unsupportedHint}>
                        Tap one of the three example questions above to try the interactive conversation.
                      </Text>
                    </View>
                  </View>

                  {unsupportedInfo.type === 'serious-unsupported' ? (
                    <PrimaryButton
                      label="View Expert Referral Demo"
                      icon="arrow-forward"
                      variant="secondary"
                      style={{ marginTop: 12 }}
                      onPress={() => {
                        const refObj = buildCustomReferral(unsupportedInfo.question, farmContext);
                        navigation.navigate('AdvisoryReferral', { referral: refObj, fromHome: true });
                      }}
                    />
                  ) : null}
                </View>
              ) : null}
            </FadeInView>

            <DemoNotice
              style={{ marginTop: 22 }}
              tone="mint"
              icon="shield-checkmark-outline"
              title="Simulated demonstration"
              message="CocoGuide uses predefined offline scripts to demonstrate adaptive clarification and risk-aware referral. No live AI model or CRI document search is connected yet."
            />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      <BottomNav active="advisor" />

      {/* Unavailable Language Modal */}
      <InfoModal
        visible={!!langModal}
        onClose={() => setLangModal(null)}
        icon="language-outline"
        badge="Coming Soon"
        badgeTone="amber"
        title={langModal ? `${langModal.label} (${langModal.nativeLabel})` : ''}
        message={strings.languageComingSoon}
        actionLabel="Continue in English"
      />

      {/* Farm Context Adjustment Modal */}
      <InfoModal
        visible={contextModal}
        onClose={() => setContextModal(false)}
        icon="location-outline"
        badge="Simulated Context"
        badgeTone="gold"
        title="Adjust Demo Farm Context"
        message="Choose a sample district and palm age for this demonstration session. Real GPS is not used."
        actionLabel="Done"
      >
        <View style={{ marginTop: 16 }}>
          <Text style={styles.modalFieldLabel}>Sample District & Zone</Text>
          <View style={styles.modalChips}>
            {ADVISORY_DISTRICTS.map((d) => {
              const active = farmContext.district === d.district;
              return (
                <Pressable
                  key={d.district}
                  onPress={() => handleSelectDistrict(d)}
                  style={[styles.modalChip, active && styles.modalChipActive]}
                >
                  <Text style={[styles.modalChipText, active && { color: '#fff' }]}>
                    {d.district} ({d.zone})
                  </Text>
                </Pressable>
              );
            })}
          </View>

          <Text style={[styles.modalFieldLabel, { marginTop: 16 }]}>Palm Age (Optional)</Text>
          <View style={styles.modalChips}>
            {ADVISORY_PALM_AGES.map((age) => {
              const active = farmContext.palmAge === age;
              return (
                <Pressable
                  key={age}
                  onPress={() => handleSelectPalmAge(age)}
                  style={[styles.modalChip, active && styles.modalChipActive]}
                >
                  <Text style={[styles.modalChipText, active && { color: '#fff' }]}>{age}</Text>
                </Pressable>
              );
            })}
          </View>
        </View>
      </InfoModal>
    </View>
  );
}

function ContextPill({ icon, label }) {
  return (
    <View style={styles.ctxPill}>
      <Ionicons name={icon} size={13} color={colors.green} />
      <Text style={styles.ctxPillText}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 20 },

  welcomeCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    padding: 18,
    ...shadow.soft,
    borderWidth: 1,
    borderColor: 'rgba(18,61,50,0.05)',
  },
  welcomeTop: { flexDirection: 'row', alignItems: 'center' },
  welcomeTitle: { ...type.h2, fontSize: 19, color: colors.forest },
  welcomeSub: { ...type.caption, color: colors.green, fontFamily: fonts.bold, marginTop: 1 },
  welcomeBody: { ...type.bodyStrong, color: colors.text, marginTop: 14, lineHeight: 21 },
  welcomeNote: { ...type.caption, color: colors.textSecondary, marginTop: 8, lineHeight: 18 },

  sectionLabel: { ...type.overline, color: colors.textMuted, fontSize: 10.5, marginBottom: 8 },
  sectionHeading: { ...type.h2, fontSize: 19, color: colors.text },
  sectionSub: { ...type.caption, color: colors.textSecondary, marginTop: 3, marginBottom: 14 },

  langRow: { flexDirection: 'row', marginHorizontal: -4 },
  langCard: {
    flex: 1,
    marginHorizontal: 4,
    borderRadius: 18,
    paddingVertical: 12,
    paddingHorizontal: 8,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.soft,
  },
  langActive: { backgroundColor: colors.forest },
  langDisabled: { backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  langNative: { fontFamily: fonts.bold, fontSize: 14.5, color: colors.text },
  langActiveTag: { flexDirection: 'row', alignItems: 'center', marginTop: 4 },
  langActiveTagText: { fontFamily: fonts.bold, fontSize: 10.5, color: colors.gold, marginLeft: 4 },
  langSoon: {
    fontFamily: fonts.bold,
    fontSize: 9.5,
    color: '#9A6414',
    backgroundColor: colors.amberSoft,
    paddingHorizontal: 7,
    paddingVertical: 2,
    borderRadius: 999,
    marginTop: 5,
    overflow: 'hidden',
  },

  contextCard: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 16,
    ...shadow.soft,
  },
  contextHead: { flexDirection: 'row', alignItems: 'center' },
  contextIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  contextTitle: { ...type.h3, fontSize: 15, color: colors.text },
  contextSub: { ...type.caption, fontSize: 11, color: colors.textSecondary },
  editBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  editBtnText: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.forest, marginLeft: 4 },
  contextChips: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 12, marginHorizontal: -3 },
  ctxPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 6,
    margin: 3,
    borderWidth: 1,
    borderColor: colors.border,
  },
  ctxPillText: { fontFamily: fonts.semibold, fontSize: 11.5, color: colors.text, marginLeft: 5 },

  exampleCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 14,
    marginBottom: 11,
    ...shadow.soft,
    borderWidth: 1,
    borderColor: 'rgba(18,61,50,0.04)',
  },
  exampleIcon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    alignItems: 'center',
    justifyContent: 'center',
  },
  exampleTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  exampleTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  exampleTag: { fontFamily: fonts.bold, fontSize: 10.5 },
  exampleQuestion: { ...type.caption, color: colors.textSecondary, marginTop: 3, fontSize: 13 },
  exampleArrow: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },

  inputRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingLeft: 16,
    paddingRight: 6,
    paddingVertical: 6,
    marginTop: 10,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    ...shadow.soft,
  },
  input: {
    flex: 1,
    fontFamily: fonts.medium,
    fontSize: 14.5,
    color: colors.text,
    minHeight: 42,
    paddingRight: 8,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 15,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
  },

  unsupportedBox: {
    marginTop: 12,
    backgroundColor: colors.amberSoft,
    borderRadius: 18,
    padding: 14,
    borderWidth: 1,
    borderColor: '#F0D39A',
  },
  unsupportedTitle: { fontFamily: fonts.bold, fontSize: 13.5, color: '#7A4D0D' },
  unsupportedText: { ...type.caption, color: '#7A4D0D', marginTop: 3, lineHeight: 18 },
  unsupportedHint: { ...type.caption, color: '#8A6420', marginTop: 6, fontSize: 11.5 },

  modalFieldLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, marginBottom: 8 },
  modalChips: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  modalChip: {
    backgroundColor: colors.background,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 8,
    margin: 4,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
  },
  modalChipActive: { backgroundColor: colors.green, borderColor: colors.green },
  modalChipText: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.forest },
});
