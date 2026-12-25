import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  ImageBackground,
  Pressable,
  StyleSheet,
  Animated,
  Easing,
  useWindowDimensions,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import PalmLogo from '../components/PalmLogo';
import ComponentCard from '../components/ComponentCard';
import SectionHeader from '../components/SectionHeader';
import StatusBadge from '../components/StatusBadge';
import PrimaryButton from '../components/PrimaryButton';
import PressableScale from '../components/PressableScale';
import InfoModal from '../components/InfoModal';
import BottomNav from '../components/BottomNav';
import FadeInView from '../components/FadeInView';
import CocoGuideAvatar from '../components/advisory/CocoGuideAvatar';
import useStatusBar from '../utils/useStatusBar';
import { getGreeting } from '../utils/demoHelpers';
import { colors, gradients } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { shadow } from '../theme/spacing';
import {
  components,
  images,
  demoPlantation,
  aerialGrid,
  aerialSummary,
  stressLegend,
} from '../data/mockData';

const sampleNotifications = [
  { id: 1, icon: 'scan-outline', title: 'Sample survey ready to review', body: 'Demonstration flight 14 — simulated overview.' },
  { id: 2, icon: 'alert-circle-outline', title: 'Sample hotspot flagged', body: 'Block A, north-east section (simulated).' },
  { id: 3, icon: 'sparkles-outline', title: 'All four demo modules ready', body: 'Plant Health, Nutrition, SeedLens and Advisory demos are available.' },
];

