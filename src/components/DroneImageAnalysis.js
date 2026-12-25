import React, { useEffect, useRef, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet, Animated, Easing } from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import PressableScale from './PressableScale';
import StatusBadge from './StatusBadge';
import ZoneHeatmap from './ZoneHeatmap';
import { colors } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { shadow } from '../theme/spacing';
import {
  droneAnalyses,
  ndviSampleMap,
  ndviPalette,
  zoneColors,
  summarizeGrid,
  analysisResultLabels,
  images,
} from '../data/mockData';

const RUN_STEPS = ['Preparing demo analysis…', 'Building sample visualization…', 'Preparing sample summary…'];

export default function DroneImageAnalysis({ width }) {
  const [activeId, setActiveId] = useState('vari');

  return (
    <View>
      {/* Choose analysis: two equal-width VARI / NDVI cards side by side */}
      <View style={styles.tabs}>
        {droneAnalyses.map((a, idx) => {
          const active = a.id === activeId;
          return (
            <View key={a.id} style={[styles.tabCol, idx > 0 && { marginLeft: 12 }]}>
              <PressableScale
                scaleTo={0.97}
                onPress={() => setActiveId(a.id)}
                style={[styles.tab, active && styles.tabActive]}
              >
                <View style={styles.tabTop}>
                  <View style={[styles.tabIcon, active && styles.tabIconActive]}>
                    <Ionicons name={a.icon} size={20} color={active ? '#fff' : colors.green} />
                  </View>
                  {active ? (
                    <View style={styles.tabCheck}>
                      <Ionicons name="checkmark" size={12} color={colors.forest} />
                    </View>
                  ) : null}
                </View>
                <Text style={[styles.tabCode, active && { color: '#fff' }]}>{a.tabSub}</Text>
                <Text style={[styles.tabDesc, active && { color: colors.gold }]} numberOfLines={1}>
                  {a.tabTitle}
                </Text>
              </PressableScale>
            </View>
          );
        })}
      </View>

      {/* Both panels stay mounted so each keeps its own image and results */}
      {droneAnalyses.map((a) => (
        <View key={a.id} style={a.id === activeId ? null : { display: 'none' }}>
          <AnalysisPanel config={a} width={width} />
        </View>
      ))}
    </View>
  );
}

