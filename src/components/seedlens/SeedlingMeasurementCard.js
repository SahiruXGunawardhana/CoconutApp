import React, { useState } from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { MEASUREMENT_INFO } from '../../data/seedLensDemoData';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

// 2x2 interactive physical trait measurement grid; tapping any card reveals a plain explanation.
export default function SeedlingMeasurementCard({ measurements }) {
  const [selectedKey, setSelectedKey] = useState(null);
  if (!measurements) return null;

  const entries = [
    { key: 'height', value: `${measurements.height} cm` },
    { key: 'collarGirth', value: `${measurements.collarGirth} cm` },
    { key: 'leafCount', value: `${measurements.leafCount}` },
    { key: 'splitLeaves', value: `${measurements.splitLeaves}` },
  ];

  const activeInfo = selectedKey ? MEASUREMENT_INFO[selectedKey] : null;

  return (
    <View>
      <View style={styles.grid}>
        {entries.map((e) => {
          const info = MEASUREMENT_INFO[e.key];
          const active = selectedKey === e.key;
          return (
            <Pressable
              key={e.key}
              onPress={() => setSelectedKey(active ? null : e.key)}
              style={[styles.tile, active && styles.tileActive]}
            >
              <View style={styles.tileTop}>
                <View style={styles.iconBox}>
                  <Ionicons name={info.icon} size={16} color={colors.green} />
                </View>
                <Ionicons
                  name={active ? 'information-circle' : 'information-circle-outline'}
                  size={16}
                  color={active ? colors.green : colors.textMuted}
                />
              </View>
              <Text style={styles.val}>{e.value}</Text>
              <Text style={styles.label}>{info.label}</Text>
            </Pressable>
          );
        })}
      </View>

      {activeInfo ? (
        <View style={styles.explainBox}>
          <Ionicons name="bulb-outline" size={16} color={colors.green} style={{ marginTop: 1 }} />
          <Text style={styles.explainText}>
            <Text style={{ fontFamily: fonts.bold, color: colors.forest }}>{activeInfo.label}: </Text>
            {activeInfo.explanation}
          </Text>
        </View>
      ) : (
        <Text style={styles.hint}>Tap any measurement card for a short explanation.</Text>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  grid: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -5 },
  tile: {
    width: '47%',
    flexGrow: 1,
    margin: 5,
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 14,
    borderWidth: 1.5,
    borderColor: 'transparent',
    ...shadow.soft,
  },
  tileActive: { borderColor: colors.green, backgroundColor: '#F5FBF6' },
  tileTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  iconBox: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  val: { fontFamily: fonts.extrabold, fontSize: 22, color: colors.forest, marginTop: 10, letterSpacing: -0.4 },
  label: { ...type.caption, fontFamily: fonts.semibold, color: colors.textSecondary, marginTop: 2 },
  explainBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.mint,
    borderRadius: 14,
    padding: 12,
    marginTop: 8,
  },
  explainText: { ...type.caption, color: colors.text, marginLeft: 8, flex: 1, lineHeight: 18 },
  hint: { ...type.caption, color: colors.textMuted, fontSize: 11.5, marginTop: 6, marginLeft: 4 },
});
