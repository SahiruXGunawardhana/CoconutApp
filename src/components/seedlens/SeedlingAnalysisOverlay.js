import React, { useEffect, useRef, useState } from 'react';
import { View, Text, StyleSheet, Animated, Easing } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { ANALYSIS_STAGES } from '../../data/seedLensDemoData';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';

// 6-stage simulated analysis progress overlay.
// For Scenario 4 (stopAtStage === 'quality'), shows a failure at stage 1 and completes without grading.
export default function SeedlingAnalysisOverlay({ stopAtStage = null, onDone }) {
  const [completedCount, setCompletedCount] = useState(0);
  const [failedQuality, setFailedQuality] = useState(false);
  const spin = useRef(new Animated.Value(0)).current;
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const loop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1200, easing: Easing.linear, useNativeDriver: true })
    );
    loop.start();

    const timers = [];
    if (stopAtStage === 'quality') {
      timers.push(setTimeout(() => setFailedQuality(true), 700));
      timers.push(setTimeout(() => doneRef.current(), 1650));
    } else {
      ANALYSIS_STAGES.forEach((_, idx) => {
        timers.push(setTimeout(() => setCompletedCount(idx + 1), (idx + 1) * 420));
      });
      timers.push(setTimeout(() => doneRef.current(), ANALYSIS_STAGES.length * 420 + 380));
    }

    return () => {
      loop.stop();
      timers.forEach(clearTimeout);
    };
  }, [spin, stopAtStage]);

  return (
    <View style={styles.overlay}>
      <LinearGradient colors={['rgba(11,42,34,0.96)', 'rgba(18,61,50,0.98)']} style={StyleSheet.absoluteFill} />

      <View style={styles.head}>
        <Animated.View
          style={[
            styles.spinnerRing,
            failedQuality && { borderTopColor: '#EF6A57', borderRightColor: '#EF6A57' },
            { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] },
          ]}
        />
        <Ionicons
          name={failedQuality ? 'alert' : 'leaf'}
          size={28}
          color={failedQuality ? '#EF6A57' : colors.gold}
        />
      </View>

      <Text style={styles.title}>Assessing Seedling — Demo</Text>
      <Text style={styles.sub}>
        {failedQuality ? 'Photo quality check flagged an issue' : 'Illustrative analysis stages'}
      </Text>

      <View style={styles.list}>
        {ANALYSIS_STAGES.map((stage, idx) => {
          const isFailed = failedQuality && idx === 0;
          const isDone = !failedQuality && idx < completedCount;
          const isActive = !failedQuality && idx === completedCount;

          return (
            <View key={stage.id} style={styles.row}>
              <View
                style={[
                  styles.iconDot,
                  isDone && styles.dotDone,
                  isActive && styles.dotActive,
                  isFailed && styles.dotFail,
                ]}
              >
                {isFailed ? (
                  <Ionicons name="close" size={14} color="#fff" />
                ) : isDone ? (
                  <Ionicons name="checkmark" size={14} color="#fff" />
                ) : (
                  <View style={[styles.innerDot, isActive && { backgroundColor: colors.gold }]} />
                )}
              </View>
              <Text
                style={[
                  styles.stageText,
                  isDone && styles.stageDone,
                  isActive && styles.stageActive,
                  isFailed && styles.stageFail,
                ]}
              >
                {stage.label}
              </Text>
            </View>
          );
        })}
      </View>

      <View style={styles.note}>
        <Ionicons name="information-circle-outline" size={15} color={colors.gold} />
        <Text style={styles.noteText}>
          Simulated demo progress — no trained computer-vision model is running.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  overlay: {
    ...StyleSheet.absoluteFillObject,
    zIndex: 60,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 26,
  },
  head: { width: 82, height: 82, alignItems: 'center', justifyContent: 'center', marginBottom: 20 },
  spinnerRing: {
    position: 'absolute',
    width: 82,
    height: 82,
    borderRadius: 41,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.14)',
    borderTopColor: colors.gold,
    borderRightColor: colors.sage,
  },
  title: { ...type.h2, color: '#fff', textAlign: 'center' },
  sub: { ...type.caption, color: 'rgba(255,255,255,0.72)', marginTop: 4, marginBottom: 22 },

  list: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 22,
    padding: 16,
  },
  row: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8 },
  iconDot: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: 'rgba(255,255,255,0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  dotDone: { backgroundColor: colors.greenSoft },
  dotActive: { backgroundColor: 'rgba(211,171,104,0.28)', borderWidth: 1.5, borderColor: colors.gold },
  dotFail: { backgroundColor: '#D9574A' },
  innerDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.35)' },
  stageText: { ...type.body, fontSize: 13.5, color: 'rgba(255,255,255,0.45)', flex: 1 },
  stageDone: { color: '#FFFFFF', fontFamily: fonts.semibold },
  stageActive: { color: colors.gold, fontFamily: fonts.bold },
  stageFail: { color: '#FFB4A8', fontFamily: fonts.bold },

  note: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 22,
    backgroundColor: 'rgba(255,255,255,0.08)',
    borderRadius: 14,
    padding: 12,
  },
  noteText: { ...type.caption, color: 'rgba(255,255,255,0.78)', marginLeft: 8, flex: 1 },
});
