import React, { useEffect, useRef } from 'react';
import { View, Text, ActivityIndicator, StyleSheet, Animated } from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import PressableScale from './PressableScale';
import { colors, gradients } from '../theme/colors';
import { fonts } from '../theme/typography';

const variants = {
  primary: { fg: '#FFFFFF', gradient: gradients.forest },
  gold: { fg: colors.forestDeep, gradient: gradients.gold },
  light: { fg: colors.forest, gradient: ['#FFFFFF', '#F3F7F3'] },
  secondary: { fg: colors.forest, gradient: null, bg: colors.mint },
  outline: { fg: colors.forest, gradient: null, bg: 'transparent', border: colors.sage },
};

export default function PrimaryButton({
  label,
  onPress,
  icon,
  iconRight = true,
  variant = 'primary',
  loading,
  disabled,
  style,
  shake,
}) {
  const v = variants[variant] || variants.primary;
  const shakeX = useRef(new Animated.Value(0)).current;

  // Triggers a small horizontal shake whenever the `shake` counter changes.
  useEffect(() => {
    if (!shake) return;
    Animated.sequence([
      Animated.timing(shakeX, { toValue: 8, duration: 60, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: -8, duration: 80, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 5, duration: 70, useNativeDriver: true }),
      Animated.timing(shakeX, { toValue: 0, duration: 60, useNativeDriver: true }),
    ]).start();
  }, [shake, shakeX]);

  const content = (
    <View style={styles.inner}>
      {loading ? (
        <ActivityIndicator color={v.fg} />
      ) : (
        <>
          {icon && !iconRight ? <Ionicons name={icon} size={20} color={v.fg} style={{ marginRight: 8 }} /> : null}
          <Text style={[styles.label, { color: v.fg }]}>{label}</Text>
          {icon && iconRight ? <Ionicons name={icon} size={20} color={v.fg} style={{ marginLeft: 8 }} /> : null}
        </>
      )}
    </View>
  );

  const shadow = variant === 'primary' || variant === 'gold' ? styles.shadow : null;

  return (
    <Animated.View style={[{ transform: [{ translateX: shakeX }] }, style]}>
      <PressableScale
        onPress={onPress}
        disabled={disabled || loading}
        scaleTo={0.98}
        style={[styles.btn, shadow, disabled && { opacity: 0.55 }]}
      >
        {v.gradient ? (
          <LinearGradient colors={v.gradient} start={{ x: 0, y: 0 }} end={{ x: 1, y: 1 }} style={styles.fill}>
            {content}
          </LinearGradient>
        ) : (
          <View
            style={[
              styles.fill,
              { backgroundColor: v.bg },
              v.border ? { borderWidth: 1.5, borderColor: v.border } : null,
            ]}
          >
            {content}
          </View>
        )}
      </PressableScale>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  btn: { borderRadius: 18, overflow: 'visible' },
  fill: { borderRadius: 18, minHeight: 56, justifyContent: 'center', paddingHorizontal: 22 },
  inner: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center' },
  label: { fontFamily: fonts.bold, fontSize: 16, letterSpacing: 0.1 },
  shadow: {
    shadowColor: '#0B2A22',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.22,
    shadowRadius: 14,
    elevation: 6,
  },
});
