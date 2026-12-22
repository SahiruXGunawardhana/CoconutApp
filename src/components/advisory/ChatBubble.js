import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Animated } from 'react-native';
import CocoGuideAvatar from './CocoGuideAvatar';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

// Single chat bubble: right-aligned green for farmer, left-aligned neutral with CocoGuide avatar for assistant.
export default function ChatBubble({ sender = 'assistant', text, label }) {
  const anim = useRef(new Animated.Value(0)).current;
  const isUser = sender === 'user';

  useEffect(() => {
    Animated.timing(anim, { toValue: 1, duration: 240, useNativeDriver: true }).start();
  }, [anim]);

  return (
    <Animated.View
      style={[
        styles.row,
        isUser ? styles.rowUser : styles.rowBot,
        {
          opacity: anim,
          transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }],
        },
      ]}
    >
      {!isUser ? <CocoGuideAvatar size={32} style={styles.avatar} /> : null}
      <View style={[styles.bubble, isUser ? styles.bubbleUser : styles.bubbleBot]}>
        {label ? (
          <Text style={[styles.label, isUser && { color: 'rgba(255,255,255,0.75)' }]}>{label}</Text>
        ) : null}
        <Text style={[styles.text, isUser && styles.textUser]}>{text}</Text>
      </View>
    </Animated.View>
  );
}

// Gentle 3-dot typing indicator while CocoGuide prepares the next scripted message.
export function TypingBubble() {
  const d1 = useRef(new Animated.Value(0.3)).current;
  const d2 = useRef(new Animated.Value(0.3)).current;
  const d3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = (val, delay) =>
      Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(val, { toValue: 1, duration: 320, useNativeDriver: true }),
          Animated.timing(val, { toValue: 0.3, duration: 320, useNativeDriver: true }),
          Animated.delay(240),
        ])
      );
    const a1 = pulse(d1, 0);
    const a2 = pulse(d2, 160);
    const a3 = pulse(d3, 320);
    a1.start();
    a2.start();
    a3.start();
    return () => {
      a1.stop();
      a2.stop();
      a3.stop();
    };
  }, [d1, d2, d3]);

  return (
    <View style={[styles.row, styles.rowBot]}>
      <CocoGuideAvatar size={32} style={styles.avatar} />
      <View style={[styles.bubble, styles.bubbleBot, styles.typingBubble]}>
        {[d1, d2, d3].map((v, idx) => (
          <Animated.View key={idx} style={[styles.dot, { opacity: v }]} />
        ))}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', marginBottom: 12, alignItems: 'flex-end' },
  rowUser: { justifyContent: 'flex-end' },
  rowBot: { justifyContent: 'flex-start' },
  avatar: { marginRight: 8, marginBottom: 2 },
  bubble: {
    maxWidth: '80%',
    borderRadius: 20,
    paddingHorizontal: 15,
    paddingVertical: 11,
  },
  bubbleUser: {
    backgroundColor: colors.green,
    borderBottomRightRadius: 6,
  },
  bubbleBot: {
    backgroundColor: colors.white,
    borderBottomLeftRadius: 6,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadow.soft,
  },
  label: {
    fontFamily: fonts.bold,
    fontSize: 10.5,
    letterSpacing: 0.6,
    color: colors.green,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  text: { ...type.body, fontSize: 14.5, lineHeight: 21, color: colors.text },
  textUser: { color: colors.white },
  typingBubble: { flexDirection: 'row', alignItems: 'center', paddingVertical: 14, paddingHorizontal: 16 },
  dot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: colors.green, marginHorizontal: 3 },
});
