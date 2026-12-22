import React, { useEffect, useRef } from 'react';
import { Modal, View, Text, Pressable, StyleSheet, Animated, ScrollView } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PrimaryButton from './PrimaryButton';
import StatusBadge from './StatusBadge';
import { colors } from '../theme/colors';
import { type } from '../theme/typography';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

// Bottom-sheet style informational modal. Android back button closes it.
export default function InfoModal({
  visible,
  onClose,
  icon = 'information-circle-outline',
  accent = colors.green,
  tint = colors.mint,
  badge,
  badgeTone = 'amber',
  title,
  message,
  bullets,
  footnote,
  children,
  actionLabel = 'Got it',
}) {
  const insets = useSafeAreaInsets();
  const anim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (visible) {
      anim.setValue(0);
      Animated.spring(anim, { toValue: 1, useNativeDriver: true, speed: 14, bounciness: 5 }).start();
    }
  }, [visible, anim]);

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose} statusBarTranslucent>
      <View style={styles.backdrop}>
        <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
        <Animated.View
          style={[
            styles.sheet,
            { paddingBottom: Math.max(insets.bottom, 12) + 14 },
            {
              transform: [{ translateY: anim.interpolate({ inputRange: [0, 1], outputRange: [80, 0] }) }],
              opacity: anim,
            },
          ]}
        >
          <View style={styles.handle} />
          <ScrollView showsVerticalScrollIndicator={false} bounces={false}>
            <View style={[styles.iconWrap, { backgroundColor: tint }]}>
              <Ionicons name={icon} size={34} color={accent} />
            </View>
            {badge ? <StatusBadge label={badge} tone={badgeTone} style={{ alignSelf: 'center', marginBottom: 10 }} /> : null}
            <Text style={styles.title}>{title}</Text>
            {message ? <Text style={styles.message}>{message}</Text> : null}

            {bullets && bullets.length ? (
              <View style={styles.bullets}>
                {bullets.map((b) => (
                  <View key={b} style={styles.bulletRow}>
                    <View style={[styles.bulletIcon, { backgroundColor: tint }]}>
                      <Ionicons name="checkmark" size={13} color={accent} />
                    </View>
                    <Text style={styles.bulletText}>{b}</Text>
                  </View>
                ))}
              </View>
            ) : null}

            {children}

            {footnote ? <Text style={styles.footnote}>{footnote}</Text> : null}
          </ScrollView>
          <PrimaryButton label={actionLabel} onPress={onClose} style={{ marginTop: 18 }} />
        </Animated.View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: colors.overlay, justifyContent: 'flex-end' },
  sheet: {
    backgroundColor: colors.white,
    borderTopLeftRadius: 32,
    borderTopRightRadius: 32,
    paddingHorizontal: 24,
    paddingTop: 12,
    maxHeight: '86%',
  },
  handle: { alignSelf: 'center', width: 44, height: 5, borderRadius: 3, backgroundColor: '#DDE4DD', marginBottom: 18 },
  iconWrap: { alignSelf: 'center', width: 76, height: 76, borderRadius: 26, alignItems: 'center', justifyContent: 'center', marginBottom: 14 },
  title: { ...type.h1, fontSize: 23, lineHeight: 29, textAlign: 'center', color: colors.text },
  message: { ...type.body, color: colors.textSecondary, textAlign: 'center', marginTop: 8 },
  bullets: { marginTop: 18, backgroundColor: '#F7F9F6', borderRadius: 18, padding: 14 },
  bulletRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 6 },
  bulletIcon: { width: 22, height: 22, borderRadius: 11, alignItems: 'center', justifyContent: 'center', marginRight: 10 },
  bulletText: { ...type.bodyStrong, color: colors.text, flex: 1 },
  footnote: { ...type.caption, color: colors.textMuted, textAlign: 'center', marginTop: 14 },
});