function AnalysisPanel({ config, width }) {
  const isNdvi = config.id === 'ndvi';
  const [uri, setUri] = useState(null);
  const [sample, setSample] = useState(false);
  const [stage, setStage] = useState('idle'); // idle | running | done
  const [error, setError] = useState('');

  const hasInput = !!uri || sample;

  const pick = async () => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.8,
      });
      if (!res.canceled && res.assets && res.assets.length) {
        setUri(res.assets[0].uri);
        setSample(false);
        setStage('idle');
        setError('');
      }
    } catch (e) {
      setError('Could not open the gallery on this device.');
    }
  };

  const useSample = () => {
    setSample(true);
    setUri(null);
    setStage('idle');
    setError('');
  };

  const clear = () => {
    setUri(null);
    setSample(false);
    setStage('idle');
  };

  const step = !hasInput ? 1 : stage === 'done' ? 3 : 2;
  const previewW = width;
  const previewH = Math.round(width * 0.72);

  return (
    <View style={styles.panel}>
      <View style={styles.panelHead}>
        <View style={styles.panelIcon}>
          <Ionicons name={config.icon} size={22} color={colors.green} />
        </View>
        <View style={{ flex: 1 }}>
          <Text style={styles.panelTitle}>{config.title}</Text>
          <Text style={styles.panelDesc}>{config.description}</Text>
        </View>
      </View>

      <Steps current={step} />

      {isNdvi ? (
        <View style={styles.noteBox}>
          <Ionicons name="information-circle" size={18} color="#B58A3E" style={{ marginTop: 1 }} />
          <Text style={styles.noteText}>{config.inputNote}</Text>
        </View>
      ) : null}

      {/* Upload / preview */}
      <View style={[styles.upload, { width: previewW, height: previewH }]}>
        {uri ? (
          <>
            <Image source={{ uri }} style={StyleSheet.absoluteFill} resizeMode="cover" />
            <View style={styles.previewTag}>
              <Ionicons name="eye-outline" size={13} color="#fff" />
              <Text style={styles.previewTagText}>Your image · preview only</Text>
            </View>
          </>
        ) : sample ? (
          <ZoneHeatmap
            grid={ndviSampleMap}
            width={previewW}
            variant="map"
            colorFor={(v) => ndviPalette[v]}
            tag="SAMPLE NDVI MAP"
          />
        ) : (
          <View style={styles.placeholder}>
            <View style={styles.placeholderIcon}>
              <Ionicons name="cloud-upload-outline" size={28} color={colors.green} />
            </View>
            <Text style={styles.placeholderTitle}>{config.inputLabel}</Text>
            <Text style={styles.placeholderText}>
              {isNdvi ? 'Choose a file from your gallery or use the sample map.' : config.inputNote}
            </Text>
          </View>
        )}
        {hasInput ? (
          <Pressable style={styles.removeBtn} onPress={clear} hitSlop={8} accessibilityLabel="Remove image">
            <Ionicons name="close" size={18} color="#fff" />
          </Pressable>
        ) : null}
      </View>

      {sample ? (
        <View style={styles.colorBar}>
          <Text style={styles.colorBarText}>Lower vegetation vigour</Text>
          <View style={styles.colorBarTrack}>
            {ndviPalette.map((c) => (
              <View key={c} style={{ flex: 1, backgroundColor: c }} />
            ))}
          </View>
          <Text style={styles.colorBarText}>Higher</Text>
        </View>
      ) : null}

      <View style={styles.btnRow}>
        <PressableScale style={styles.uploadBtn} onPress={pick} scaleTo={0.97}>
          <Ionicons name="image-outline" size={19} color={colors.forest} />
          <Text style={styles.uploadText}>{uri ? 'Change Image' : 'Upload Image'}</Text>
        </PressableScale>
        {isNdvi ? (
          <PressableScale style={[styles.uploadBtn, { marginLeft: 10 }]} onPress={useSample} scaleTo={0.97}>
            <Ionicons name="color-palette-outline" size={19} color={colors.forest} />
            <Text style={styles.uploadText}>Sample Map</Text>
          </PressableScale>
        ) : null}
      </View>
      {error ? <Text style={styles.errorText}>{error}</Text> : null}

      <PrimaryButton
        label="Run Demo Analysis"
        icon="play"
        style={{ marginTop: 14 }}
        disabled={!hasInput || stage === 'running'}
        onPress={() => setStage('running')}
      />
      {!hasInput ? (
        <Text style={styles.hint}>Step 1: add an image to enable the demo analysis.</Text>
      ) : null}

      {stage === 'running' ? <RunningCard onDone={() => setStage('done')} /> : null}
      {stage === 'done' ? <ResultCard config={config} width={width} /> : null}
    </View>
  );
}

function Steps({ current }) {
  const items = ['Upload', 'Run', 'Results'];
  return (
    <View style={styles.steps}>
      {items.map((label, i) => {
        const n = i + 1;
        const done = n < current;
        const active = n === current;
        return (
          <React.Fragment key={label}>
            <View style={styles.stepItem}>
              <View style={[styles.stepDot, (done || active) && styles.stepDotOn]}>
                {done ? (
                  <Ionicons name="checkmark" size={13} color="#fff" />
                ) : (
                  <Text style={[styles.stepNum, active && { color: '#fff' }]}>{n}</Text>
                )}
              </View>
              <Text style={[styles.stepLabel, (done || active) && { color: colors.forest }]}>{label}</Text>
            </View>
            {i < items.length - 1 ? <View style={[styles.stepLine, done && { backgroundColor: colors.green }]} /> : null}
          </React.Fragment>
        );
      })}
    </View>
  );
}

