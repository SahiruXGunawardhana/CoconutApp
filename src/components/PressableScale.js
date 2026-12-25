import React, { useRef } from 'react';
import { Animated, Pressable, StyleSheet } from 'react-native';

const OUTER_KEYS = new Set([
  'flex',
  'flexGrow',
  'flexShrink',
  'flexBasis',
  'alignSelf',
  'margin',
  'marginTop',
  'marginBottom',
  'marginLeft',
  'marginRight',
  'marginHorizontal',
  'marginVertical',
  'width',
  'minWidth',
  'maxWidth',
]);

// Pressable with a subtle spring scale for tactile feedback.
// Layout/flex props stay on the outer Pressable so flex:1 buttons inside rows size equally.
export default function PressableScale({ children, style, onPress, scaleTo = 0.97, disabled, ...rest }) {
  const scale = useRef(new Animated.Value(1)).current;
  const animate = (to) =>
    Animated.spring(scale, { toValue: to, useNativeDriver: true, speed: 40, bounciness: 4 }).start();

  const flat = StyleSheet.flatten(style) || {};
  const outer = {};
  const inner = {};
  Object.keys(flat).forEach((k) => {
    if (OUTER_KEYS.has(k)) {
      outer[k] = flat[k];
    } else {
      inner[k] = flat[k];
    }
  });
  if (outer.flex !== undefined) {
    inner.flexGrow = 1;
  }

  return (
    <Pressable
      style={outer}
      onPress={onPress}
      disabled={disabled}
      onPressIn={() => animate(scaleTo)}
      onPressOut={() => animate(1)}
      {...rest}
    >
      <Animated.View style={[inner, { transform: [{ scale }] }]}>{children}</Animated.View>
    </Pressable>
  );
}
