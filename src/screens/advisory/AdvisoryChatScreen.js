import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, ScrollView, Pressable, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import InfoModal from '../../components/InfoModal';
import CocoGuideAvatar from '../../components/advisory/CocoGuideAvatar';
import SufficiencyIndicator from '../../components/advisory/SufficiencyIndicator';
import ChatBubble, { TypingBubble } from '../../components/advisory/ChatBubble';
import ClarificationOptions from '../../components/advisory/ClarificationOptions';
import AdvisoryAnswerCard from '../../components/advisory/AdvisoryAnswerCard';
import useStatusBar from '../../utils/useStatusBar';
import { colors, gradients } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import {
  ADVISORY_SCENARIOS,
  ADVISORY_STRINGS,
  RISK_CONFIG,
  getAdvisoryScenario,
} from '../../data/advisoryDemoData';
import {
  evaluateScenarioProgress,
  formatLocalTimestamp,
  getSessionFarmContext,
} from '../../utils/advisoryDemoHelpers';

export default function AdvisoryChatScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const scenario = getAdvisoryScenario(route.params?.scenarioId) || ADVISORY_SCENARIOS[0];
  const farmContext = route.params?.farmContext || getSessionFarmContext();
  const displayQuestion = route.params?.customQuestion || scenario.initialQuestion;
  const strings = ADVISORY_STRINGS.en;

  const scrollRef = useRef(null);
  const timerRef = useRef(null);

  const [messages, setMessages] = useState([]);
  const [answers, setAnswers] = useState([]);
  const [typing, setTyping] = useState(true);
  const [currentQIndex, setCurrentQIndex] = useState(-1); // -1 before Q1 appears
  const [finalDecision, setFinalDecision] = useState(null);

  const [scoreModal, setScoreModal] = useState(false);
  const [sourceModal, setSourceModal] = useState(false);

  const progress = useMemo(() => evaluateScenarioProgress(scenario, answers), [scenario, answers]);

  // Reset & play opening sequence when scenario starts or restarts.
  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);

    setAnswers([]);
    setFinalDecision(null);
    setCurrentQIndex(-1);
    setMessages([{ id: 'init-user', sender: 'user', text: displayQuestion }]);
    setTyping(true);

    timerRef.current = setTimeout(() => {
      const firstQ = scenario.questions[0];
      setTyping(false);
      setMessages([
        { id: 'init-user', sender: 'user', text: displayQuestion },
        { id: 'init-bot', sender: 'assistant', text: scenario.introReply },
        {
          id: `q-${firstQ.id}`,
          sender: 'assistant',
          label: `Question 1 of ${Math.min(3, scenario.questions.length)}`,
          text: firstQ.text,
        },
      ]);
      setCurrentQIndex(0);
    }, 520);

    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [scenario, displayQuestion, route.params?.stamp]);

  // Auto-scroll to latest message smoothly.
  useEffect(() => {
    const t = setTimeout(() => {
      scrollRef.current?.scrollToEnd({ animated: true });
    }, 80);
    return () => clearTimeout(t);
  }, [messages, typing, finalDecision, currentQIndex]);

  const handleSelectOption = (optionValue) => {
    if (typing || finalDecision || currentQIndex < 0) return;

    const currentQ = scenario.questions[currentQIndex];
    if (!currentQ) return;

    const nextAnswers = [
      ...answers,
      { questionId: currentQ.id, label: currentQ.detailLabel, value: optionValue },
    ];

    setAnswers(nextAnswers);
    setMessages((prev) => [
      ...prev,
      { id: `ans-${currentQ.id}-${Date.now()}`, sender: 'user', text: optionValue },
    ]);
    setCurrentQIndex(-1);
    setTyping(true);

    const nextEval = evaluateScenarioProgress(scenario, nextAnswers);

    timerRef.current = setTimeout(() => {
      setTyping(false);

      if (nextEval.status === 'clarify') {
        const nextIdx = nextAnswers.length;
        const nextQ = scenario.questions[nextIdx];
        setMessages((prev) => [
          ...prev,
          {
            id: `q-${nextQ.id}`,
            sender: 'assistant',
            label: `Question ${nextIdx + 1} of ${Math.min(3, scenario.questions.length)}`,
            text: nextQ.text,
          },
        ]);
        setCurrentQIndex(nextIdx);
      } else {
        setFinalDecision(nextEval);
      }
    }, 480);
  };

  const handleOpenReferral = () => {
    if (!finalDecision) return;
    const riskCfg = RISK_CONFIG[finalDecision.riskLevel] || RISK_CONFIG.medium;
    const answeredAge = answers.find((a) => a.questionId === 'palm-age');
    const resolvedContext = {
      ...farmContext,
      palmAge:
        answeredAge && answeredAge.value !== "I don't know"
          ? answeredAge.value
          : farmContext.palmAge,
    };

    const referral = {
      referenceId: scenario.refCode,
      timestamp: formatLocalTimestamp(),
      question: displayQuestion,
      farmContext: resolvedContext,
      collectedAnswers: [
        { label: 'Reported symptom', value: scenario.cardTitle },
        ...answers.map((a) => ({ label: a.label, value: a.value })),
      ],
      riskLevel: finalDecision.riskLevel,
      riskLabel: riskCfg.label,
      score: finalDecision.score,
      threshold: finalDecision.threshold,
      concernsConsidered: finalDecision.outcome.concernsConsidered,
      referralReason: finalDecision.outcome.referralReason,
      headline: 'Expert Assistance Recommended',
      subtitle:
        finalDecision.riskLevel === 'high'
          ? 'High-risk symptoms require professional confirmation before taking specialist action.'
          : 'Important information is still missing or requires field verification by an officer.',
    };

    navigation.navigate('AdvisoryReferral', { referral });
  };

  const handleAskAnother = () => {
    navigation.popTo('AdvisoryHome');
  };

  const activeQuestion =
    !typing && !finalDecision && currentQIndex >= 0 ? scenario.questions[currentQIndex] : null;

  return (
    <View style={styles.root}>
      {/* Compact Chat Header */}
      <LinearGradient
        colors={gradients.splash}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={[styles.header, { paddingTop: insets.top + 8 }]}
      >
        <Pressable onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={8} accessibilityLabel="Go back">
          <Ionicons name="chevron-back" size={22} color="#fff" />
        </Pressable>

        <CocoGuideAvatar size={38} variant="light" style={{ marginLeft: 10 }} />

        <View style={{ flex: 1, marginLeft: 10 }}>
          <Text style={styles.headerTitle}>{strings.assistantName}</Text>
          <Text style={styles.headerSub}>Agricultural Advisory · Demo</Text>
        </View>

        <Pressable onPress={handleAskAnother} style={styles.newBtn} hitSlop={8}>
          <Ionicons name="add" size={16} color="#fff" />
          <Text style={styles.newBtnText}>New</Text>
        </Pressable>
      </LinearGradient>

      {/* Subtle persistent safety label */}
      <View style={styles.safetyBar}>
        <Ionicons name="flask-outline" size={13} color="#8A6420" />
        <Text style={styles.safetyText}>{strings.demoSafetyBanner}</Text>
      </View>

      {/* Top Sufficiency & Risk Panel */}
      <SufficiencyIndicator
        knownCount={progress.knownCount}
        totalDetails={progress.totalDetails}
        score={finalDecision ? finalDecision.score : progress.score}
        threshold={finalDecision ? finalDecision.threshold : progress.threshold}
        riskLevel={finalDecision ? finalDecision.riskLevel : progress.riskLevel}
        onInfoPress={() => setScoreModal(true)}
      />

      {/* Chat Conversation */}
      <ScrollView
        ref={scrollRef}
        style={{ flex: 1 }}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={[
          styles.chatContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 28 },
        ]}
      >
        {messages.map((m) => (
          <ChatBubble key={m.id} sender={m.sender} text={m.text} label={m.label} />
        ))}

        {typing ? <TypingBubble /> : null}

        {activeQuestion ? (
          <ClarificationOptions
            questionIndex={currentQIndex}
            maxQuestions={Math.min(3, scenario.questions.length)}
            options={activeQuestion.options}
            onSelect={handleSelectOption}
          />
        ) : null}

        {finalDecision ? (
          <AdvisoryAnswerCard
            decision={finalDecision.status}
            outcome={finalDecision.outcome}
            score={finalDecision.score}
            threshold={finalDecision.threshold}
            riskLevel={finalDecision.riskLevel}
            riskNote={scenario.riskNote}
            onViewSource={() => setSourceModal(true)}
            onViewReferral={handleOpenReferral}
            onAskAnother={handleAskAnother}
          />
        ) : null}
      </ScrollView>

      {/* Bottom gentle prompt bar while waiting for farmer tap */}
      {activeQuestion ? (
        <View style={[styles.footerHint, { paddingBottom: Math.max(insets.bottom, 10) }]}>
          <Ionicons name="hand-left-outline" size={15} color={colors.green} />
          <Text style={styles.footerHintText}>Choose one of the options above to continue</Text>
        </View>
      ) : null}

      {/* Score explanation modal */}
      <InfoModal
        visible={scoreModal}
        onClose={() => setScoreModal(false)}
        icon="analytics-outline"
        badge="Simulated Research Concept"
        badgeTone="gold"
        title="Information Sufficiency Score"
        message={strings.scoreExplanation}
        actionLabel="Got it"
      />

      {/* Source Verification Pending modal */}
      <InfoModal
        visible={sourceModal}
        onClose={() => setSourceModal(false)}
        icon="document-text-outline"
        badge="Verification Pending"
        badgeTone="amber"
        title={strings.sourcePendingTitle}
        message={strings.sourcePendingModal}
        footnote="No fictional CRI document titles or page numbers are shown in this prototype."
        actionLabel="Close"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },

  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingBottom: 14,
  },
  backBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.14)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: { fontFamily: fonts.extrabold, fontSize: 17, color: '#fff' },
  headerSub: { ...type.caption, fontSize: 11.5, color: 'rgba(255,255,255,0.75)' },
  newBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.16)',
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
  },
  newBtnText: { fontFamily: fonts.bold, fontSize: 12, color: '#fff', marginLeft: 3 },

  safetyBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.goldSoft,
    paddingVertical: 5,
    paddingHorizontal: 12,
  },
  safetyText: { fontFamily: fonts.bold, fontSize: 11, color: '#6E4F17', marginLeft: 6 },

  chatContent: { paddingHorizontal: 16, paddingTop: 16 },

  footerHint: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    paddingTop: 10,
    paddingHorizontal: 16,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  footerHintText: { ...type.caption, fontFamily: fonts.semibold, color: colors.textSecondary, marginLeft: 7 },
});