function RunningCard({ onDone }) {
  const spin = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const [i, setI] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1100, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();
    Animated.timing(progress, { toValue: 1, duration: 2400, easing: Easing.inOut(Easing.quad), useNativeDriver: false }).start();
    const t1 = setTimeout(() => setI(1), 800);
    const t2 = setTimeout(() => setI(2), 1600);
    const t3 = setTimeout(() => doneRef.current(), 2500);
    return () => {
      loop.stop();
      [t1, t2, t3].forEach(clearTimeout);
    };
  }, [spin, progress]);

  return (
    <View style={styles.running}>
      <Animated.View
        style={[
          styles.spinner,
          { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] },
        ]}
      />
      <View style={{ flex: 1, marginLeft: 14 }}>
        <Text style={styles.runningTitle}>Running demo analysis</Text>
        <Text style={styles.runningStep}>{RUN_STEPS[i]}</Text>
        <View style={styles.track}>
          <Animated.View
            style={[styles.fill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
          />
        </View>
      </View>
    </View>
  );
}

function ResultCard({ config, width }) {
  const { counts, total } = summarizeGrid(config.resultGrid);
  const isNdvi = config.id === 'ndvi';

  return (
    <View style={styles.result}>
      <View style={styles.resultHead}>
        <Text style={styles.resultTitle}>Analysis Result</Text>
      </View>
      <StatusBadge label="Simulated Analysis — Demonstration Only" tone="gold" icon="flask-outline" size="sm" style={{ marginBottom: 12 }} />

      <ZoneHeatmap
        grid={config.resultGrid}
        width={width}
        variant={isNdvi ? 'map' : 'overlay'}
        image={images.aerial}
        colorFor={(v) => zoneColors[v]}
        tag={isNdvi ? 'SAMPLE NDVI RESULT' : 'SAMPLE VARI RESULT'}
      />

      <Text style={styles.headline}>{config.headline}</Text>

      <View style={styles.stackBar}>
        {counts.map((n, i) => (
          <View key={i} style={{ flex: Math.max(n, 0.01) / total, backgroundColor: zoneColors[i] }} />
        ))}
      </View>

      {analysisResultLabels.map((l) => (
        <View key={l.level} style={styles.resRow}>
          <View style={[styles.resIcon, { backgroundColor: zoneColors[l.level] + '33' }]}>
            <Ionicons name={l.icon} size={16} color={l.level === 0 ? colors.green : l.level === 1 ? '#C98A1E' : '#D4493B'} />
          </View>
          <Text style={styles.resLabel}>{l.label}</Text>
          <Text style={styles.resValue}>{counts[l.level]} sample zones</Text>
        </View>
      ))}

      <View style={styles.resNote}>
        <Ionicons name="information-circle-outline" size={16} color="#8A7248" />
        <Text style={styles.resNoteText}>
          Predefined sample result. It was not calculated from the image you selected.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', marginBottom: 14 },
  tabCol: { flex: 1 },
  tab: {
    backgroundColor: colors.white,
    borderRadius: 20,
    paddingVertical: 14,
    paddingHorizontal: 14,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    ...shadow.soft,
  },
  tabActive: {
    backgroundColor: colors.forest,
    borderColor: colors.forest,
  },
  tabTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 },
  tabIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabIconActive: { backgroundColor: 'rgba(255,255,255,0.16)' },
  tabCheck: {
    width: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.gold,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabCode: { fontFamily: fonts.extrabold, fontSize: 16, color: colors.forest, letterSpacing: 0.3 },
  tabDesc: { ...type.caption, fontFamily: fonts.semibold, color: colors.textSecondary, marginTop: 2 },

  panel: { backgroundColor: colors.white, borderRadius: 26, padding: 16, ...shadow.soft },
  panelHead: { flexDirection: 'row', alignItems: 'center' },
  panelIcon: { width: 46, height: 46, borderRadius: 16, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  panelTitle: { ...type.h3, color: colors.text },
  panelDesc: { ...type.caption, color: colors.textSecondary, marginTop: 2 },

  steps: { flexDirection: 'row', alignItems: 'center', marginTop: 16, marginBottom: 14 },
  stepItem: { flexDirection: 'row', alignItems: 'center' },
  stepDot: { width: 22, height: 22, borderRadius: 11, backgroundColor: '#E9EEE8', alignItems: 'center', justifyContent: 'center', marginRight: 6 },
  stepDotOn: { backgroundColor: colors.green },
  stepNum: { fontFamily: fonts.bold, fontSize: 11, color: colors.textSecondary },
  stepLabel: { fontFamily: fonts.bold, fontSize: 12, color: colors.textMuted },
  stepLine: { flex: 1, height: 2, borderRadius: 1, backgroundColor: '#E3E9E2', marginHorizontal: 8 },

  noteBox: { flexDirection: 'row', backgroundColor: colors.goldSoft, borderRadius: 14, padding: 12, marginBottom: 12 },
  noteText: { ...type.caption, color: '#6E4F17', marginLeft: 9, flex: 1, lineHeight: 18 },

  upload: { borderRadius: 18, overflow: 'hidden', backgroundColor: '#FAFCF9' },
  placeholder: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.sage,
    paddingHorizontal: 20,
  },
  placeholderIcon: { width: 54, height: 54, borderRadius: 18, backgroundColor: colors.mint, alignItems: 'center', justifyContent: 'center', marginBottom: 8 },
  placeholderTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.text, textAlign: 'center' },
  placeholderText: { ...type.caption, color: colors.textSecondary, textAlign: 'center', marginTop: 3 },
  previewTag: { position: 'absolute', left: 8, bottom: 8, flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(8,32,26,0.72)', paddingHorizontal: 9, paddingVertical: 5, borderRadius: 999 },
  previewTagText: { fontFamily: fonts.bold, fontSize: 10.5, color: '#fff', marginLeft: 5 },
  removeBtn: { position: 'absolute', right: 8, top: 8, width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(8,32,26,0.72)', alignItems: 'center', justifyContent: 'center' },

  colorBar: { flexDirection: 'row', alignItems: 'center', marginTop: 10 },
  colorBarText: { ...type.caption, fontSize: 10.5, color: colors.textSecondary },
  colorBarTrack: { flex: 1, flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', marginHorizontal: 8 },

  btnRow: { flexDirection: 'row', marginTop: 12 },
  uploadBtn: { flex: 1, flexDirection: 'row', height: 50, alignItems: 'center', justifyContent: 'center', backgroundColor: colors.white, borderRadius: 16, borderWidth: 1.5, borderColor: colors.mintDeep },
  uploadText: { fontFamily: fonts.bold, fontSize: 14, color: colors.forest, marginLeft: 8 },
  errorText: { ...type.caption, color: colors.alert, marginTop: 8 },
  hint: { ...type.caption, color: colors.textMuted, textAlign: 'center', marginTop: 10, fontSize: 11.5 },

  running: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.mint, borderRadius: 18, padding: 16, marginTop: 16 },
  spinner: { width: 38, height: 38, borderRadius: 19, borderWidth: 3.5, borderColor: 'rgba(36,107,80,0.18)', borderTopColor: colors.green },
  runningTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.forest },
  runningStep: { ...type.caption, color: colors.textSecondary, marginTop: 2, minHeight: 17 },
  track: { height: 5, borderRadius: 3, backgroundColor: 'rgba(36,107,80,0.15)', marginTop: 8, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: colors.green, borderRadius: 3 },

  result: { marginTop: 18, paddingTop: 18, borderTopWidth: 1, borderTopColor: colors.border },
  resultHead: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  resultTitle: { ...type.h2, color: colors.text },
  headline: { ...type.bodyStrong, fontFamily: fonts.bold, color: colors.forest, marginTop: 14 },
  stackBar: { flexDirection: 'row', height: 8, borderRadius: 4, overflow: 'hidden', marginTop: 12, marginBottom: 6 },
  resRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  resIcon: { width: 30, height: 30, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  resLabel: { ...type.bodyStrong, color: colors.text, flex: 1 },
  resValue: { ...type.caption, fontFamily: fonts.bold, color: colors.textSecondary },
  resNote: { flexDirection: 'row', alignItems: 'center', backgroundColor: colors.goldSoft, borderRadius: 12, padding: 10, marginTop: 10 },
  resNoteText: { ...type.caption, color: '#6E4F17', marginLeft: 8, flex: 1, fontSize: 11.5 },
});
