import React from 'react';
import { View, Text, Image, Pressable, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import PressableScale from '../PressableScale';
import SeedlingIllustration from './SeedlingIllustration';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';

// Guided seedling photo slot (Front, Side, Top, Collar Close-Up) supporting
// Take Photo, Gallery upload, Sample illustration preview, Replace and Remove.
export default function SeedlingPhotoSlot({
  slot,
  photoState, // null | { type: 'user', uri } | { type: 'sample', variant }
  onTakePhoto,
  onPickGallery,
  onRemove,
  onPreview,
}) {
  const hasPhoto = Boolean(photoState);

  return (
    <View style={[styles.card, hasPhoto && styles.cardFilled]}>
      <View style={styles.headRow}>
        <View style={{ flex: 1 }}>
          <View style={styles.titleRow}>
            <Text style={styles.title}>{slot.title}</Text>
            <View style={[styles.reqBadge, slot.required ? styles.reqYes : styles.reqOpt]}>
              <Text style={[styles.reqText, slot.required ? styles.reqTextYes : styles.reqTextOpt]}>
                {slot.required ? 'Required' : 'Optional'}
              </Text>
            </View>
          </View>
          <Text style={styles.tip}>{slot.tip}</Text>
        </View>
        {hasPhoto ? (
          <Pressable onPress={onRemove} hitSlop={8} style={styles.removeBtn} accessibilityLabel={`Remove ${slot.title}`}>
            <Ionicons name="trash-outline" size={16} color={colors.alert} />
          </Pressable>
        ) : null}
      </View>

      {/* Preview area */}
      <Pressable onPress={hasPhoto && onPreview ? onPreview : undefined} style={styles.previewBox}>
        {photoState?.type === 'user' ? (
          <>
            <Image source={{ uri: photoState.uri }} style={styles.userImg} resizeMode="cover" />
            <View style={styles.tag}>
              <Ionicons name="eye-outline" size={12} color="#fff" />
              <Text style={styles.tagText}>Your photo · preview only</Text>
            </View>
          </>
        ) : photoState?.type === 'sample' ? (
          <SeedlingIllustration
            view={slot.viewKey}
            variant={photoState.variant}
            width={260}
            height={146}
            style={styles.illusFill}
          />
        ) : (
          <View style={styles.emptyGuide}>
            <SeedlingIllustration
              view={slot.viewKey}
              variant="gradeA"
              width={116}
              height={88}
              showBadge={false}
              style={{ opacity: 0.7 }}
            />
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.emptyTitle}>Guide: {slot.title}</Text>
              <Text style={styles.emptySub}>{slot.tip}</Text>
            </View>
          </View>
        )}
      </Pressable>

      {/* Action buttons */}
      <View style={styles.btnRow}>
        <PressableScale scaleTo={0.97} onPress={onTakePhoto} style={styles.btn}>
          <Ionicons name="camera-outline" size={16} color={colors.forest} />
          <Text style={styles.btnText}>{hasPhoto ? 'Retake' : 'Take Photo'}</Text>
        </PressableScale>
        <PressableScale scaleTo={0.97} onPress={onPickGallery} style={[styles.btn, { marginLeft: 8 }]}>
          <Ionicons name="images-outline" size={16} color={colors.forest} />
          <Text style={styles.btnText}>{hasPhoto ? 'Replace' : 'Gallery'}</Text>
        </PressableScale>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 14,
    marginBottom: 12,
    borderWidth: 1.5,
    borderColor: colors.border,
    ...shadow.soft,
  },
  cardFilled: { borderColor: colors.greenSoft },
  headRow: { flexDirection: 'row', alignItems: 'flex-start' },
  titleRow: { flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' },
  title: { ...type.h3, fontSize: 15, color: colors.text },
  reqBadge: { marginLeft: 8, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 999 },
  reqYes: { backgroundColor: colors.mint },
  reqOpt: { backgroundColor: '#EFF2EE' },
  reqText: { fontFamily: fonts.bold, fontSize: 10.5 },
  reqTextYes: { color: colors.green },
  reqTextOpt: { color: colors.textSecondary },
  tip: { ...type.caption, color: colors.textSecondary, marginTop: 2 },
  removeBtn: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.alertSoft,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 8,
  },

  previewBox: {
    marginTop: 12,
    height: 146,
    borderRadius: 16,
    overflow: 'hidden',
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
  },
  userImg: { width: '100%', height: '100%' },
  illusFill: { width: '100%', height: '100%', borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  tag: {
    position: 'absolute',
    left: 8,
    bottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(11,42,34,0.75)',
    paddingHorizontal: 9,
    paddingVertical: 4,
    borderRadius: 999,
  },
  tagText: { fontFamily: fonts.bold, fontSize: 10, color: '#fff', marginLeft: 5 },

  emptyGuide: {
    flex: 1,
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 16,
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: colors.sage,
  },
  emptyTitle: { fontFamily: fonts.bold, fontSize: 13, color: colors.forest },
  emptySub: { ...type.caption, color: colors.textSecondary, marginTop: 3 },

  btnRow: { flexDirection: 'row', marginTop: 10 },
  btn: {
    flex: 1,
    flexDirection: 'row',
    height: 42,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.mint,
    borderRadius: 13,
  },
  btnText: { fontFamily: fonts.bold, fontSize: 13, color: colors.forest, marginLeft: 6 },
});
