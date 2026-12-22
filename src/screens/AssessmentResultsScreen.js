import React from 'react';
import { View, Text, ScrollView, Image, StyleSheet } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ScreenHeader';
import StatusBadge from '../components/StatusBadge';
import PrimaryButton from '../components/PrimaryButton';
import DemoNotice from '../components/DemoNotice';
import SectionHeader from '../components/SectionHeader';
import FadeInView from '../components/FadeInView';
import { FrondSvg } from '../components/PalmLogo';
import useStatusBar from '../utils/useStatusBar';
import { colors, gradients } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { shadow } from '../theme/spacing';
import { statusPalette } from '../utils/demoHelpers';
import { getCase, budRotSeverity, nextSteps, symptomOptions, sampleCases } from '../data/mockData';

export default function AssessmentResultsScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const item = getCase(route.params?.caseId) || sampleCases[0];
  const reported = (route.params?.symptoms || [])
    .map((id) => symptomOptions.find((s) => s.id === id))
    .filter(Boolean);
  const palette = statusPalette[item.statusLevel] || statusPalette.attention;

  // Severity is only ever shown for the Bud Rot sample case.
  const showSeverity = item.id === 'bud-rot' && item.hasSeverity;
  const guidanceSteps = item.guidance || nextSteps;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 30 }}>
        {/* A. Header */}
        <ScreenHeader
          title="Assessment Results"
          onBack={() => navigation.goBack()}
          right={<StatusBadge label="Simulated Demo Result" tone="gold" icon="flask-outline" />}
          compact
        />

        <View style={styles.pad}>
          {/* B. Result card */}
          <FadeInView>
            <View style={styles.resultCard}>
              <View style={styles.imageWrap}>
                <Image source={item.image} style={styles.image} resizeMode="cover" />
                <LinearGradient colors={['rgba(11,42,34,0.0)', 'rgba(11,42,34,0.65)']} style={styles.imageShade} />
                <View style={styles.sampleTag}>
                  <Ionicons name="images-outline" size={13} color="#fff" />
                  <Text style={styles.sampleTagText}>Sample image</Text>
                </View>
              </View>

              <View style={styles.resultBody}>
                <Text style={styles.category}>{item.category.toUpperCase()}</Text>
                <Text style={styles.resultName}>{item.name}</Text>

                <View style={[styles.statusBox, { backgroundColor: palette.bg }]}>
                  <View style={[styles.statusIcon, { backgroundColor: palette.dot }]}>
                    <Ionicons name={item.statusLevel === 'inspect' ? 'alert' : 'eye'} size={16} color="#fff" />
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={[styles.statusLabel, { color: palette.fg }]}>{item.statusLabel}</Text>
                    <Text style={styles.statusSub}>Simulated indicator for this sample case</Text>
                  </View>
                </View>

                <Text style={styles.description}>{item.description}</Text>

                {reported.length ? (
                  <View style={{ marginTop: 14 }}>
                    <Text style={styles.reportedTitle}>Reported observations</Text>
                    <View style={styles.reportedWrap}>
                      {reported.map((s) => (
                        <View key={s.id} style={styles.reportedChip}>
                          <Ionicons name={s.icon} size={13} color={colors.green} />
                          <Text style={styles.reportedText}>{s.label}</Text>
                        </View>
                      ))}
                    </View>
                  </View>
                ) : null}
              </View>
            </View>
          </FadeInView>

          {/* C. Severity (Bud Rot only) */}
          {showSeverity ? (
            <FadeInView delay={120} style={{ marginTop: 22 }}>
              <View style={styles.card}>
                <View style={styles.cardHead}>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.cardTitle}>Severity Assessment</Text>
                    <Text style={styles.cardSub}>{budRotSeverity.title}</Text>
                  </View>
                  <StatusBadge label="Simulated" tone="gold" size="sm" icon="flask-outline" />
                </View>

                <View style={styles.stageRow}>
                  {budRotSeverity.stages.map((s, i) => {
                    const active = i === budRotSeverity.activeIndex;
                    return (
                      <View key={s} style={styles.stageItem}>
                        <View style={[styles.stageBar, active && styles.stageBarActive, { opacity: active ? 1 : 0.5 }]} />
                        <Text style={[styles.stageLabel, active && styles.stageLabelActive]}>{s}</Text>
                      </View>
                    );
                  })}
                </View>

                <View style={styles.severityBadge}>
                  <Ionicons name="pulse" size={18} color={colors.green} />
                  <Text style={styles.severityText}>{budRotSeverity.activeLabel}</Text>
                </View>
                <Text style={styles.severityExplain}>{budRotSeverity.explanation}</Text>
              </View>
            </FadeInView>
          ) : (
            <FadeInView delay={120} style={{ marginTop: 22 }}>
              <DemoNotice
                tone="mint"
                icon="information-circle-outline"
                title="No severity score for this case"
                message="Severity classification is proposed specifically for Bud Rot. This sample case is shown without a severity rating."
              />
            </FadeInView>
          )}

          {/* D. Observed indicators */}
          <FadeInView delay={200} style={{ marginTop: 28 }}>
            <SectionHeader title="Observed Indicators" subtitle="Sample visual characteristics for this demo case" />
            <View style={styles.card}>
              {item.indicators.map((t, i) => (
                <View key={t} style={[styles.indRow, i > 0 && styles.indBorder]}>
                  <View style={styles.indNum}>
                    <Text style={styles.indNumText}>{i + 1}</Text>
                  </View>
                  <Text style={styles.indText}>{t}</Text>
                </View>
              ))}
            </View>
          </FadeInView>

          {/* E. Next steps */}
          <FadeInView delay={280} style={{ marginTop: 28 }}>
            <LinearGradient colors={gradients.splash} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.stepsPanel}>
              <FrondSvg size={220} opacity={0.09} rotate={20} mirror style={styles.stepsFrond} />
              <Text style={styles.stepsOver}>GENERAL GUIDANCE</Text>
              <Text style={styles.stepsTitle}>Suggested Next Steps</Text>
              {guidanceSteps.map((s) => (
                <View key={s.text} style={styles.stepRow}>
                  <View style={styles.stepIcon}>
                    <Ionicons name={s.icon} size={18} color={colors.gold} />
                  </View>
                  <Text style={styles.stepText}>{s.text}</Text>
                </View>
              ))}
              <Text style={styles.stepsFoot}>
                General guidance only. This prototype does not provide treatment, pesticide or fertilizer recommendations.
              </Text>
            </LinearGradient>
          </FadeInView>

          <DemoNotice
            style={{ marginTop: 22 }}
            title="Simulated result"
            message="This is a predefined sample outcome, not generated by a trained AI model, and should not be used for real farming decisions."
          />

          {/* F. Actions */}
          <View style={{ marginTop: 24 }}>
            <PrimaryButton
              label="Scan Another Sample"
              icon="scan"
              onPress={() => navigation.popTo('DiagnosticScan', { mode: item.mode, stamp: Date.now() })}
            />
            <PrimaryButton
              label="Back to Plant Health"
              icon="leaf-outline"
              iconRight={false}
              variant="secondary"
              style={{ marginTop: 12 }}
              onPress={() => navigation.popTo('PlantHealth')}
            />
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 22 },

  resultCard: { backgroundColor: colors.white, borderRadius: 28, overflow: 'hidden', ...shadow.lifted },
  imageWrap: { height: 230 },
  image: { width: '100%', height: '100%' },
  imageShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 100 },
  sampleTag: {
    position: 'absolute',
    left: 14,
    top: 14,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(8,32,26,0.65)',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 999,
  },
  sampleTagText: { fontFamily: fonts.bold, fontSize: 11, color: '#fff', marginLeft: 6 },
  resultBody: { padding: 20 },
  category: { ...type.overline, color: colors.green },
  resultName: { ...type.h1, fontSize: 24, lineHeight: 30, color: colors.text, marginTop: 6 },
  statusBox: { flexDirection: 'row', alignItems: 'center', borderRadius: 18, padding: 12, marginTop: 16 },
  statusIcon: { width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  statusLabel: { fontFamily: fonts.bold, fontSize: 14.5 },
  statusSub: { ...type.caption, color: colors.textSecondary, marginTop: 1 },
  description: { ...type.body, color: colors.textSecondary, marginTop: 16 },
  reportedTitle: { ...type.caption, fontFamily: fonts.bold, color: colors.text, marginBottom: 8 },
  reportedWrap: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -3 },
  reportedChip: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.mint, borderRadius: 999, paddingHorizontal: 11, paddingVertical: 6, margin: 3 },
  reportedText: { ...type.caption, fontFamily: fonts.semibold, color: colors.forest, marginLeft: 6 },

  card: { backgroundColor: colors.white, borderRadius: 24, padding: 18, ...shadow.soft },
  cardHead: { flexDirection: 'row', alignItems: 'flex-start' },
  cardTitle: { ...type.h3, color: colors.text },
  cardSub: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  stageRow: { flexDirection: 'row', marginTop: 20 },
  stageItem: { flex: 1, marginHorizontal: 3 },
  stageBar: { height: 8, borderRadius: 4, backgroundColor: colors.sage },
  stageBarActive: { backgroundColor: colors.green },
  stageLabel: { ...type.caption, color: colors.textMuted, marginTop: 8, textAlign: 'center' },
  stageLabelActive: { color: colors.forest, fontFamily: fonts.bold },
  severityBadge: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', backgroundColor: colors.mint, borderRadius: 14, paddingHorizontal: 14, paddingVertical: 10, marginTop: 16 },
  severityText: { fontFamily: fonts.bold, fontSize: 14, color: colors.forest, marginLeft: 8 },
  severityExplain: { ...type.caption, color: colors.textSecondary, marginTop: 12, lineHeight: 18 },

  indRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  indBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  indNum: { width: 28, height: 28, borderRadius: 14, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  indNumText: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.green },
  indText: { ...type.bodyStrong, color: colors.text, flex: 1 },

  stepsPanel: { borderRadius: 28, padding: 22, overflow: 'hidden' },
  stepsFrond: { position: 'absolute', right: -70, top: -40 },
  stepsOver: { ...type.overline, color: colors.gold },
  stepsTitle: { ...type.h2, color: '#fff', marginTop: 4, marginBottom: 10 },
  stepRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9 },
  stepIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: 'rgba(255,255,255,0.1)', alignItems: 'center', justifyContent: 'center', marginRight: 14 },
  stepText: { ...type.bodyStrong, color: 'rgba(255,255,255,0.92)', flex: 1 },
  stepsFoot: { ...type.caption, color: 'rgba(255,255,255,0.55)', marginTop: 14 },
});
