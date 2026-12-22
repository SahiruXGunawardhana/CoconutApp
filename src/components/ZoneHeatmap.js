import React from 'react';
import { View, Text, Image, StyleSheet } from 'react-native';
import { fonts } from '../theme/typography';
import { colors } from '../theme/colors';

// Colour-coded zone heatmap. `variant="overlay"` tints zones over an image;
// `variant="map"` draws an opaque index-style map. Simulated demonstration data.
export default function ZoneHeatmap({
  grid,
  width,
  colorFor,
  image,
  variant = 'overlay',
  tag = 'SAMPLE VISUALIZATION',
}) {
  const rows = grid.length;
  const cols = grid[0].length;
  const cellW = width / cols;
  const height = Math.round(width * 0.72);
  const cellH = height / rows;

  return (
    <View style={[styles.wrap, { width, height }]}>
      {variant === 'overlay' && image ? (
        <>
          <Image source={image} style={StyleSheet.absoluteFill} resizeMode="cover" />
          <View style={[StyleSheet.absoluteFill, { backgroundColor: 'rgba(8,32,26,0.38)' }]} />
        </>
      ) : (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: colors.forestDeep }]} />
      )}

      {grid.map((row, r) =>
        row.map((v, c) => (
          <View
            key={`${r}-${c}`}
            style={{
              position: 'absolute',
              left: c * cellW + 1.5,
              top: r * cellH + 1.5,
              width: cellW - 3,
              height: cellH - 3,
              borderRadius: 7,
              backgroundColor: colorFor(v),
              opacity: variant === 'overlay' ? 0.62 : 0.95,
            }}
          />
        ))
      )}

      <View style={styles.tag}>
        <Text style={styles.tagText}>{tag}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderRadius: 18, overflow: 'hidden' },
  tag: {
    position: 'absolute',
    left: 8,
    top: 8,
    backgroundColor: 'rgba(8,32,26,0.78)',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagText: { fontFamily: fonts.bold, fontSize: 9, letterSpacing: 0.8, color: '#fff' },
});
