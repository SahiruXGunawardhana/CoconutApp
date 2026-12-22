import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Image,
  Pressable,
  StyleSheet,
  Animated,
  Easing,
  BackHandler,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../components/ScreenHeader';
import PrimaryButton from '../components/PrimaryButton';
import PressableScale from '../components/PressableScale';
import DemoNotice from '../components/DemoNotice';
import SectionHeader from '../components/SectionHeader';
import FadeInView from '../components/FadeInView';
import PalmLogo from '../components/PalmLogo';
import useStatusBar from '../utils/useStatusBar';
import { colors } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { shadow } from '../theme/spacing';
import { assessmentModes, casesForMode, getCase, symptomOptions, demoDisclaimers } from '../data/mockData';

const ANALYSIS_STEPS = [
  'Preparing sample case…',
  'Reviewing sample visual indicators…',
  'Compiling predefined demo result…',
];

export default function DiagnosticScanScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const [mode, setMode] = useState(route.params?.mode || 'disease');
  const [selectedId, setSelectedId] = useState(null);
  const [galleryUri, setGalleryUri] = useState(null);
  const [symptoms, setSymptoms] = useState([]);
  const [analyzing, setAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [shake, setShake] = useState(0);
  const [segWidth, setSegWidth] = useState(0);

  const thumb = useRef(new Animated.Value(mode === 'pest' ? 1 : 0)).current;

  // Reset when arriving from another screen with fresh params.
  useEffect(() => {
    if (route.params?.stamp) {
      const next = route.params.mode || 'disease';
      setMode(next);
      thumb.setValue(next === 'pest' ? 1 : 0);
      setSelectedId(null);
      setGalleryUri(null);
      setSymptoms([]);
      setError('');
    }
  }, [route.params?.stamp]); // eslint-disable-line react-hooks/exhaustive-deps

  // Block Android back while the analysis animation runs.
  useEffect(() => {
    if (!analyzing) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [analyzing]);

  const switchMode = (next) => {
    if (next === mode) return;
    setMode(next);
    setSelectedId(null);
    setError('');
    Animated.spring(thumb, { toValue: next === 'pest' ? 1 : 0, useNativeDriver: true, speed: 16, bounciness: 6 }).start();
  };

  const toggleSymptom = (id) =>
    setSymptoms((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const pickImage = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [4, 3],
        quality: 0.7,
      });
      if (!res.canceled && res.assets && res.assets.length) {
        setGalleryUri(res.assets[0].uri);
      }
    } catch (e) {
      setError('Could not open the gallery on this device. You can still use the sample cases below.');
    }
  };

  const runAssessment = () => {
    if (!selectedId) {
      setError('Please select a sample case to run the demo assessment.');
      setShake((n) => n + 1);
      return;
    }
    setError('');
    setAnalyzing(true);
  };

  const onAnalysisDone = useCallback(() => {
    setAnalyzing(false);
    navigation.navigate('AssessmentResults', { caseId: selectedId, symptoms });
  }, [navigation, selectedId, symptoms]);

  const cases = casesForMode(mode);
  const selectedCase = selectedId ? getCase(selectedId) : null;

  return (
    <View style={styles.root}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{ paddingBottom: insets.bottom + 150 }}
      >
        <ScreenHeader
          title="AI Health Assessment"
          subtitle="Identify potential coconut diseases and pest infestations"
          onBack={() => navigation.goBack()}
        />

        <View style={styles.pad}>
          {/* B. Mode selector */}
          <View style={styles.segment} onLayout={(e) => setSegWidth(e.nativeEvent.layout.width)}>
            {segWidth > 0 ? (
              <Animated.View
                style={[
                  styles.thumb,
                  {
                    width: (segWidth - 8) / 2,
                    transform: [
                      { translateX: thumb.interpolate({ inputRange: [0, 1], outputRange: [0, (segWidth - 8) / 2] }) },
                    ],
                  },
                ]}
              />
            ) : null}
            {assessmentModes.map((m) => {
              const active = m.id === mode;
              return (
                <Pressable key={m.id} style={styles.segItem} onPress={() => switchMode(m.id)}>
                  <Ionicons name={m.icon} size={18} color={active ? '#fff' : colors.textSecondary} />
                  <Text style={[styles.segText, active && { color: '#fff' }]} numberOfLines={1}>
                    {m.label}
                  </Text>
                </Pressable>
              );
            })}
          </View>

          {/* C. Image selection */}
          <View style={styles.previewCard}>
            {galleryUri ? (
              <>
                <Image source={{ uri: galleryUri }} style={styles.previewImage} resizeMode="cover" />
                <LinearGradient colors={['transparent', 'rgba(11,42,34,0.8)']} style={styles.previewShade} />
                <View style={styles.previewCaption}>
                  <Ionicons name="eye-outline" size={14} color="#fff" />
                  <Text style={styles.previewCaptionText}>Your photo · preview only, not analysed by AI</Text>
                </View>
              </>
            ) : selectedCase ? (
              <>
                <Image source={selectedCase.image} style={styles.previewImage} resizeMode="cover" />
                <LinearGradient colors={['transparent', 'rgba(11,42,34,0.8)']} style={styles.previewShade} />
                <View style={styles.previewCaption}>
                  <Ionicons name="images-outline" size={14} color="#fff" />
                  <Text style={styles.previewCaptionText}>Sample image · {selectedCase.shortName}</Text>
                </View>
              </>
            ) : (
              <View style={styles.placeholder}>
                <View style={styles.placeholderIcon}>
                  <PalmLogo size={46} palm={colors.green} accent={colors.gold} trunk={colors.sage} />
                </View>
                <Text style={styles.placeholderTitle}>No image selected</Text>
                <Text style={styles.placeholderText}>Choose a sample case below, or add a photo from your gallery.</Text>
              </View>
            )}
          </View>

          <View style={styles.imageActions}>
            <PressableScale style={styles.galleryBtn} onPress={pickImage} scaleTo={0.97}>
              <Ionicons name="image-outline" size={20} color={colors.forest} />
              <Text style={styles.galleryText}>{galleryUri ? 'Change photo' : 'Choose from Gallery'}</Text>
            </PressableScale>
            {galleryUri ? (
              <Pressable style={styles.clearBtn} onPress={() => setGalleryUri(null)} accessibilityLabel="Remove photo">
                <Ionicons name="trash-outline" size={20} color={colors.alert} />
              </Pressable>
            ) : null}
          </View>
          {galleryUri ? (
            <Text style={styles.photoHint}>
              Your photo is shown for preview only. The demo result always comes from the sample case you select.
            </Text>
          ) : null}

          {/* D/E. Sample cases */}
          <View style={{ marginTop: 28 }}>
            <SectionHeader
              title={mode === 'disease' ? 'Disease Sample Cases' : 'Pest Sample Cases'}
              subtitle="Pick a predefined example to demonstrate the flow"
            />
            <FadeInView key={mode} duration={380} distance={10}>
              {cases.map((c) => {
                const active = c.id === selectedId;
                return (
                  <PressableScale
                    key={c.id}
                    scaleTo={0.98}
                    style={[styles.caseRow, active && styles.caseRowActive]}
                    onPress={() => {
                      setSelectedId(c.id);
                      setError('');
                    }}
                  >
                    <Image source={c.image} style={styles.caseThumb} />
                    <View style={{ flex: 1, marginHorizontal: 14 }}>
                      <Text style={styles.caseName} numberOfLines={2}>{c.name}</Text>
                      <Text style={styles.caseCat}>{c.category} · sample case</Text>
                    </View>
                    <View style={[styles.radio, active && styles.radioActive]}>
                      {active ? <Ionicons name="checkmark" size={15} color="#fff" /> : null}
                    </View>
                  </PressableScale>
                );
              })}
            </FadeInView>
          </View>

          {/* F. Symptoms */}
          <View style={{ marginTop: 24 }}>
            <SectionHeader
              title="Additional Observations"
              subtitle="Optional — shows how farmer notes could support a diagnosis"
            />
            <View style={styles.chips}>
              {symptomOptions.map((s) => {
                const active = symptoms.includes(s.id);
                return (
                  <Pressable
                    key={s.id}
                    onPress={() => toggleSymptom(s.id)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Ionicons name={active ? 'checkmark-circle' : s.icon} size={16} color={active ? '#fff' : colors.green} />
                    <Text style={[styles.chipText, active && { color: '#fff' }]}>{s.label}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <DemoNotice
            style={{ marginTop: 26 }}
            title="Simulated assessment"
            message="Results are predefined sample outcomes shown for demonstration. No trained AI model analyses your photo or selections."
          />
        </View>
      </ScrollView>

      {/* G. Sticky run button */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        {error ? (
          <View style={styles.errorRow}>
            <Ionicons name="alert-circle" size={16} color={colors.alert} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
        <PrimaryButton label="Run Demo Assessment" icon="sparkles" onPress={runAssessment} shake={shake} />
      </View>

      {analyzing ? <AnalysisOverlay onDone={onAnalysisDone} /> : null}
    </View>
  );
}

function AnalysisOverlay({ onDone }) {
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const [step, setStep] = useState(0);

  useEffect(() => {
    const spinLoop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1500, easing: Easing.linear, useNativeDriver: true })
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 900, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 900, useNativeDriver: true }),
      ])
    );
    spinLoop.start();
    pulseLoop.start();
    Animated.timing(progress, { toValue: 1, duration: 2700, easing: Easing.inOut(Easing.quad), useNativeDriver: false }).start();

    const t1 = setTimeout(() => setStep(1), 900);
    const t2 = setTimeout(() => setStep(2), 1800);
    const t3 = setTimeout(onDone, 2800);
    return () => {
      spinLoop.stop();
      pulseLoop.stop();
      [t1, t2, t3].forEach(clearTimeout);
    };
  }, [spin, pulse, progress, onDone]);

  return (
    <View style={styles.overlay}>
      <LinearGradient colors={['rgba(11,42,34,0.96)', 'rgba(18,61,50,0.98)']} style={StyleSheet.absoluteFill} />
      <View style={styles.orbWrap}>
        <Animated.View
          style={[
            styles.orbPulse,
            {
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.5, 0.05] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.5] }) }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.orbRing,
            { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] },
          ]}
        />
        <View style={styles.orbCore}>
          <PalmLogo size={58} />
        </View>
      </View>
      <Text style={styles.overlayTitle}>Running demo assessment</Text>
      <Text style={styles.overlayStep}>{ANALYSIS_STEPS[step]}</Text>
      <View style={styles.progressTrack}>
        <Animated.View
          style={[styles.progressFill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
        />
      </View>
      <View style={styles.overlayNote}>
        <Ionicons name="information-circle-outline" size={16} color={colors.gold} />
        <Text style={styles.overlayNoteText}>{demoDisclaimers.analysis}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 22 },

  segment: {
    flexDirection: 'row',
    backgroundColor: '#E9EEE8',
    borderRadius: 20,
    padding: 4,
  },
  thumb: {
    position: 'absolute',
    top: 4,
    left: 4,
    bottom: 4,
    borderRadius: 16,
    backgroundColor: colors.forest,
    ...shadow.soft,
  },
  segItem: { flex: 1, height: 48, alignItems: 'center', justifyContent: 'center', flexDirection: 'row' },
  segText: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.textSecondary, marginLeft: 7 },

  previewCard: {
    marginTop: 18,
    height: 220,
    borderRadius: 26,
    overflow: 'hidden',
    backgroundColor: colors.white,
    ...shadow.soft,
  },
  previewImage: { width: '100%', height: '100%' },
  previewShade: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 90 },
  previewCaption: { position: 'absolute', left: 14, bottom: 14, right: 14, flexDirection: 'row', alignItems: 'center' },
  previewCaptionText: { ...type.caption, fontFamily: fonts.bold, color: '#fff', marginLeft: 7, flex: 1 },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    margin: 10,
    borderRadius: 20,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.sage,
    backgroundColor: '#FAFCF9',
    paddingHorizontal: 24,
  },
  placeholderIcon: { width: 72, height: 72, borderRadius: 24, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  placeholderTitle: { ...type.h3, color: colors.text },
  placeholderText: { ...type.caption, color: colors.textSecondary, textAlign: 'center', marginTop: 4 },

  imageActions: { flexDirection: 'row', marginTop: 14 },
  galleryBtn: {
    flex: 1,
    flexDirection: 'row',
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
  },
  galleryText: { fontFamily: fonts.bold, fontSize: 14.5, color: colors.forest, marginLeft: 8 },
  clearBtn: { width: 52, height: 52, borderRadius: 16, marginLeft: 10, backgroundColor: colors.alertSoft, alignItems: 'center', justifyContent: 'center' },
  photoHint: { ...type.caption, color: colors.textSecondary, marginTop: 10 },

  caseRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 12,
    marginBottom: 12,
    borderWidth: 2,
    borderColor: 'transparent',
    ...shadow.soft,
  },
  caseRowActive: { borderColor: colors.green, backgroundColor: '#F4FAF5' },
  caseThumb: { width: 62, height: 62, borderRadius: 16, backgroundColor: colors.mint },
  caseName: { ...type.bodyStrong, fontFamily: fonts.bold, color: colors.text },
  caseCat: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  radio: { width: 26, height: 26, borderRadius: 13, borderWidth: 2, borderColor: '#CBD6CE', alignItems: 'center', justifyContent: 'center' },
  radioActive: { backgroundColor: colors.green, borderColor: colors.green },

  chips: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 999,
    paddingHorizontal: 14,
    height: 42,
    margin: 4,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
  },
  chipActive: { backgroundColor: colors.green, borderColor: colors.green },
  chipText: { fontFamily: fonts.semibold, fontSize: 13, color: colors.forest, marginLeft: 7 },

  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: 'rgba(247,248,244,0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  errorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  errorText: { ...type.caption, color: colors.alert, fontFamily: fonts.semibold, marginLeft: 6, flex: 1 },

  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, zIndex: 50 },
  orbWrap: { width: 170, height: 170, alignItems: 'center', justifyContent: 'center', marginBottom: 34 },
  orbPulse: { position: 'absolute', width: 130, height: 130, borderRadius: 65, backgroundColor: colors.gold },
  orbRing: {
    position: 'absolute',
    width: 140,
    height: 140,
    borderRadius: 70,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.12)',
    borderTopColor: colors.gold,
    borderRightColor: colors.sage,
  },
  orbCore: { width: 104, height: 104, borderRadius: 52, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  overlayTitle: { ...type.h2, color: '#fff' },
  overlayStep: { ...type.body, color: 'rgba(255,255,255,0.75)', marginTop: 8, minHeight: 22 },
  progressTrack: { width: '70%', height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: 22, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.gold, borderRadius: 3 },
  overlayNote: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 34, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 14 },
  overlayNoteText: { ...type.caption, color: 'rgba(255,255,255,0.78)', marginLeft: 10, flex: 1 },
});
