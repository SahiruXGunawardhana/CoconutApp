import React, { useCallback, useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Switch,
  Modal,
  Image,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  BackHandler,
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBadge from '../../components/StatusBadge';
import PrimaryButton from '../../components/PrimaryButton';
import PressableScale from '../../components/PressableScale';
import InfoModal from '../../components/InfoModal';
import SeedlingIllustration from '../../components/seedlens/SeedlingIllustration';
import SeedlingPhotoSlot from '../../components/seedlens/SeedlingPhotoSlot';
import SeedlingAnalysisOverlay from '../../components/seedlens/SeedlingAnalysisOverlay';
import useStatusBar from '../../utils/useStatusBar';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import {
  PHOTO_SLOTS,
  SELLER_VARIETY_OPTIONS,
  USER_ROLE_OPTIONS,
  DEMO_LOCATIONS,
  SEEDLENS_SCENARIOS,
  SEEDLENS_STRINGS,
  getSeedLensScenario,
} from '../../data/seedLensDemoData';
import { buildSeedLensRecord, formatCurrentDate } from '../../utils/seedLensHelpers';

const EMPTY_PHOTOS = { front: null, side: null, top: null, collar: null };

export default function SeedlingScanScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const [activeScenarioId, setActiveScenarioId] = useState(null);
  const [ageUnknown, setAgeUnknown] = useState(false);
  const [ageMonths, setAgeMonths] = useState('9');
  const [sellerVariety, setSellerVariety] = useState('Not Stated');
  const [nurseryName, setNurseryName] = useState('');
  const [userRole, setUserRole] = useState('Farmer');
  const [location, setLocation] = useState(DEMO_LOCATIONS[0]);
  const [scaleConfirmed, setScaleConfirmed] = useState(false);
  const [photos, setPhotos] = useState(EMPTY_PHOTOS);

  const [error, setError] = useState('');
  const [shake, setShake] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [previewItem, setPreviewItem] = useState(null);
  const [customNoticeModal, setCustomNoticeModal] = useState(false);

  const currentDate = formatCurrentDate();

  const loadScenario = useCallback((scenarioId) => {
    const sc = getSeedLensScenario(scenarioId);
    if (!sc) return;
    setActiveScenarioId(sc.id);
    setAgeUnknown(sc.inputs.ageUnknown);
    setAgeMonths(sc.inputs.ageMonths !== null ? String(sc.inputs.ageMonths) : '');
    setSellerVariety(sc.inputs.sellerVariety);
    setNurseryName(sc.inputs.nurseryName);
    setUserRole(sc.inputs.userRole);
    setLocation(sc.inputs.location);
    setScaleConfirmed(sc.inputs.scaleCardConfirmed);

    const nextPhotos = { ...EMPTY_PHOTOS };
    sc.inputs.sampleSlots.forEach((slotId) => {
      nextPhotos[slotId] = { type: 'sample', variant: sc.illustrationVariant };
    });
    setPhotos(nextPhotos);
    setError('');
  }, []);

  // Reset or prefill scenario when navigating here.
  useEffect(() => {
    if (route.params?.loadScenarioId) {
      loadScenario(route.params.loadScenarioId);
    } else if (route.params?.resetStamp) {
      setActiveScenarioId(null);
      setAgeUnknown(false);
      setAgeMonths('9');
      setSellerVariety('Not Stated');
      setNurseryName('');
      setUserRole('Farmer');
      setLocation(DEMO_LOCATIONS[0]);
      setScaleConfirmed(false);
      setPhotos(EMPTY_PHOTOS);
      setError('');
    }
  }, [route.params?.resetStamp, route.params?.loadScenarioId, route.params?.loadStamp, loadScenario]);

  useEffect(() => {
    if (!analyzing) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [analyzing]);

  const handleTakePhoto = async (slotId) => {
    try {
      const perm = await ImagePicker.requestCameraPermissionsAsync();
      if (!perm.granted) {
        setError('Camera permission was denied. You can choose a photo from Gallery or select a demo scenario.');
        return;
      }
      const res = await ImagePicker.launchCameraAsync({
        allowsEditing: false,
        quality: 0.75,
      });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        setPhotos((prev) => ({ ...prev, [slotId]: { type: 'user', uri: res.assets[0].uri } }));
        setActiveScenarioId(null);
        setError('');
      }
    } catch {
      setError('Camera is unavailable on this device. Try choosing from Gallery or loading a demo scenario.');
    }
  };

  const handlePickGallery = async (slotId) => {
    try {
      const res = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ['images'],
        allowsEditing: false,
        quality: 0.75,
      });
      if (!res.canceled && res.assets && res.assets.length > 0) {
        setPhotos((prev) => ({ ...prev, [slotId]: { type: 'user', uri: res.assets[0].uri } }));
        setActiveScenarioId(null);
        setError('');
      }
    } catch {
      setError('Could not open the photo gallery on this device.');
    }
  };

  const handleRemovePhoto = (slotId) => {
    setPhotos((prev) => ({ ...prev, [slotId]: null }));
    if (activeScenarioId && (slotId === 'front' || slotId === 'side')) {
      setActiveScenarioId(null);
    }
  };

  const adjustAge = (delta) => {
    const cur = parseInt(ageMonths, 10);
    const base = Number.isNaN(cur) ? 6 : cur;
    const next = Math.max(0, Math.min(24, base + delta));
    setAgeMonths(String(next));
    setError('');
  };

  const hasRequiredPhotos = Boolean(photos.front && photos.side);
  const hasUserPhotosOnly =
    !activeScenarioId &&
    Object.values(photos).some((p) => p && p.type === 'user');

  const handleRunAssessment = () => {
    if (!ageUnknown) {
      const ageNum = Number(ageMonths);
      if (ageMonths === '' || !Number.isInteger(ageNum) || ageNum < 0 || ageNum > 24) {
        setError('Seedling age must be a whole number from 0 to 24 months (or select "I don\'t know").');
        setShake((n) => n + 1);
        return;
      }
    }

    if (!hasRequiredPhotos) {
      setError('Front View and Side View photos are required before running the assessment.');
      setShake((n) => n + 1);
      return;
    }

    // Scientific safeguard: arbitrary uploaded images cannot be measured or graded by a real model.
    if (!activeScenarioId) {
      setCustomNoticeModal(true);
      return;
    }

    setError('');
    setAnalyzing(true);
  };

  const handleAnalysisDone = useCallback(() => {
    setAnalyzing(false);
    if (!activeScenarioId) return;
    const record = buildSeedLensRecord(activeScenarioId, {
      ageUnknown,
      ageMonths: ageUnknown ? null : parseInt(ageMonths, 10),
      sellerVariety,
      nurseryName,
      userRole,
      location,
    });
    navigation.navigate('SeedlingResults', { record, scenarioId: activeScenarioId });
  }, [activeScenarioId, ageUnknown, ageMonths, sellerVariety, nurseryName, userRole, location, navigation]);

  const activeScenario = activeScenarioId ? getSeedLensScenario(activeScenarioId) : null;

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + 145 }}
        >
          <ScreenHeader
            title="New Seedling Scan"
            subtitle="Add a few details and photos to begin."
            onBack={() => navigation.goBack()}
            right={<StatusBadge label="Step 1 of 2 — Scan" tone="dark" dot={false} />}
          />

          <View style={styles.pad}>
            {/* Quick Demo Scenario Loader */}
            <View style={styles.demoStrip}>
              <View style={styles.demoStripHead}>
                <Ionicons name="sparkles" size={15} color={colors.gold} />
                <Text style={styles.demoStripTitle}>Load a Sample Scenario (Demo)</Text>
              </View>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ paddingTop: 10 }}>
                {SEEDLENS_SCENARIOS.map((sc) => {
                  const selected = activeScenarioId === sc.id;
                  return (
                    <Pressable
                      key={sc.id}
                      onPress={() => loadScenario(sc.id)}
                      style={[styles.demoPill, selected && styles.demoPillActive]}
                    >
                      <Text style={[styles.demoPillText, selected && { color: '#fff' }]}>
                        {sc.cardTitle}
                      </Text>
                    </Pressable>
                  );
                })}
              </ScrollView>
              {activeScenario ? (
                <Text style={styles.demoLoaded}>
                  Sample loaded: {activeScenario.cardTitle}
                </Text>
              ) : null}
            </View>

            {/* Card 1 — Seedling Information */}
            <View style={styles.card}>
              <Text style={styles.cardTitle}>Seedling Information</Text>
              <Text style={styles.cardSub}>Age can be unknown; other details are optional.</Text>

              {/* Seedling Age */}
              <View style={styles.switchRow}>
                <View style={{ flex: 1, paddingRight: 10 }}>
                  <Text style={styles.fieldLabelInline}>Seedling Age: I don't know</Text>
                  <Text style={styles.smallSub}>Use age-free demo mode if nursery age is unknown</Text>
                </View>
                <Switch
                  value={ageUnknown}
                  onValueChange={(v) => {
                    setAgeUnknown(v);
                    setError('');
                  }}
                  trackColor={{ false: '#D5DDD6', true: colors.greenSoft }}
                  thumbColor={ageUnknown ? colors.forest : '#fff'}
                />
              </View>

              {ageUnknown ? (
                <View style={styles.warnHint}>
                  <Ionicons name="information-circle" size={16} color="#9A6414" />
                  <Text style={styles.warnHintText}>{SEEDLENS_STRINGS.en.unknownAgeNote}</Text>
                </View>
              ) : (
                <View style={{ marginTop: 12 }}>
                  <Text style={styles.fieldLabel}>Age in Months (0–24)</Text>
                  <View style={styles.stepperRow}>
                    <Pressable onPress={() => adjustAge(-1)} style={styles.stepBtn} accessibilityLabel="Decrease age">
                      <Ionicons name="remove" size={20} color={colors.forest} />
                    </Pressable>
                    <View style={styles.ageInputWrap}>
                      <TextInput
                        value={ageMonths}
                        onChangeText={(t) => setAgeMonths(t.replace(/[^0-9]/g, ''))}
                        keyboardType="number-pad"
                        placeholder="9"
                        placeholderTextColor={colors.textMuted}
                        style={styles.ageInput}
                      />
                      <Text style={styles.ageUnit}>months</Text>
                    </View>
                    <Pressable onPress={() => adjustAge(1)} style={styles.stepBtn} accessibilityLabel="Increase age">
                      <Ionicons name="add" size={20} color={colors.forest} />
                    </Pressable>
                  </View>
                </View>
              )}

              {/* Seller's Stated Variety */}
              <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Seller's Stated Variety</Text>
              <View style={styles.chipWrap}>
                {SELLER_VARIETY_OPTIONS.map((v) => {
                  const active = sellerVariety === v;
                  return (
                    <Pressable
                      key={v}
                      onPress={() => setSellerVariety(v)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && { color: '#fff' }]}>{v}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Nursery / Seller Name */}
              <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Nursery / Seller Name (Optional)</Text>
              <View style={styles.inputBox}>
                <TextInput
                  value={nurseryName}
                  onChangeText={setNurseryName}
                  placeholder="Demo Nursery, Lunuwila"
                  placeholderTextColor={colors.textMuted}
                  style={styles.textInput}
                />
              </View>

              {/* User Role */}
              <Text style={[styles.fieldLabel, { marginTop: 16 }]}>User Role</Text>
              <View style={styles.chipWrap}>
                {USER_ROLE_OPTIONS.map((r) => {
                  const active = userRole === r;
                  return (
                    <Pressable
                      key={r}
                      onPress={() => setUserRole(r)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Ionicons name={r === 'Farmer' ? 'person-outline' : 'clipboard-outline'} size={14} color={active ? '#fff' : colors.green} />
                      <Text style={[styles.chipText, { marginLeft: 5 }, active && { color: '#fff' }]}>{r}</Text>
                    </Pressable>
                  );
                })}
              </View>

              {/* Date & Demo Location */}
              <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Date & Location (Manual Demo)</Text>
              <View style={styles.dateRow}>
                <Ionicons name="calendar-outline" size={15} color={colors.green} />
                <Text style={styles.dateText}>Date: {currentDate}</Text>
              </View>
              <View style={styles.chipWrap}>
                {DEMO_LOCATIONS.map((loc) => {
                  const active = location === loc;
                  return (
                    <Pressable
                      key={loc}
                      onPress={() => setLocation(loc)}
                      style={[styles.chip, active && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, active && { color: '#fff' }]}>{loc}</Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>

            {/* Scale Card Requirement */}
            <View style={styles.scaleCard}>
              <View style={styles.scaleTop}>
                <View style={styles.scaleIcon}>
                  <Ionicons name="resize-outline" size={20} color="#9A6414" />
                </View>
                <View style={{ flex: 1 }}>
                  <Text style={styles.scaleTitle}>Remember the Scale Card</Text>
                  <Text style={styles.scaleDesc}>
                    Place a measurement scale card beside the seedling when taking photos.
                  </Text>
                </View>
              </View>

              <Pressable onPress={() => setScaleConfirmed((v) => !v)} style={styles.checkRow}>
                <View style={[styles.checkbox, scaleConfirmed && styles.checkboxOn]}>
                  {scaleConfirmed ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
                </View>
                <Text style={styles.checkLabel}>I have included the scale card.</Text>
              </Pressable>
              <Text style={styles.scaleNote}>
                User confirmation only — automatic computer-vision scale detection is not active in this demo.
              </Text>
            </View>

            {/* Guided Seedling Photos */}
            <View style={{ marginTop: 22 }}>
              <Text style={styles.sectionTitle}>Seedling Photos</Text>
              <Text style={styles.sectionSub}>Capture clear photos from different angles.</Text>

              {PHOTO_SLOTS.map((slot) => (
                <SeedlingPhotoSlot
                  key={slot.id}
                  slot={slot}
                  photoState={photos[slot.id]}
                  onTakePhoto={() => handleTakePhoto(slot.id)}
                  onPickGallery={() => handlePickGallery(slot.id)}
                  onRemove={() => handleRemovePhoto(slot.id)}
                  onPreview={() => setPreviewItem({ slot, photo: photos[slot.id] })}
                />
              ))}

              {hasUserPhotosOnly ? (
                <View style={styles.warnHint}>
                  <Ionicons name="information-circle" size={17} color="#9A6414" />
                  <Text style={styles.warnHintText}>{SEEDLENS_STRINGS.en.uploadNotice}</Text>
                </View>
              ) : null}
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Sticky Bottom Run CTA */}
      <View style={[styles.bottomBar, { paddingBottom: Math.max(insets.bottom, 12) + 4 }]}>
        {error ? (
          <View style={styles.errorRow}>
            <Ionicons name="alert-circle" size={16} color={colors.alert} />
            <Text style={styles.errorText}>{error}</Text>
          </View>
        ) : null}
        <PrimaryButton
          label={userRole === 'Nursery Officer' ? 'Run Nursery Demo Assessment' : 'Run Demo Assessment'}
          icon="sparkles"
          onPress={handleRunAssessment}
          shake={shake}
        />
      </View>

      {/* Photo Enlargement Modal */}
      <Modal
        visible={!!previewItem}
        transparent
        animationType="fade"
        onRequestClose={() => setPreviewItem(null)}
        statusBarTranslucent
      >
        <View style={styles.previewBackdrop}>
          <Pressable style={StyleSheet.absoluteFill} onPress={() => setPreviewItem(null)} />
          <View style={styles.previewModalCard}>
            <View style={styles.previewModalHead}>
              <Text style={styles.previewModalTitle}>{previewItem?.slot.title}</Text>
              <Pressable onPress={() => setPreviewItem(null)} hitSlop={10}>
                <Ionicons name="close" size={22} color={colors.forest} />
              </Pressable>
            </View>
            {previewItem?.photo?.type === 'user' ? (
              <Image source={{ uri: previewItem.photo.uri }} style={styles.previewLargeImg} resizeMode="contain" />
            ) : previewItem?.photo?.type === 'sample' ? (
              <SeedlingIllustration
                view={previewItem.slot.viewKey}
                variant={previewItem.photo.variant}
                width={300}
                height={230}
              />
            ) : null}
          </View>
        </View>
      </Modal>

      {/* Unsupported Arbitrary Upload Explanation Modal */}
      <InfoModal
        visible={customNoticeModal}
        onClose={() => setCustomNoticeModal(false)}
        icon="flask-outline"
        badge="Simulated Demo Only"
        badgeTone="amber"
        title="Live Image AI Not Connected"
        message={SEEDLENS_STRINGS.en.uploadNotice}
        footnote="Your photos remain on your phone for preview only. Select one of the sample scenarios below to see the complete assessment flow."
        actionLabel="Close"
      >
        <View style={{ marginTop: 14 }}>
          {SEEDLENS_SCENARIOS.map((sc) => (
            <Pressable
              key={sc.id}
              style={styles.modalScenarioBtn}
              onPress={() => {
                setCustomNoticeModal(false);
                loadScenario(sc.id);
              }}
            >
              <Text style={styles.modalScenarioText}>{sc.cardTitle}</Text>
              <Ionicons name="arrow-forward" size={16} color={colors.green} />
            </Pressable>
          ))}
        </View>
      </InfoModal>

      {/* In-screen 6-stage Analysis Overlay */}
      {analyzing ? (
        <SeedlingAnalysisOverlay
          stopAtStage={activeScenario?.analysisStopsAt || null}
          onDone={handleAnalysisDone}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 18 },

  demoStrip: {
    backgroundColor: colors.white,
    borderRadius: 22,
    padding: 14,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: 'rgba(211,171,104,0.38)',
    ...shadow.soft,
  },
  demoStripHead: { flexDirection: 'row', alignItems: 'center' },
  demoStripTitle: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.forest, marginLeft: 7 },
  demoPill: {
    backgroundColor: colors.background,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 8,
    marginRight: 8,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
  },
  demoPillActive: { backgroundColor: colors.forest, borderColor: colors.forest },
  demoPillText: { fontFamily: fonts.bold, fontSize: 12, color: colors.forest },
  demoLoaded: { ...type.caption, color: colors.green, fontFamily: fonts.bold, marginTop: 8 },

  card: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 18,
    ...shadow.soft,
  },
  cardTitle: { ...type.h2, fontSize: 18, color: colors.text },
  cardSub: { ...type.caption, color: colors.textSecondary, marginTop: 2, marginBottom: 14 },

  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 12,
  },
  fieldLabelInline: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  smallSub: { ...type.caption, fontSize: 11.5, color: colors.textSecondary, marginTop: 2 },
  fieldLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, marginBottom: 8 },

  stepperRow: { flexDirection: 'row', alignItems: 'center' },
  stepBtn: {
    width: 46,
    height: 46,
    borderRadius: 14,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
  },
  ageInputWrap: {
    flex: 1,
    marginHorizontal: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    height: 46,
    paddingHorizontal: 12,
  },
  ageInput: { fontFamily: fonts.extrabold, fontSize: 18, color: colors.forest, textAlign: 'center', minWidth: 36 },
  ageUnit: { fontFamily: fonts.semibold, fontSize: 13, color: colors.textSecondary, marginLeft: 6 },

  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 8,
    margin: 4,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
  },
  chipActive: { backgroundColor: colors.green, borderColor: colors.green },
  chipText: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.forest },

  inputBox: {
    backgroundColor: colors.background,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    paddingHorizontal: 14,
    height: 46,
    justifyContent: 'center',
  },
  textInput: { fontFamily: fonts.semibold, fontSize: 14.5, color: colors.text },

  dateRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  dateText: { ...type.caption, fontFamily: fonts.bold, color: colors.forest, marginLeft: 6 },

  scaleCard: {
    marginTop: 16,
    backgroundColor: colors.goldSoft,
    borderRadius: 22,
    padding: 16,
    borderWidth: 1,
    borderColor: '#EAD09D',
  },
  scaleTop: { flexDirection: 'row', alignItems: 'flex-start' },
  scaleIcon: {
    width: 38,
    height: 38,
    borderRadius: 12,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  scaleTitle: { fontFamily: fonts.extrabold, fontSize: 14.5, color: '#6E4F17' },
  scaleDesc: { ...type.caption, color: '#7A5B23', marginTop: 2, lineHeight: 17 },
  checkRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.78)',
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
  },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#B58A3E',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkboxOn: { backgroundColor: colors.green, borderColor: colors.green },
  checkLabel: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.forest, flex: 1 },
  scaleNote: { ...type.caption, fontSize: 11, color: '#8A7248', marginTop: 8 },

  sectionTitle: { ...type.h2, fontSize: 19, color: colors.text },
  sectionSub: { ...type.caption, color: colors.textSecondary, marginTop: 2, marginBottom: 12 },

  warnHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.amberSoft,
    borderRadius: 14,
    padding: 11,
    marginTop: 10,
  },
  warnHintText: { ...type.caption, color: '#7A4D0D', marginLeft: 8, flex: 1, lineHeight: 17 },

  bottomBar: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    paddingHorizontal: 20,
    paddingTop: 14,
    backgroundColor: 'rgba(247,248,244,0.96)',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  errorRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  errorText: { ...type.caption, color: colors.alert, fontFamily: fonts.semibold, marginLeft: 6, flex: 1 },

  previewBackdrop: { flex: 1, backgroundColor: colors.overlay, alignItems: 'center', justifyContent: 'center', padding: 20 },
  previewModalCard: { backgroundColor: colors.white, borderRadius: 26, padding: 16, width: '100%', alignItems: 'center' },
  previewModalHead: { width: '100%', flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 },
  previewModalTitle: { ...type.h3, color: colors.forest },
  previewLargeImg: { width: '100%', height: 260, borderRadius: 16, backgroundColor: colors.background },

  modalScenarioBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.mint,
    borderRadius: 14,
    paddingHorizontal: 14,
    paddingVertical: 12,
    marginBottom: 8,
  },
  modalScenarioText: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.forest },
});
