import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Circle, Rect, G } from 'react-native-svg';
import { colors } from '../../theme/colors';

// Friendly CocoGuide chatbot icon: rounded speech bubble with minimalist coconut palm silhouette.
export default function CocoGuideAvatar({ size = 44, variant = 'forest', style }) {
  const isLight = variant === 'light';
  const bubbleFill = isLight ? colors.mint : colors.forest;
  const bubbleAccent = isLight ? '#D7E9DC' : colors.green;
  const palmColor = isLight ? colors.forest : '#EAF3EC';
  const nutColor = colors.gold;

  return (
    <View style={[{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }, style]}>
      <Svg width={size} height={size} viewBox="0 0 64 64">
        {/* Soft outer rounded chat bubble */}
        <Path
          d="M 12 14 C 12 8.5 16.5 4 22 4 H 46 C 53.7 4 60 10.3 60 18 V 36 C 60 43.7 53.7 50 46 50 H 25 L 13.5 58.5 C 12 59.6 10 58.5 10 56.7 V 49.4 C 6.4 47.1 4 43 4 38.4 V 22 C 4 17.6 7.6 14 12 14 Z"
          fill={bubbleFill}
        />
        {/* Subtle inner highlight ring */}
        <Rect
          x={10}
          y={9}
          width={44}
          height={35}
          rx={14}
          fill={bubbleAccent}
          opacity={isLight ? 0.55 : 0.4}
        />

        {/* Minimalist coconut palm inside the chat bubble */}
        <G transform="translate(32, 26)">
          {/* Curved slender trunk */}
          <Path
            d="M -1.5 15 Q 0.5 6 0 -2 L 2.2 -2 Q 3.2 6 2 15 Z"
            fill={palmColor}
          />
          {/* Graceful coconut fronds */}
          <Path
            d="M 1 -2 Q -7 -11 -16 -5"
            stroke={palmColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 1 -2 Q -9 -5 -15 3"
            stroke={palmColor}
            strokeWidth={2.2}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 1 -2 Q 9 -11 17 -5"
            stroke={palmColor}
            strokeWidth={2.5}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 1 -2 Q 11 -5 16 3"
            stroke={palmColor}
            strokeWidth={2.2}
            strokeLinecap="round"
            fill="none"
          />
          <Path
            d="M 1 -2 Q -2 -13 4 -15"
            stroke={palmColor}
            strokeWidth={2.3}
            strokeLinecap="round"
            fill="none"
          />
          {/* Tiny coconut cluster */}
          <Circle cx={-1.2} cy={0.5} r={2.2} fill={nutColor} />
          <Circle cx={3.0} cy={0.8} r={2.2} fill={nutColor} />
          <Circle cx={0.9} cy={3.4} r={2.1} fill={nutColor} />
        </G>
      </Svg>
    </View>
  );
}