export default function HomeScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  const { height: windowHeight } = useWindowDimensions();
  const heroHeight = Math.max(465, Math.min(540, Math.round(windowHeight * 0.58)));
  useStatusBar('dark');

  const scrollRef = useRef(null);
  const solutionsY = useRef(0);
  const [modalComponent, setModalComponent] = useState(null);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileHint, setProfileHint] = useState(false);

  const scrollToSolutions = () => {
    scrollRef.current?.scrollTo({ y: Math.max(solutionsY.current - 16, 0), animated: true });
  };

  useEffect(() => {
    if (route.params?.scrollTo === 'solutions') {
      const t = setTimeout(scrollToSolutions, 250);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [route.params?.stamp]); // eslint-disable-line react-hooks/exhaustive-deps

  const openPlantHealth = () => navigation.navigate('PlantHealth');
  const openAdvisory = () => navigation.navigate('AdvisoryHome');
  const openComponent = (item) => {
    if (item.id === 'plant-health') {
      openPlantHealth();
    } else if (item.id === 'nutrition') {
      navigation.navigate('NutritionAssessment');
    } else if (item.id === 'seedlens') {
      navigation.navigate('SeedLensHome');
    } else if (item.id === 'advisor') {
      openAdvisory();
    } else {
      setModalComponent(item);
    }
  };

  return (
    <View style={styles.root}>
      <ScrollView
        ref={scrollRef}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingTop: insets.top + 12, paddingBottom: insets.bottom + 120 }}
      >
        {/* A. Header */}
        <FadeInView style={styles.pad}>
          <View style={styles.topRow}>
            <View style={styles.brandRow}>
              <View style={styles.brandMark}>
                <PalmLogo size={26} palm="#F3E6C9" accent="#D3AB68" />
              </View>
              <Text style={styles.brandText}>CocoPulse <Text style={{ color: colors.green }}>AI</Text></Text>
            </View>
            <View style={styles.topActions}>
              <Pressable style={styles.iconBtn} onPress={() => setNotifOpen(true)} accessibilityLabel="Notifications">
                <Ionicons name="notifications-outline" size={21} color={colors.forest} />
                <View style={styles.notifDot} />
              </Pressable>
              <Pressable onPress={() => setProfileHint(true)} accessibilityLabel="Profile">
                <LinearGradient colors={gradients.forest} style={styles.avatar}>
                  <Text style={styles.avatarText}>DF</Text>
                </LinearGradient>
              </Pressable>
            </View>
          </View>

          <Text style={styles.greeting}>{getGreeting()}, Farmer</Text>
          <Text style={styles.heading}>Your Coconut Farming Companion</Text>
        </FadeInView>

        {/* B. Hero */}
        <FadeInView delay={120} style={[styles.pad, { marginTop: 22 }]}>
          <ImageBackground source={images.hero} style={[styles.hero, { height: heroHeight }]} imageStyle={styles.heroImage}>
            <LinearGradient colors={gradients.hero} locations={[0, 0.45, 1]} style={styles.heroOverlay}>
              <View style={styles.heroTop}>
                <View style={styles.heroChip}>
                  <Ionicons name="sparkles" size={12} color={colors.gold} />
                  <Text style={styles.heroChipText}>AI-POWERED INSIGHTS</Text>
                </View>
              </View>
              <View>
                <Text style={styles.heroTitle}>Smarter Insights for Healthier Coconut Plantations</Text>
                <Text style={styles.heroText}>
                  Explore AI-powered tools for plantation health, nutrition, seedling assessment and expert agricultural guidance.
                </Text>
                <HeroScrollButton label="Explore AI Solutions" onPress={scrollToSolutions} />
              </View>
            </LinearGradient>
          </ImageBackground>
        </FadeInView>

        {/* Subtle botanical section divider */}
        <FadeInView delay={150} style={[styles.pad, styles.dividerWrap]}>
          <LinearGradient
            colors={['rgba(168,199,173,0)', colors.sage]}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.dividerLine}
          />
          <View style={styles.dividerEmblem}>
            <PalmLogo size={18} palm={colors.green} accent={colors.gold} />
          </View>
          <LinearGradient
            colors={[colors.sage, 'rgba(168,199,173,0)']}
            start={{ x: 0, y: 0.5 }}
            end={{ x: 1, y: 0.5 }}
            style={styles.dividerLine}
          />
        </FadeInView>

        {/* C. Four components */}
        <View
          style={styles.pad}
          onLayout={(e) => {
            solutionsY.current = e.nativeEvent.layout.y;
          }}
        >
          <SectionHeader title="Smart Farming Tools" />
          {components.map((item, i) => (
            <FadeInView key={item.id} delay={180 + i * 90}>
              <ComponentCard
                item={item}
                onPress={() => openComponent(item)}
                customIcon={item.id === 'advisor' ? <CocoGuideAvatar size={38} /> : null}
              />
            </FadeInView>
          ))}
        </View>

        {/* D. Insight preview */}
        <View style={[styles.pad, { marginTop: 22 }]}>
          <SectionHeader title="Plantation Insight Preview" subtitle="How a plantation summary could look" />
          <View style={styles.insightCard}>
            <View style={styles.insightHead}>
              <View style={{ flex: 1 }}>
                <Text style={styles.insightTitle}>Demo Plantation Overview</Text>
                <Text style={styles.insightSub}>{demoPlantation.name} · {demoPlantation.block}</Text>
              </View>
              <StatusBadge label="Sample data" tone="gold" icon="flask-outline" size="sm" />
            </View>

            <View style={styles.insightBody}>
              <MiniStressMap />
              <View style={{ flex: 1, marginLeft: 16 }}>
                <Text style={styles.insightOver}>OVERALL STATUS</Text>
                <Text style={styles.insightStatus}>{demoPlantation.healthLabel}</Text>
                <HealthBar />
                <View style={styles.statRow}>
                  <Text style={styles.statNum}>{demoPlantation.hotspots}</Text>
                  <Text style={styles.statLabel}>sample stress hotspots highlighted</Text>
                </View>
              </View>
            </View>

            <View style={styles.insightList}>
              <InsightRow icon="pulse-outline" text="Potential stress zones highlighted from a simulated aerial survey" />
              <InsightRow icon="git-compare-outline" text="Cross-regional comparison planned in the proposed research" />
              <InsightRow icon="footsteps-outline" text="Prioritised areas suggested for field inspection" />
            </View>

            <PrimaryButton
              label="Open Aerial Insights"
              icon="arrow-forward"
              variant="secondary"
              onPress={openPlantHealth}
              style={{ marginTop: 6 }}
            />
          </View>
        </View>

      </ScrollView>

      <BottomNav active="home" />

      {/* Coming soon modal */}
      <InfoModal
        visible={!!modalComponent}
        onClose={() => setModalComponent(null)}
        icon={modalComponent?.icon}
        accent={modalComponent?.accent}
        tint={modalComponent?.tint}
        badge="Coming Soon"
        title={modalComponent?.title}
        message={modalComponent?.summary}
        bullets={modalComponent?.highlights}
        footnote="This component will be included in a later version of CocoPulse AI. No functionality is available in this prototype."
        actionLabel="Back to Home"
      />

      {/* Notifications */}
      <InfoModal
        visible={notifOpen}
        onClose={() => setNotifOpen(false)}
        icon="notifications-outline"
        badge="Sample notifications"
        badgeTone="gold"
        title="Notifications"
        message="Illustrative examples of alerts the app could show. Nothing here is real."
        actionLabel="Close"
      >
        <View style={{ marginTop: 16 }}>
          {sampleNotifications.map((n) => (
            <View key={n.id} style={styles.notifRow}>
              <View style={styles.notifIcon}>
                <Ionicons name={n.icon} size={18} color={colors.green} />
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.notifTitle}>{n.title}</Text>
                <Text style={styles.notifBody}>{n.body}</Text>
              </View>
            </View>
          ))}
        </View>
      </InfoModal>

      {/* Profile (avatar) */}
      <InfoModal
        visible={profileHint}
        onClose={() => setProfileHint(false)}
        icon="person-circle-outline"
        badge="Demo profile"
        badgeTone="gold"
        title="Demo Farmer"
        message="A sample profile for the prototype. There is no sign-in, account or stored data."
        footnote="Prototype v0.1 · All data shown is simulated."
        actionLabel="Close"
      />
    </View>
  );
}

