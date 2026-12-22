import React, { useEffect, useMemo, useRef, useState } from 'react';
import { View, Text, Image, Pressable, StyleSheet, Animated, Easing } from 'react-native';
import Svg, { Path, Circle, Line } from 'react-native-svg';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../theme/colors';
import { fonts, type } from '../theme/typography';
import { aerialGrid, aerialHotspots, stressLegend, images, getPalm, palmStatus } from '../data/mockData';

const COLS = aerialGrid[0].length;
const ROWS = aerialGrid.length;

const BLOCK_SPLIT_ROW = 5; // North Block above, South / East Blocks below
const BLOCK_SPLIT_COL = 5; // South Block left, East Block right

// Deterministic pseudo-random for stable crown shapes.
const jitter = (r, c, k) => {
  const x = Math.sin((r + 1) * 12.9898 + (c + 1) * 78.233 + k * 37.719) * 43758.5453;
  return x - Math.floor(x);
};

const crownPath = (cx, cy, radius, r, c) => {
  let d = '';
  const spokes = 7;
  for (let k = 0; k < spokes; k += 1) {
    const a = (k / spokes) * Math.PI * 2 + jitter(r, c, 1) * 1.2;
    const len = radius * (0.8 + jitter(r, c, k + 2) * 0.35);
    d += `M ${cx.toFixed(1)} ${cy.toFixed(1)} L ${(cx + Math.cos(a) * len).toFixed(1)} ${(cy + Math.sin(a) * len).toFixed(1)} `;
  }
  return d;
};

