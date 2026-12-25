import React, { useCallback, useEffect, useState } from 'react';
import { View, Text, ScrollView, StyleSheet, BackHandler } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBadge from '../../components/StatusBadge';
import PrimaryButton from '../../components/PrimaryButton';
import PressableScale from '../../components/PressableScale';
import DemoNotice from '../../components/DemoNotice';
import InfoModal from '../../components/InfoModal';
import FadeInView from '../../components/FadeInView';
import BottomNav from '../../components/BottomNav';
import SeedlingIllustration from '../../components/seedlens/SeedlingIllustration';
import SeedlingQRScanner from '../../components/seedlens/SeedlingQRScanner';
import SeedlingAnalysisOverlay from '../../components/seedlens/SeedlingAnalysisOverlay';
import useStatusBar from '../../utils/useStatusBar';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import { SEEDLENS_SCENARIOS, SEEDLENS_STRINGS } from '../../data/seedLensDemoData';
import { buildSeedLensRecord } from '../../utils/seedLensHelpers';

export default function SeedLensHomeScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const [scannerOpen, setScannerOpen] = useState(false);
  const [stationModal, setStationModal] = useState(false);
  const [runningScenario, setRunningScenario] = useState(null);
  const [selectedAction, setSelectedAction] = useState('scan');

  useEffect(() => {
    if (!runningScenario) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [runningScenario]);

  const handleQuickScenario = (scenario) => {
    setRunningScenario(scenario);
  };

  const handleAnalysisDone = useCallback(() => {
    if (!runningScenario) return;
    const sc = runningScenario;
    setRunningScenario(null);
    const record = buildSeedLensRecord(sc.id);
    navigation.navigate('SeedlingResults', { record, scenarioId: sc.id });
  }, [navigation, runningScenario]);

  const handlePassportScanned = (record) => {
    setScannerOpen(false);
    navigation.navigate('SeedlingPassport', { record, readOnlyBuyer: true });
  };

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}>
        <ScreenHeader
          overline="COMPONENT 03 · SEEDLING INTELLIGENCE"
          title="SeedLens"
          subtitle="Smarter Seedling Selection"
          onBack={() => navigation.goBack()}
          right={<StatusBadge label="Demo Available" tone="dark" />}
        />

        <View style={styles.pad}>
          {/* Compact Hero Card */}
          <FadeInView>
            <View style={styles.heroCard}>
              <View style={styles.heroTop}>
                <SeedlingIllustration
                  view="front"
                  variant="gradeA"
                  width={126}
                  height={118}
                  showBadge={false}
                  style={styles.heroIllus}
                />
                <View style={{ flex: 1, marginLeft: 14 }}>
                  <StatusBadge label="Coconut Nursery Demo" tone="success" size="sm" />
                  <Text style={styles.heroTitle}>Choose Better Coconut Seedlings</Text>
                  <Text style={styles.heroDesc}>
                    Explore seedling quality, variety and important growth measurements before planting.
                  </Text>
                </View>
              </View>

              <PrimaryButton
                label="Start New Scan"
                icon="scan"
                onPress={() => navigation.navigate('SeedlingScan', { resetStamp: Date.now() })}
                style={{ marginTop: 16 }}
              />
            </View>
          </FadeInView>

          {/* Two Main Actions — equal-width side-by-side cards with smart green selection */}
          <FadeInView delay={70} style={{ marginTop: 18 }}>
            <View style={styles.actionsRow}>
              <PressableScale
                scaleTo={0.97}
                style={[styles.actionTile, selectedAction === 'scan' && styles.actionTileActive]}
                onPress={() => {
                  setSelectedAction('scan');
                  navigation.navigate('SeedlingScan', { resetStamp: Date.now() });
                }}
              >
                <View style={styles.actionTopRow}>
                  <View style={[styles.actionIcon, selectedAction === 'scan' ? styles.actionIconActive : { backgroundColor: colors.mint }]}>
                    <Ionicons
                      name="camera-outline"
                      size={23}
                      color={selectedAction === 'scan' ? '#fff' : colors.green}
                    />
                  </View>
                  {selectedAction === 'scan' ? (
                    <View style={styles.actionDot}>
                      <Ionicons name="checkmark" size={12} color={colors.forest} />
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.actionTitle, selectedAction === 'scan' && { color: '#fff' }]}>
                  Scan a Seedling
                </Text>
                <Text style={[styles.actionSub, selectedAction === 'scan' && { color: 'rgba(255,255,255,0.8)' }]}>
                  Add photos and check seedling quality.
                </Text>
              </PressableScale>

              <PressableScale
                scaleTo={0.97}
                style={[styles.actionTile, { marginLeft: 12 }, selectedAction === 'qr' && styles.actionTileActive]}
                onPress={() => {
                  setSelectedAction('qr');
                  setScannerOpen(true);
                }}
              >
                <View style={styles.actionTopRow}>
                  <View style={[styles.actionIcon, selectedAction === 'qr' ? styles.actionIconActive : { backgroundColor: colors.mint }]}>
                    <Ionicons
                      name="qr-code-outline"
                      size={23}
                      color={selectedAction === 'qr' ? '#fff' : colors.green}
                    />
                  </View>
                  {selectedAction === 'qr' ? (
                    <View style={styles.actionDot}>
                      <Ionicons name="checkmark" size={12} color={colors.forest} />
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.actionTitle, selectedAction === 'qr' && { color: '#fff' }]}>
                  Scan Seedling Passport
                </Text>
                <Text style={[styles.actionSub, selectedAction === 'qr' && { color: 'rgba(255,255,255,0.8)' }]}>
                  Check a seedling's recorded details.
                </Text>
              </PressableScale>
            </View>
          </FadeInView>

          {/* Quick Demo Scenarios */}
          <FadeInView delay={130} style={{ marginTop: 26 }}>
            <Text style={styles.sectionTitle}>Try a Demo Example</Text>
            <Text style={styles.sectionSub}>
              Load a predefined coconut seedling scenario to walk through grading, uncertainty and quality checks.
            </Text>

            {SEEDLENS_SCENARIOS.map((sc) => (
              <PressableScale
                key={sc.id}
                scaleTo={0.98}
                style={styles.scenarioCard}
                onPress={() => handleQuickScenario(sc)}
              >
                <View style={[styles.scenarioIcon, { backgroundColor: sc.tint }]}>
                  <Ionicons name={sc.icon} size={22} color={sc.accent} />
                </View>
                <View style={{ flex: 1, marginHorizontal: 12 }}>
                  <View style={styles.scenarioTop}>
                    <Text style={styles.scenarioTitle}>{sc.cardTitle}</Text>
                    <Text style={[styles.scenarioTag, { color: sc.accent }]}>{sc.tag}</Text>
                  </View>
                  <Text style={styles.scenarioSub}>{sc.cardSubtitle}</Text>
                </View>
                <View style={styles.arrowCircle}>
                  <Ionicons name="arrow-forward" size={15} color={colors.forest} />
                </View>
              </PressableScale>
            ))}
          </FadeInView>

          {/* Future Scanning Station Option */}
          <FadeInView delay={180} style={{ marginTop: 14 }}>
            <PressableScale scaleTo={0.98} style={styles.stationCard} onPress={() => setStationModal(true)}>
              <View style={styles.stationIcon}>
                <Ionicons name="hardware-chip-outline" size={20} color={colors.textSecondary} />
              </View>
              <View style={{ flex: 1, marginHorizontal: 12 }}>
                <Text style={styles.stationTitle}>Scanning Station</Text>
                <Text style={styles.stationSub}>Automated turntable capture hardware</Text>
              </View>
              <StatusBadge label="Coming Soon" tone="neutral" size="sm" dot={false} />
            </PressableScale>
          </FadeInView>

          <DemoNotice
            style={{ marginTop: 18 }}
            tone="mint"
            icon="leaf-outline"
            title="Demonstration prototype"
            message="All seedling measurements, grades and variety confidences are predefined sample values using schematic coconut seedling illustrations pending CRI validation."
          />
        </View>
      </ScrollView>

      {!runningScenario ? <BottomNav active="none" /> : null}

      {/* In-screen QR Scanner Modal */}
      <SeedlingQRScanner
        visible={scannerOpen}
        onClose={() => setScannerOpen(false)}
        onPassportScanned={handlePassportScanned}
      />

      {/* Simulated 6-stage Analysis Overlay */}
      {runningScenario ? (
        <SeedlingAnalysisOverlay
          stopAtStage={runningScenario.analysisStopsAt}
          onDone={handleAnalysisDone}
        />
      ) : null}

      {/* Future Scanning Station Modal */}
      <InfoModal
        visible={stationModal}
        onClose={() => setStationModal(false)}
        icon="hardware-chip-outline"
        badge="Coming Soon"
        badgeTone="amber"
        title="Scanning Station"
        message={SEEDLENS_STRINGS.en.stationNotice}
        actionLabel="Got it"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 20 },

  heroCard: {
    backgroundColor: colors.white,
    borderRadius: 26,
    padding: 18,
    ...shadow.lifted,
  },
  heroTop: { flexDirection: 'row', alignItems: 'center' },
  heroIllus: { borderRadius: 18, borderWidth: 1, borderColor: colors.mintDeep },
  heroTitle: { ...type.h2, fontSize: 18.5, lineHeight: 24, color: colors.forest, marginTop: 8 },
  heroDesc: { ...type.caption, color: colors.textSecondary, marginTop: 5, lineHeight: 18 },

  actionsRow: { flexDirection: 'row' },
  actionTile: {
    flex: 1,
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 15,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    ...shadow.soft,
  },
  actionTileActive: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  actionTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  actionIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconActive: {
    backgroundColor: 'rgba(255,255,255,0.16)',
  },
  actionDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionTitle: { ...type.h3, fontSize: 14.5, lineHeight: 20, color: colors.text },
  actionSub: { ...type.caption, color: colors.textSecondary, marginTop: 4, lineHeight: 17 },

  sectionTitle: { ...type.h2, fontSize: 19, color: colors.text },
  sectionSub: { ...type.caption, color: colors.textSecondary, marginTop: 3, marginBottom: 14 },

  scenarioCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 13,
    marginBottom: 10,
    ...shadow.soft,
  },
  scenarioIcon: { width: 44, height: 44, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  scenarioTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap' },
  scenarioTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.text },
  scenarioTag: { fontFamily: fonts.bold, fontSize: 10.5 },
  scenarioSub: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  arrowCircle: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },

  stationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F4F0',
    borderRadius: 20,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stationIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  stationTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.textSecondary },
  stationSub: { ...type.caption, fontSize: 11.5, color: colors.textMuted, marginTop: 1 },
});
