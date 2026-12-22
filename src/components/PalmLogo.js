import React from 'react';
import Svg, { Path, Circle, G } from 'react-native-svg';

// Builds the SVG path data of a single arching coconut frond (rib + leaflets),
// pointing right from (0,0). Mirror / rotate it with transforms.
export const frondPath = ({ length = 100, leaflets = 16, leafLen = 22, spread = 0.9 } = {}) => {
  const p0 = { x: 0, y: 0 };
  const c = { x: length * 0.55, y: -length * 0.38 };
  const p2 = { x: length, y: length * 0.22 };

  const bez = (t) => ({
    x: (1 - t) * (1 - t) * p0.x + 2 * (1 - t) * t * c.x + t * t * p2.x,
    y: (1 - t) * (1 - t) * p0.y + 2 * (1 - t) * t * c.y + t * t * p2.y,
  });
  const tan = (t) => {
    const dx = 2 * (1 - t) * (c.x - p0.x) + 2 * t * (p2.x - c.x);
    const dy = 2 * (1 - t) * (c.y - p0.y) + 2 * t * (p2.y - c.y);
    const m = Math.sqrt(dx * dx + dy * dy) || 1;
    return { x: dx / m, y: dy / m };
  };

  let d = `M ${p0.x.toFixed(1)} ${p0.y.toFixed(1)} Q ${c.x.toFixed(1)} ${c.y.toFixed(1)} ${p2.x.toFixed(1)} ${p2.y.toFixed(1)}`;
  const theta = spread; // leaflet angle from the rib (radians)
  for (let i = 1; i <= leaflets; i += 1) {
    const t = 0.1 + (0.9 * i) / leaflets;
    const pt = bez(Math.min(t, 1));
    const T = tan(Math.min(t, 1));
    const N = { x: -T.y, y: T.x };
    const taper = Math.min(1, t * 4) * (1 - 0.7 * t);
    const L = leafLen * taper;
    [-1, 1].forEach((side) => {
      const dir = {
        x: Math.cos(theta) * T.x + side * Math.sin(theta) * N.x,
        y: Math.cos(theta) * T.y + side * Math.sin(theta) * N.y,
      };
      d += ` M ${pt.x.toFixed(1)} ${pt.y.toFixed(1)} L ${(pt.x + dir.x * L).toFixed(1)} ${(pt.y + dir.y * L).toFixed(1)}`;
    });
  }
  return d;
};

// Decorative frond used as a botanical texture.
export function FrondSvg({
  size = 220,
  color = '#FFFFFF',
  opacity = 0.08,
  rotate = 0,
  mirror = false,
  style,
}) {
  const length = size * 0.9;
  const d = frondPath({ length, leaflets: 18, leafLen: size * 0.2 });
  return (
    <Svg width={size} height={size} viewBox={`${-size * 0.05} ${-size * 0.45} ${size} ${size}`} style={style}>
      <G transform={`${mirror ? `translate(${size * 0.9} 0) scale(-1 1)` : ''} rotate(${rotate})`}>
        <Path d={d} stroke={color} strokeOpacity={opacity} strokeWidth={size * 0.012} strokeLinecap="round" fill="none" />
      </G>
    </Svg>
  );
}

// CocoPulse logo mark: minimalist coconut palm with a pulse accent.
export default function PalmLogo({ size = 120, palm = '#F3E6C9', accent = '#D3AB68', trunk }) {
  const trunkColor = trunk || palm;
  const frond = frondPath({ length: 62, leaflets: 11, leafLen: 15, spread: 0.85 });
  const cx = 60;
  const cy = 52;
  return (
    <Svg width={size} height={size} viewBox="0 0 120 120">
      {/* trunk */}
      <Path
        d="M 56 112 Q 62 84 60 56 L 65 56 Q 69 86 66 112 Z"
        fill={trunkColor}
        opacity={0.95}
      />
      {/* fronds */}
      <G transform={`translate(${cx} ${cy})`}>
        <Path d={frond} transform="rotate(-62)" stroke={palm} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <Path d={frond} transform="rotate(-18)" stroke={palm} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <Path d={frond} transform="rotate(26)" stroke={palm} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <Path d={frond} transform="scale(-1 1) rotate(-62)" stroke={palm} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <Path d={frond} transform="scale(-1 1) rotate(-18)" stroke={palm} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <Path d={frond} transform="scale(-1 1) rotate(26)" stroke={palm} strokeWidth={2.4} strokeLinecap="round" fill="none" />
        <Path d={frond} transform="rotate(-92) scale(0.8)" stroke={palm} strokeWidth={2.6} strokeLinecap="round" fill="none" />
      </G>
      {/* coconuts */}
      <Circle cx={56.5} cy={58} r={4.6} fill={accent} />
      <Circle cx={65.5} cy={58.5} r={4.6} fill={accent} />
      <Circle cx={61} cy={64} r={4.6} fill={accent} />
    </Svg>
  );
}