export default function AerialStressMap({ width }) {
  const cell = width / COLS;
  const height = cell * ROWS;
  const [selected, setSelected] = useState(null);

  const scan = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const a = Animated.loop(
      Animated.sequence([
        Animated.timing(scan, { toValue: 1, duration: 3800, easing: Easing.inOut(Easing.quad), useNativeDriver: true }),
        Animated.timing(scan, { toValue: 0, duration: 0, useNativeDriver: true }),
        Animated.delay(600),
      ])
    );
    const b = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 1300, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 1300, useNativeDriver: true }),
      ])
    );
    a.start();
    b.start();
    return () => {
      a.stop();
      b.stop();
    };
  }, [scan, pulse]);

  const paths = useMemo(() => {
    const out = ['', '', ''];
    const dots = [[], [], []];
    aerialGrid.forEach((row, r) =>
      row.forEach((lvl, c) => {
        const cx = c * cell + cell / 2;
        const cy = r * cell + cell / 2;
        const radius = cell * (lvl === 0 ? 0.36 : 0.42);
        out[lvl] += crownPath(cx, cy, radius, r, c);
        dots[lvl].push({ cx, cy });
      })
    );
    return { out, dots };
  }, [cell]);

  const strokeColors = [stressLegend[0].color, stressLegend[1].color, stressLegend[2].color];

  const onPress = (e) => {
    const { locationX, locationY } = e.nativeEvent;
    const c = Math.min(COLS - 1, Math.max(0, Math.floor(locationX / cell)));
    const r = Math.min(ROWS - 1, Math.max(0, Math.floor(locationY / cell)));
    setSelected({ r, c, level: aerialGrid[r][c], palm: getPalm(r, c) });
  };

  return (
    <View>
      <Pressable onPress={onPress}>
        <View style={[styles.map, { width, height }]}>
          <Image source={images.aerial} style={StyleSheet.absoluteFill} resizeMode="cover" pointerEvents="none" />
          <View pointerEvents="none" style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,32,26,0.52)' }]} />

          {/* palm crowns */}
          <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
            {[0, 1, 2].map((lvl) => (
              <React.Fragment key={lvl}>
                <Path
                  d={paths.out[lvl]}
                  stroke={strokeColors[lvl]}
                  strokeOpacity={lvl === 0 ? 0.75 : 1}
                  strokeWidth={lvl === 0 ? 1.4 : 1.9}
                  strokeLinecap="round"
                  fill="none"
                />
                {paths.dots[lvl].map((p, i) => (
                  <Circle key={i} cx={p.cx} cy={p.cy} r={lvl === 0 ? 1.6 : 2.4} fill={strokeColors[lvl]} />
                ))}
              </React.Fragment>
            ))}
          </Svg>

          {/* plantation block dividers */}
          <Svg width={width} height={height} style={StyleSheet.absoluteFill} pointerEvents="none">
            <Line x1={0} y1={BLOCK_SPLIT_ROW * cell} x2={width} y2={BLOCK_SPLIT_ROW * cell} stroke="rgba(255,255,255,0.55)" strokeWidth={1.2} strokeDasharray="5 5" />
            <Line x1={BLOCK_SPLIT_COL * cell} y1={BLOCK_SPLIT_ROW * cell} x2={BLOCK_SPLIT_COL * cell} y2={height} stroke="rgba(255,255,255,0.55)" strokeWidth={1.2} strokeDasharray="5 5" />
          </Svg>
          <View pointerEvents="none" style={[styles.blockTag, { right: 8, top: 8 }]}>
            <Text style={styles.blockTagText}>NORTH BLOCK</Text>
          </View>
          <View pointerEvents="none" style={[styles.blockTag, { left: 8, top: BLOCK_SPLIT_ROW * cell + 6 }]}>
            <Text style={styles.blockTagText}>SOUTH BLOCK</Text>
          </View>
          <View pointerEvents="none" style={[styles.blockTag, { left: BLOCK_SPLIT_COL * cell + 8, top: BLOCK_SPLIT_ROW * cell + 6 }]}>
            <Text style={styles.blockTagText}>EAST BLOCK</Text>
          </View>

          {/* pulsing halos for stressed palms */}
          <Animated.View
            pointerEvents="none"
            style={[
              StyleSheet.absoluteFill,
              { opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.25, 0.8] }) },
            ]}
          >
            <Svg width={width} height={height}>
              {[1, 2].map((lvl) =>
                paths.dots[lvl].map((p, i) => (
                  <Circle key={`${lvl}-${i}`} cx={p.cx} cy={p.cy} r={cell * 0.5} fill={strokeColors[lvl]} fillOpacity={0.28} />
                ))
              )}
            </Svg>
          </Animated.View>

          {/* scan line */}
          <Animated.View
            pointerEvents="none"
            style={[
              styles.scan,
              {
                transform: [{ translateY: scan.interpolate({ inputRange: [0, 1], outputRange: [-30, height] }) }],
                opacity: scan.interpolate({ inputRange: [0, 0.05, 0.95, 1], outputRange: [0, 1, 1, 0] }),
              },
            ]}
          >
            <LinearGradient
              colors={['rgba(127,211,160,0)', 'rgba(127,211,160,0.35)', 'rgba(127,211,160,0)']}
              style={{ flex: 1 }}
            />
            <View style={styles.scanLine} />
          </Animated.View>

          {/* hotspot markers */}
          {aerialHotspots.map((h) => (
            <View
              key={h.id}
              pointerEvents="none"
              style={[
                styles.hotspot,
                {
                  left: h.col * cell - 18,
                  top: h.row * cell - 18,
                  borderColor: h.level === 2 ? stressLegend[2].color : stressLegend[1].color,
                },
              ]}
            >
              <Text style={styles.hotspotText}>{h.id}</Text>
            </View>
          ))}

          {/* selected cell */}
          {selected ? (
            <View
              pointerEvents="none"
              style={[
                styles.selected,
                { left: selected.c * cell, top: selected.r * cell, width: cell, height: cell, borderColor: strokeColors[selected.level] },
              ]}
            />
          ) : null}

          <View style={styles.simTag} pointerEvents="none">
            <Ionicons name="radio-outline" size={12} color="#fff" />
            <Text style={styles.simTagText}>SIMULATED VIEW</Text>
          </View>
        </View>
      </Pressable>

      {/* legend */}
      <View style={styles.legend}>
        {stressLegend.map((l) => (
          <View key={l.level} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: l.color }]} />
            <Text style={styles.legendText}>{l.label}</Text>
          </View>
        ))}
      </View>

      {selected ? (
        <View style={styles.panel}>
          <View style={styles.panelRow}>
            <View style={styles.panelIcon}>
              <Ionicons name="location" size={16} color={colors.green} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.panelLabel}>Palm Location</Text>
              <Text style={styles.panelValue}>{selected.palm.id}</Text>
            </View>
          </View>
          <View style={[styles.panelRow, { marginTop: 10 }]}>
            <View style={[styles.panelIcon, { backgroundColor: strokeColors[selected.level] + '33' }]}>
              <Ionicons name={palmStatus[selected.level].icon} size={16} color={strokeColors[selected.level]} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.panelLabel}>Health Status</Text>
              <Text style={styles.panelValue}>{palmStatus[selected.level].label}</Text>
            </View>
          </View>
          <View style={styles.panelAction}>
            <Ionicons name="bulb-outline" size={15} color={colors.green} />
            <Text style={styles.panelActionText}>{palmStatus[selected.level].action}</Text>
          </View>
          <Text style={styles.panelFoot}>Demo ID only. Not a GPS location or a real plantation record.</Text>
        </View>
      ) : (
        <View style={styles.readout}>
          <Ionicons name="finger-print-outline" size={16} color={colors.green} />
          <Text style={styles.readoutText}>Tap a palm on the map to see its sample location and status.</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  map: { borderRadius: 20, overflow: 'hidden', backgroundColor: colors.forestDeep },
  scan: { position: 'absolute', left: 0, right: 0, height: 30 },
  scanLine: { position: 'absolute', left: 0, right: 0, bottom: 0, height: 1.5, backgroundColor: 'rgba(168,230,190,0.9)' },
  hotspot: {
    position: 'absolute',
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(8,32,26,0.35)',
  },
  hotspotText: { fontFamily: fonts.extrabold, fontSize: 10, color: '#fff' },
  selected: { position: 'absolute', borderWidth: 2, borderRadius: 6 },
  simTag: {
    position: 'absolute',
    top: 10,
    left: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(8,32,26,0.7)',
    paddingHorizontal: 9,
    paddingVertical: 5,
    borderRadius: 999,
  },
  simTagText: { fontFamily: fonts.bold, fontSize: 9.5, color: '#fff', letterSpacing: 0.8, marginLeft: 5 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', marginTop: 14 },
  legendItem: { flexDirection: 'row', alignItems: 'center', marginRight: 14, marginBottom: 4 },
  legendDot: { width: 10, height: 10, borderRadius: 5, marginRight: 6 },
  legendText: { ...type.caption, color: colors.text, fontFamily: fonts.semibold },
  readout: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginTop: 10,
  },
  blockTag: {
    position: 'absolute',
    backgroundColor: 'rgba(8,32,26,0.62)',
    paddingHorizontal: 7,
    paddingVertical: 3,
    borderRadius: 6,
  },
  blockTagText: { fontFamily: fonts.bold, fontSize: 8.5, letterSpacing: 0.8, color: 'rgba(255,255,255,0.9)' },
  panel: { backgroundColor: colors.mint, borderRadius: 18, padding: 14, marginTop: 10 },
  panelRow: { flexDirection: 'row', alignItems: 'center' },
  panelIcon: { width: 34, height: 34, borderRadius: 12, backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', marginRight: 12 },
  panelLabel: { ...type.caption, color: colors.textSecondary, fontSize: 11 },
  panelValue: { fontFamily: fonts.bold, fontSize: 14.5, color: colors.forest },
  panelAction: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.7)', borderRadius: 12, paddingHorizontal: 12, paddingVertical: 9, marginTop: 12 },
  panelActionText: { ...type.caption, fontFamily: fonts.semibold, color: colors.text, marginLeft: 8, flex: 1 },
  panelFoot: { ...type.caption, color: colors.textMuted, fontSize: 10.5, marginTop: 8 },
  readoutText: { ...type.caption, color: colors.forest, marginLeft: 8, flex: 1, fontFamily: fonts.semibold },
});
