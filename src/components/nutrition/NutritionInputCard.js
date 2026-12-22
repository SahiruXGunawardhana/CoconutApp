import React from 'react';
import { View, Text, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

// Collapsible rounded card used on the Nutrition Assessment form.
export default function NutritionInputCard({
  icon,
  title,
  subtitle,
  summary,
  expanded,
  onToggle,
  badge,
  children,
  style,
}) {
  return (
    <View style={[styles.card, style]}>
      <Pressable onPress={onToggle} style={styles.header} accessibilityRole="button">
        <View style={styles.iconTile}>
          <Ionicons name={icon} size={22} color={colors.green} />
        </View>
        <View style={styles.headerText}>
          <View style={styles.titleRow}>
            <Text style={styles.title} numberOfLines={1}>{title}</Text>
            {badge ? (
              <View style={styles.badge}>
                <Text style={styles.badgeText}>{badge}</Text>
              </View>
            ) : null}
          </View>
          <Text style={styles.subtitle} numberOfLines={2}>
            {!expanded && summary ? summary : subtitle}
          </Text>
        </View>
        <View style={styles.chevron}>
          <Ionicons name={expanded ? 'chevron-up' : 'chevron-down'} size={18} color={colors.forest} />
        </View>
      </Pressable>

      {expanded ? <View style={styles.body}>{children}</View> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    marginBottom: 14,
    ...shadow.soft,
    borderWidth: 1,
    borderColor: 'rgba(18,61,50,0.05)',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  iconTile: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  headerText: { flex: 1, paddingRight: 8 },
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  title: { ...type.h3, color: colors.text },
  badge: {
    marginLeft: 8,
    backgroundColor: colors.mint,
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 999,
  },
  badgeText: { fontFamily: fonts.bold, fontSize: 10.5, color: colors.green },
  subtitle: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  chevron: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    paddingHorizontal: 16,
    paddingBottom: 18,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
});
