import React from 'react';
import { View, Text, ScrollView, Image, StyleSheet, useWindowDimensions } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ScreenHeader';
import StatusBadge from '../components/StatusBadge';
import SectionHeader from '../components/SectionHeader';
import AerialStressMap from '../components/AerialStressMap';
import DroneImageAnalysis from '../components/DroneImageAnalysis';
import RegionalMonitoring from '../components/RegionalMonitoring';
import PrimaryButton from '../components/PrimaryButton';
import PressableScale from '../components/PressableScale';
import DemoNotice from '../components/DemoNotice';
import BottomNav from '../components/BottomNav';
import FadeInView from '../components/FadeInView';
import useStatusBar from '../utils/useStatusBar';
import { colors } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { shadow } from '../theme/spacing';
import { demoPlantation, aerialSummary, images } from '../data/mockData';

const featureTiles = [
  {
    mode: 'disease',
    title: 'Disease Detection',
    icon: 'medkit-outline',
    image: images.budRot,
    bullets: [
      'Coconut disease identification',
      'WCLWD support in the proposed research',
      'Bud Rot severity assessment',
    ],
    cta: 'Open disease assessment',
  },
  {
    mode: 'pest',
    title: 'Pest Infestation Detection',
    icon: 'bug-outline',
    image: images.caterpillar,
    bullets: ['Coconut Caterpillar', 'Coconut Whitefly', 'Coconut Mite'],
    cta: 'Open pest assessment',
  },
];

export default function PlantHealthScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();
  useStatusBar('light');

  const mapWidth = width - 40 - 32;
  const { counts } = aerialSummary;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}>
        {/* A. Header */}
        <ScreenHeader
          overline="COMPONENT 01 · PLANT HEALTH"
          title="Plant Health Intelligence"
          subtitle="Monitor. Detect. Protect."
          onBack={() => navigation.goBack()}
          right={<StatusBadge label="Demo Available" tone="dark" />}
        />

        {/* B. Summary */}
        <FadeInView style={[styles.pad, { marginTop: -4 }]} delay={80}>
          <View style={styles.summary}>
            <View style={styles.summaryHead}>
              <View style={styles.estateIcon}>
                <Ionicons name="business-outline" size={22} color={colors.green} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.estateName}>{demoPlantation.name}</Text>
                <Text style={styles.estateSub}>{demoPlantation.region}</Text>
              </View>
              <StatusBadge label="Simulated" tone="gold" icon="flask-outline" size="sm" />
            </View>

            <View style={styles.monitorRow}>
              <View style={styles.liveDot} />
              <Text style={styles.monitorText}>{demoPlantation.monitoringStatus}</Text>
            </View>

            <View style={styles.statsRow}>
              <Stat value={String(demoPlantation.hotspots)} label="Sample stress hotspots" color="#E2574A" />
              <View style={styles.statDivider} />
              <Stat value="12 ha" label="Sample block area" />
              <View style={styles.statDivider} />
              <Stat value="≈1.8k" label="Sample palms" />
            </View>

            <View style={styles.surveyRow}>
              <Ionicons name="airplane-outline" size={16} color={colors.textSecondary} />
              <Text style={styles.surveyText}>{demoPlantation.lastSurvey}</Text>
            </View>
            <Text style={styles.surveyNote}>{demoPlantation.surveyDate}</Text>
          </View>
        </FadeInView>

        {/* C. Aerial visualization */}
        <View style={[styles.pad, { marginTop: 30 }]}>
          <SectionHeader
            title="Aerial Stress Monitoring"
            subtitle="Visualize potential plantation stress and prioritize areas for field inspection."
          />
          <View style={styles.mapCard}>
            <AerialStressMap width={mapWidth} />
            <View style={styles.countRow}>
              {counts.map((n, i) => (
                <View key={i} style={styles.countItem}>
                  <Text style={[styles.countNum, { color: i === 0 ? colors.green : i === 1 ? '#C98A1E' : '#D4493B' }]}>{n}</Text>
                  <Text style={styles.countLabel}>{['Healthy', 'Potential', 'Inspect'][i]}</Text>
                </View>
              ))}
            </View>
            <Text style={styles.mapNote}>Simulated visualization of sample palm cells. No satellite or drone service is connected.</Text>
          </View>
        </View>

        {/* Drone image analysis */}
        <View style={[styles.pad, { marginTop: 30 }]}>
          <SectionHeader
            title="Drone Image Analysis"
            subtitle="Explore coconut plantation health using aerial imagery."
          />
          <DroneImageAnalysis width={mapWidth} />
        </View>

        {/* D. Regional monitoring */}
        <View style={[styles.pad, { marginTop: 30 }]}>
          <SectionHeader title="Regional Monitoring" />
          <RegionalMonitoring />
        </View>

        {/* E. Disease & pest features */}
        <View style={[styles.pad, { marginTop: 30 }]}>
          <SectionHeader title="Disease & Pest Features" subtitle="Choose a path to the demo health assessment" />
          {featureTiles.map((t) => (
            <PressableScale
              key={t.mode}
              style={styles.tile}
              scaleTo={0.98}
              onPress={() => navigation.navigate('DiagnosticScan', { mode: t.mode, stamp: Date.now() })}
            >
              <View style={styles.tileImageWrap}>
                <Image source={t.image} style={styles.tileImage} resizeMode="cover" />
                <LinearGradient colors={['rgba(11,42,34,0.05)', 'rgba(11,42,34,0.75)']} style={StyleSheet.absoluteFill} />
                <View style={styles.tileIcon}>
                  <Ionicons name={t.icon} size={22} color="#fff" />
                </View>
                <Text style={styles.tileTitle}>{t.title}</Text>
              </View>
              <View style={styles.tileBody}>
                {t.bullets.map((b) => (
                  <View key={b} style={styles.bulletRow}>
                    <View style={styles.bulletDot} />
                    <Text style={styles.bulletText}>{b}</Text>
                  </View>
                ))}
                <View style={styles.tileCta}>
                  <Text style={styles.tileCtaText}>{t.cta}</Text>
                  <Ionicons name="arrow-forward" size={16} color={colors.green} />
                </View>
              </View>
            </PressableScale>
          ))}
          <DemoNotice
            tone="mint"
            icon="information-circle-outline"
            title={null}
            message="Severity classification is proposed specifically for Bud Rot. Other diseases and pests are identified without a severity score."
          />
        </View>

        {/* F. Primary action */}
        <View style={[styles.pad, { marginTop: 26 }]}>
          <PrimaryButton
            label="Start Health Assessment"
            icon="scan"
            onPress={() => navigation.navigate('DiagnosticScan', { stamp: Date.now() })}
          />
        </View>
      </ScrollView>

      <BottomNav active="plant" />
    </View>
  );
}

