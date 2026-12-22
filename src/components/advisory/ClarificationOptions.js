import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PressableScale from '../PressableScale';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

// Displays large, farmer-friendly tap buttons for the current clarification question.
export default function ClarificationOptions({ questionIndex, maxQuestions = 3, options, onSelect }) {
  if (!options || !options.length) return null;

  return (
    <View style={styles.wrap}>
      <Text style={styles.hint}>
        Tap an answer (Question {questionIndex + 1} of {maxQuestions})
      </Text>
      {options.map((opt) => {
        const isUnknown = opt === "I don't know";
        return (
          <PressableScale
            key={opt}
            scaleTo={0.98}
            onPress={() => onSelect(opt)}
            style={[styles.btn, isUnknown && styles.btnUnknown]}
          >
            <View style={[styles.iconWrap, isUnknown && styles.iconUnknown]}>
              <Ionicons
                name={isUnknown ? 'help-outline' : 'checkmark-circle-outline'}
                size={18}
                color={isUnknown ? colors.textSecondary : colors.green}
              />
            </View>
            <Text style={[styles.label, isUnknown && styles.labelUnknown]}>{opt}</Text>
            <Ionicons name="chevron-forward" size={16} color={isUnknown ? colors.textMuted : colors.green} />
          </PressableScale>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginLeft: 40, marginBottom: 14 },
  hint: { ...type.caption, color: colors.textSecondary, fontFamily: fonts.semibold, marginBottom: 8 },
  btn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 16,
    paddingHorizontal: 14,
    paddingVertical: 13,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    ...shadow.soft,
  },
  btnUnknown: {
    backgroundColor: '#F3F5F2',
    borderColor: colors.border,
  },
  iconWrap: {
    width: 30,
    height: 30,
    borderRadius: 10,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  iconUnknown: { backgroundColor: '#E6EAE5' },
  label: { fontFamily: fonts.bold, fontSize: 14, color: colors.forest, flex: 1 },
  labelUnknown: { color: colors.textSecondary, fontFamily: fonts.semibold },
});