function MiniStressMap() {
  return (
    <View style={styles.mini}>
      {aerialGrid.map((row, r) => (
        <View key={r} style={styles.miniRow}>
          {row.map((v, c) => (
            <View
              key={c}
              style={[
                styles.miniDot,
                { backgroundColor: stressLegend[v].color, opacity: v === 0 ? 0.55 : 1 },
              ]}
            />
          ))}
        </View>
      ))}
    </View>
  );
}

function HealthBar() {
  const { counts, total } = aerialSummary;
  return (
    <View style={styles.healthBar}>
      {counts.map((n, i) => (
        <View key={i} style={{ flex: n / total, backgroundColor: stressLegend[i].color, opacity: i === 0 ? 0.85 : 1 }} />
      ))}
    </View>
  );
}

function InsightRow({ icon, text }) {
  return (
    <View style={styles.insightRow}>
      <View style={styles.insightIcon}>
        <Ionicons name={icon} size={16} color={colors.green} />
      </View>
      <Text style={styles.insightText}>{text}</Text>
    </View>
  );
}

function HeroScrollButton({ label, onPress }) {
  const floatY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(floatY, {
          toValue: 3.5,
          duration: 850,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
        Animated.timing(floatY, {
          toValue: -2,
          duration: 850,
          easing: Easing.inOut(Easing.sin),
          useNativeDriver: true,
        }),
      ])
    );
    loop.start();
    return () => loop.stop();
  }, [floatY]);

  return (
    <PressableScale onPress={onPress} scaleTo={0.98} style={styles.heroBtnWrap}>
      <LinearGradient
        colors={gradients.gold}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.heroBtnFill}
      >
        <View style={styles.heroBtnSpacer} />
        <Text style={styles.heroBtnLabel}>{label}</Text>
        <View style={styles.heroBtnArrowSlot}>
          <View style={styles.heroArrowBadge}>
            <Animated.View style={{ transform: [{ translateY: floatY }] }}>
              <Ionicons name="arrow-down" size={16} color={colors.white} />
            </Animated.View>
          </View>
        </View>
      </LinearGradient>
    </PressableScale>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20 },

  topRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  brandRow: { flexDirection: 'row', alignItems: 'center' },
  brandMark: { width: 36, height: 36, borderRadius: 12, backgroundColor: colors.forest, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  brandText: { fontFamily: fonts.extrabold, fontSize: 17, color: colors.forest, letterSpacing: -0.3 },
  topActions: { flexDirection: 'row', alignItems: 'center' },
  iconBtn: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    ...shadow.soft,
  },
  notifDot: { position: 'absolute', top: 11, right: 12, width: 8, height: 8, borderRadius: 4, backgroundColor: colors.gold, borderWidth: 1.5, borderColor: '#fff' },
  avatar: { width: 42, height: 42, borderRadius: 21, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#fff' },
  avatarText: { fontFamily: fonts.bold, fontSize: 13, color: '#fff' },
  greeting: { ...type.label, color: colors.textSecondary, fontSize: 14 },
  heading: { ...type.display, color: colors.text, marginTop: 6 },

  hero: { height: 410, borderRadius: 32, overflow: 'hidden', backgroundColor: colors.forest, ...shadow.lifted },
  heroImage: { borderRadius: 32 },
  heroOverlay: { flex: 1, padding: 20, justifyContent: 'space-between' },
  heroTop: { flexDirection: 'row' },
  heroChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(8,32,26,0.55)',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(211,171,104,0.4)',
  },
  heroChipText: { fontFamily: fonts.bold, fontSize: 10, letterSpacing: 1.2, color: colors.gold, marginLeft: 6 },
  heroTitle: { ...type.h1, fontSize: 25, lineHeight: 31, color: '#fff' },
  heroText: { ...type.body, color: 'rgba(255,255,255,0.8)', marginTop: 10 },

  heroBtnWrap: {
    marginTop: 18,
    borderRadius: 18,
    shadowColor: '#0B2A22',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.24,
    shadowRadius: 14,
    elevation: 6,
  },
  heroBtnFill: {
    borderRadius: 18,
    minHeight: 56,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  heroBtnSpacer: { width: 34 },
  heroBtnLabel: {
    fontFamily: fonts.bold,
    fontSize: 16,
    letterSpacing: 0.1,
    color: colors.forestDeep,
    textAlign: 'center',
  },
  heroBtnArrowSlot: { width: 34, alignItems: 'flex-end', justifyContent: 'center' },
  heroArrowBadge: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.forest,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#0B2A22',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 2,
  },

  dividerWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 32,
    marginBottom: 24,
  },
  dividerLine: { flex: 1, height: 1.2, borderRadius: 1 },
  dividerEmblem: {
    width: 30,
    height: 30,
    borderRadius: 15,
    backgroundColor: colors.mint,
    borderWidth: 1,
    borderColor: 'rgba(168,199,173,0.65)',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 12,
  },

  insightCard: { backgroundColor: colors.white, borderRadius: 26, padding: 18, ...shadow.soft },
  insightHead: { flexDirection: 'row', alignItems: 'flex-start' },
  insightTitle: { ...type.h3, color: colors.text },
  insightSub: { ...type.caption, color: colors.textSecondary, marginTop: 3, paddingRight: 8 },
  insightBody: { flexDirection: 'row', marginTop: 18, alignItems: 'center' },
  mini: { padding: 8, backgroundColor: colors.forest, borderRadius: 16 },
  miniRow: { flexDirection: 'row' },
  miniDot: { width: 7, height: 7, borderRadius: 3.5, margin: 1.5 },
  insightOver: { ...type.overline, color: colors.textMuted, fontSize: 10 },
  insightStatus: { ...type.h3, color: colors.forest, marginTop: 3 },
  healthBar: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 12, backgroundColor: '#eee' },
  statRow: { flexDirection: 'row', alignItems: 'center', marginTop: 12 },
  statNum: { fontFamily: fonts.extrabold, fontSize: 24, color: '#E2574A', marginRight: 8 },
  statLabel: { ...type.caption, color: colors.textSecondary, flex: 1 },
  insightList: { marginTop: 16, marginBottom: 12, paddingTop: 6, borderTopWidth: 1, borderTopColor: colors.border },
  insightRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 7 },
  insightIcon: { width: 30, height: 30, borderRadius: 10, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  insightText: { ...type.caption, color: colors.text, flex: 1, fontFamily: fonts.semibold },
  insightFoot: { ...type.caption, color: colors.textMuted, textAlign: 'center', marginTop: 12, fontSize: 11 },

  notifRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 10 },
  notifIcon: { width: 38, height: 38, borderRadius: 13, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  notifTitle: { ...type.bodyStrong, color: colors.text },
  notifBody: { ...type.caption, color: colors.textSecondary },
});