function Stat({ value, label, color }) {
  return (
    <View style={styles.stat}>
      <Text style={[styles.statValue, color && { color }]}>{value}</Text>
      <Text style={styles.statLabel}>{label}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20 },

  summary: { backgroundColor: colors.white, borderRadius: 26, padding: 18, marginTop: 20, ...shadow.lifted },
  summaryHead: { flexDirection: 'row', alignItems: 'center' },
  estateIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  estateName: { ...type.h3, color: colors.text },
  estateSub: { ...type.caption, color: colors.textSecondary, marginTop: 2, paddingRight: 6 },
  monitorRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14, backgroundColor: colors.mint, alignSelf: 'flex-start', borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  liveDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.greenSoft, marginRight: 8 },
  monitorText: { ...type.caption, fontFamily: fonts.bold, color: colors.forest },
  statsRow: { flexDirection: 'row', alignItems: 'center', marginTop: 18, paddingVertical: 14, borderTopWidth: 1, borderBottomWidth: 1, borderColor: colors.border },
  stat: { flex: 1, alignItems: 'center' },
  statValue: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.forest, letterSpacing: -0.5 },
  statLabel: { ...type.caption, color: colors.textSecondary, textAlign: 'center', fontSize: 11, marginTop: 2 },
  statDivider: { width: 1, height: 34, backgroundColor: colors.border },
  surveyRow: { flexDirection: 'row', alignItems: 'center', marginTop: 14 },
  surveyText: { ...type.caption, fontFamily: fonts.semibold, color: colors.text, marginLeft: 8, flex: 1 },
  surveyNote: { ...type.caption, color: colors.textMuted, marginTop: 3, marginLeft: 24, fontSize: 11 },

  mapCard: { backgroundColor: colors.white, borderRadius: 26, padding: 16, ...shadow.soft },
  countRow: { flexDirection: 'row', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border },
  countItem: { flex: 1, alignItems: 'center' },
  countNum: { fontFamily: fonts.extrabold, fontSize: 20 },
  countLabel: { ...type.caption, color: colors.textSecondary, fontSize: 11 },
  mapNote: { ...type.caption, color: colors.textMuted, textAlign: 'center', marginTop: 12, fontSize: 11 },

  regionCard: { backgroundColor: colors.white, borderRadius: 22, paddingHorizontal: 16, ...shadow.soft },
  regionRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14 },
  regionBorder: { borderTopWidth: 1, borderTopColor: colors.border },
  regionIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  regionName: { ...type.bodyStrong, color: colors.text },
  regionNote: { ...type.caption, color: colors.textSecondary },
  regionFoot: { ...type.caption, color: colors.textMuted, marginTop: 10, marginLeft: 4, fontSize: 11 },

  tile: { backgroundColor: colors.white, borderRadius: 26, overflow: 'hidden', marginBottom: 16, ...shadow.soft },
  tileImageWrap: { height: 130, justifyContent: 'flex-end', padding: 16 },
  tileImage: { ...StyleSheet.absoluteFillObject, width: '100%', height: '100%' },
  tileIcon: { position: 'absolute', top: 14, left: 16, width: 40, height: 40, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.2)', alignItems: 'center', justifyContent: 'center' },
  tileTitle: { ...type.h2, color: '#fff' },
  tileBody: { padding: 18 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 4 },
  bulletDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: colors.gold, marginRight: 10 },
  bulletText: { ...type.bodyStrong, color: colors.text, flex: 1 },
  tileCta: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: colors.border },
  tileCtaText: { ...type.label, color: colors.green, fontSize: 14 },
});
