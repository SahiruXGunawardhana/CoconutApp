import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TextInput,
  Pressable,
  Switch,
  StyleSheet,
  Animated,
  Easing,
  BackHandler,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import ScreenHeader from '../../components/ScreenHeader';
import StatusBadge from '../../components/StatusBadge';
import PrimaryButton from '../../components/PrimaryButton';
import PressableScale from '../../components/PressableScale';
import DemoNotice from '../../components/DemoNotice';
import InfoModal from '../../components/InfoModal';
import FadeInView from '../../components/FadeInView';
import BottomNav from '../../components/BottomNav';
import PalmLogo from '../../components/PalmLogo';
import NutritionInputCard from '../../components/nutrition/NutritionInputCard';
import useStatusBar from '../../utils/useStatusBar';
import { colors } from '../../theme/colors';
import { fonts, type } from '../../theme/typography';
import { shadow } from '../../theme/spacing';
import {
  LOCATION_OPTIONS,
  ZONE_OPTIONS,
  SOIL_OPTIONS,
  PALM_STAGE_OPTIONS,
  VARIETY_OPTIONS,
  YIELD_OPTIONS,
  ORGANIC_MATERIALS,
  NUT_WATER_GUIDE_STEPS,
  NUTRITION_SCENARIOS,
  getNutritionScenario,
} from '../../data/nutritionDemoData';
import {
  EMPTY_NUTRITION_FORM,
  cloneScenarioInputs,
  convertEcValue,
  isFormModifiedFromScenario,
  validateNutritionForm,
  buildNutritionPayload,
  loadSavedDemoPlan,
  clearSavedDemoPlan,
  getSampleSoilForLocation,
} from '../../utils/nutritionHelpers';

const LOADING_PHRASES = [
  'Checking nutrient indicators…',
  'Reviewing soil and rainfall conditions…',
  'Preparing demonstration results…',
];

export default function NutritionAssessmentScreen({ navigation, route }) {
  const insets = useSafeAreaInsets();
  useStatusBar('light');

  const [form, setForm] = useState(EMPTY_NUTRITION_FORM);
  const [activeScenarioId, setActiveScenarioId] = useState(null);
  const [scenarioBanner, setScenarioBanner] = useState('');
  const [simLocationNote, setSimLocationNote] = useState(false);

  const [openFarm, setOpenFarm] = useState(true);
  const [openWater, setOpenWater] = useState(true);
  const [openMaterials, setOpenMaterials] = useState(false);
  const [openHistory, setOpenHistory] = useState(false);

  const [errors, setErrors] = useState({});
  const [shake, setShake] = useState(0);
  const [analyzing, setAnalyzing] = useState(false);
  const [pendingPayload, setPendingPayload] = useState(null);

  const [guideOpen, setGuideOpen] = useState(false);
  const [soilInfo, setSoilInfo] = useState(null);
  const [savedPlan, setSavedPlan] = useState(null);

  // Refresh saved demo plan preview whenever screen regains focus.
  useFocusEffect(
    useCallback(() => {
      let active = true;
      loadSavedDemoPlan().then((plan) => {
        if (active) setSavedPlan(plan);
      });
      return () => {
        active = false;
      };
    }, [])
  );

  // Reset form when arriving from "New Assessment" or restore a preset if requested.
  useEffect(() => {
    if (route.params?.resetStamp) {
      setForm(EMPTY_NUTRITION_FORM);
      setActiveScenarioId(null);
      setScenarioBanner('');
      setSimLocationNote(false);
      setErrors({});
      setOpenFarm(true);
      setOpenWater(true);
      setOpenMaterials(false);
      setOpenHistory(false);
    } else if (route.params?.loadScenarioId && route.params?.loadStamp) {
      const sc = getNutritionScenario(route.params.loadScenarioId);
      if (sc) {
        setForm(cloneScenarioInputs(sc));
        setActiveScenarioId(sc.id);
        setScenarioBanner(`Loaded ${sc.shortLabel}: ${sc.chipLabel}`);
        setSimLocationNote(false);
        setErrors({});
      }
    }
  }, [route.params?.resetStamp, route.params?.loadStamp, route.params?.loadScenarioId]);

  // Block Android hardware back while simulated analysis runs.
  useEffect(() => {
    if (!analyzing) return undefined;
    const sub = BackHandler.addEventListener('hardwareBackPress', () => true);
    return () => sub.remove();
  }, [analyzing]);

  const updateField = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[key];
        return next;
      });
    }
  };

  const applyScenario = (scenario) => {
    setForm(cloneScenarioInputs(scenario));
    setActiveScenarioId(scenario.id);
    setScenarioBanner(`Loaded ${scenario.shortLabel}: ${scenario.chipLabel}`);
    setSimLocationNote(false);
    setErrors({});
    setOpenFarm(true);
    setOpenWater(true);
    setOpenMaterials(true);
  };

  const simulateLocation = () => {
    const sample = LOCATION_OPTIONS[0];
    setForm((prev) => ({
      ...prev,
      location: sample.label,
      zone: prev.zone || sample.sampleZone,
    }));
    setSimLocationNote(true);
    setErrors((prev) => {
      const next = { ...prev };
      delete next.location;
      delete next.zone;
      return next;
    });
  };

  const toggleEcUnit = (nextUnit) => {
    if (nextUnit === form.ecUnit) return;
    setForm((prev) => ({
      ...prev,
      ecUnit: nextUnit,
      ec: convertEcValue(prev.ec, prev.ecUnit, nextUnit),
    }));
  };

  const toggleMaterial = (mat) => {
    setForm((prev) => {
      const exists = prev.materials.includes(mat.id);
      const materials = exists
        ? prev.materials.filter((id) => id !== mat.id)
        : [...prev.materials, mat.id];
      const materialQuantities = { ...prev.materialQuantities };
      if (!exists && !materialQuantities[mat.id]) {
        materialQuantities[mat.id] = mat.defaultKg;
      }
      return { ...prev, materials, materialQuantities };
    });
  };

  const setMaterialQty = (id, val) => {
    setForm((prev) => ({
      ...prev,
      materialQuantities: { ...prev.materialQuantities, [id]: val },
    }));
  };

  const handleAnalyze = () => {
    const validationErrors = validateNutritionForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      setShake((n) => n + 1);
      if (validationErrors.location || validationErrors.zone || validationErrors.soilType || validationErrors.palmStage || validationErrors.palmCount) {
        setOpenFarm(true);
      }
      if (validationErrors.ec || validationErrors.tds || validationErrors.ph || validationErrors.nutsTested) {
        setOpenWater(true);
      }
      if (validationErrors.monthsSinceLast) {
        setOpenMaterials(true);
        setOpenHistory(true);
      }
      return;
    }

    const payload = buildNutritionPayload(form, activeScenarioId);
    setPendingPayload(payload);
    setAnalyzing(true);
  };

  const handleAnalysisDone = useCallback(() => {
    setAnalyzing(false);
    if (pendingPayload) {
      navigation.navigate('NutritionResults', { payload: pendingPayload });
    }
  }, [navigation, pendingPayload]);

  const handleClearSaved = async () => {
    await clearSavedDemoPlan();
    setSavedPlan(null);
  };

  const isModified = activeScenarioId ? isFormModifiedFromScenario(form, activeScenarioId) : false;
  const activeScenarioObj = activeScenarioId ? getNutritionScenario(activeScenarioId) : null;
  const isYoungPalm = form.palmStage === 'Young Palm';
  const errorList = Object.values(errors);

  const farmSummary = form.location
    ? `${form.location} · ${form.soilType || 'Soil not set'} · ${form.palmCount || '?'} palms`
    : 'Tap to enter location, soil & palm details';

  const waterSummary = form.noMeter
    ? 'No meter — Satellite & weather fallback demo'
    : form.ec || form.tds || form.ph
    ? `EC ${form.ec || '—'} ${form.ecUnit} · TDS ${form.tds || '—'} ppm · pH ${form.ph || '—'}`
    : 'Optional pocket meter readings';

  const materialsSummary =
    form.materials.length > 0
      ? `${form.materials.length} material${form.materials.length === 1 ? '' : 's'} selected`
      : 'None selected (inorganic-only demo)';

  return (
    <View style={styles.root}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: insets.bottom + 120 }}
        >
          <ScreenHeader
            overline="COMPONENT 02 · PRECISION NUTRITION"
            title="Precision Nutrition"
            subtitle="Understand your palms. Plan smarter fertilizing."
            onBack={() => navigation.goBack()}
            right={<StatusBadge label="Demo Available" tone="dark" />}
          />

          <View style={styles.pad}>
            {/* Short intro */}
            <FadeInView>
              <View style={styles.introCard}>
                <View style={styles.introIcon}>
                  <Ionicons name="flask-outline" size={20} color={colors.green} />
                </View>
                <Text style={styles.introText}>
                  Check your coconut palms' nutrient condition and explore a personalized fertilizer planning demonstration.
                </Text>
              </View>
            </FadeInView>

            {/* Saved Demo Plan preview (if saved locally) */}
            {savedPlan ? (
              <FadeInView delay={40}>
                <View style={styles.savedCard}>
                  <View style={styles.savedTop}>
                    <View style={styles.savedIcon}>
                      <Ionicons name="bookmark" size={18} color={colors.green} />
                    </View>
                    <View style={{ flex: 1 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', flexWrap: 'wrap' }}>
                        <Text style={styles.savedTitle}>Saved Demo Plan</Text>
                        <StatusBadge label="Simulated" tone="gold" size="sm" dot={false} style={{ marginLeft: 8 }} />
                      </View>
                      <Text style={styles.savedSub} numberOfLines={2}>
                        {savedPlan.scenarioLabel} · {savedPlan.farmProfile?.location || 'Demo'} ({savedPlan.farmProfile?.palmCount || 1} palms)
                      </Text>
                    </View>
                    <Pressable onPress={handleClearSaved} hitSlop={10} accessibilityLabel="Clear saved plan">
                      <Ionicons name="trash-outline" size={18} color={colors.textMuted} />
                    </Pressable>
                  </View>
                  <PressableScale
                    scaleTo={0.98}
                    style={styles.savedOpenBtn}
                    onPress={() => navigation.navigate('NutritionPlan', { payload: savedPlan })}
                  >
                    <Text style={styles.savedOpenText}>Reopen Saved Demo Plan</Text>
                    <Ionicons name="arrow-forward" size={15} color={colors.forest} />
                  </PressableScale>
                </View>
              </FadeInView>
            ) : null}

            {/* Quick Demo Scenario Selector */}
            <FadeInView delay={80} style={{ marginTop: 18 }}>
              <View style={styles.scenarioBox}>
                <View style={styles.scenarioHead}>
                  <Ionicons name="sparkles" size={16} color={colors.gold} />
                  <Text style={styles.scenarioTitle}>Try a Demo Example</Text>
                </View>
                <Text style={styles.scenarioSub}>
                  Tap a preset to prefill realistic Sri Lankan coconut farm examples for demonstration.
                </Text>

                {NUTRITION_SCENARIOS.map((sc) => {
                  const selected = activeScenarioId === sc.id;
                  return (
                    <PressableScale
                      key={sc.id}
                      scaleTo={0.98}
                      onPress={() => applyScenario(sc)}
                      style={[styles.scenarioChip, selected && styles.scenarioChipActive]}
                    >
                      <View style={[styles.scenarioDot, selected && styles.scenarioDotActive]}>
                        {selected ? <Ionicons name="checkmark" size={13} color="#fff" /> : null}
                      </View>
                      <View style={{ flex: 1 }}>
                        <Text style={[styles.scenarioChipTitle, selected && { color: colors.forest }]}>
                          {sc.chipLabel}
                        </Text>
                        <Text style={styles.scenarioChipSub}>{sc.subtitle}</Text>
                      </View>
                      <Ionicons
                        name="arrow-forward-circle-outline"
                        size={20}
                        color={selected ? colors.green : colors.textMuted}
                      />
                    </PressableScale>
                  );
                })}

                {scenarioBanner ? (
                  <View style={styles.confirmRow}>
                    <Ionicons name="checkmark-circle" size={16} color={colors.green} />
                    <Text style={styles.confirmText}>{scenarioBanner}</Text>
                  </View>
                ) : null}

                {isModified && activeScenarioObj ? (
                  <View style={styles.modifiedRow}>
                    <Ionicons name="information-circle" size={16} color="#9A6414" />
                    <Text style={styles.modifiedText}>
                      Inputs differ from preset. Demo results are not calculated for custom edits.
                    </Text>
                    <Pressable onPress={() => applyScenario(activeScenarioObj)} hitSlop={8}>
                      <Text style={styles.restoreLink}>Restore</Text>
                    </Pressable>
                  </View>
                ) : null}
              </View>
            </FadeInView>

            {/* Section A — Farm & Palm Details */}
            <View style={{ marginTop: 18 }}>
              <NutritionInputCard
                icon="location-outline"
                title="Your Farm Details"
                subtitle="Location, soil type, palm stage & count"
                summary={farmSummary}
                badge="Required"
                expanded={openFarm}
                onToggle={() => setOpenFarm((v) => !v)}
              >
                {/* Location */}
                <View style={styles.fieldRowBetween}>
                  <Text style={styles.fieldLabel}>Plantation Location</Text>
                  <Pressable onPress={simulateLocation} style={styles.simLocBtn} hitSlop={6}>
                    <Ionicons name="locate-outline" size={14} color={colors.green} />
                    <Text style={styles.simLocText}>Simulate Location</Text>
                  </Pressable>
                </View>
                <View style={styles.chipWrap}>
                  {LOCATION_OPTIONS.map((loc) => {
                    const active = form.location === loc.label;
                    return (
                      <Pressable
                        key={loc.id}
                        onPress={() => {
                          updateField('location', loc.label);
                          setSimLocationNote(false);
                        }}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Ionicons name="location-outline" size={14} color={active ? '#fff' : colors.green} />
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{loc.label}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                {simLocationNote ? (
                  <Text style={styles.infoNote}>
                    Simulated demo location selected — real device GPS was not accessed.
                  </Text>
                ) : null}
                {errors.location ? <Text style={styles.fieldError}>{errors.location}</Text> : null}

                {/* Agro-Ecological Zone */}
                <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Agro-Ecological Zone</Text>
                <View style={styles.chipWrap}>
                  {ZONE_OPTIONS.map((z) => {
                    const active = form.zone === z;
                    return (
                      <Pressable
                        key={z}
                        onPress={() => updateField('zone', z)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{z}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                {errors.zone ? <Text style={styles.fieldError}>{errors.zone}</Text> : null}

                {/* Soil Type */}
                <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Soil Type</Text>
                <View style={styles.chipWrap}>
                  {SOIL_OPTIONS.map((s) => {
                    const active = form.soilType === s.id;
                    return (
                      <View key={s.id} style={[styles.soilChip, active && styles.chipActive]}>
                        <Pressable onPress={() => updateField('soilType', s.id)} style={styles.soilChipMain}>
                          <Text style={[styles.chipText, active && styles.chipTextActive]}>{s.label}</Text>
                        </Pressable>
                        <Pressable
                          onPress={() => setSoilInfo(s)}
                          hitSlop={8}
                          style={styles.soilInfoBtn}
                          accessibilityLabel={`About ${s.label}`}
                        >
                          <Ionicons
                            name="information-circle-outline"
                            size={16}
                            color={active ? 'rgba(255,255,255,0.85)' : colors.textMuted}
                          />
                        </Pressable>
                      </View>
                    );
                  })}
                </View>
                {form.soilType === 'Not Sure' ? (
                  <View style={styles.inlineHint}>
                    <Ionicons name="information-circle-outline" size={16} color="#9A6414" />
                    <Text style={styles.inlineHintText}>
                      Sample assumption ({getSampleSoilForLocation(form.location)}) will be noted in the demo — soil has not been professionally tested.
                    </Text>
                  </View>
                ) : null}
                {errors.soilType ? <Text style={styles.fieldError}>{errors.soilType}</Text> : null}

                {/* Palm Stage */}
                <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Palm Age / Stage</Text>
                <View style={styles.chipWrap}>
                  {PALM_STAGE_OPTIONS.map((st) => {
                    const active = form.palmStage === st;
                    return (
                      <Pressable
                        key={st}
                        onPress={() => updateField('palmStage', st)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{st}</Text>
                      </Pressable>
                    );
                  })}
                </View>
                {isYoungPalm ? (
                  <View style={styles.inlineHint}>
                    <Ionicons name="alert-circle-outline" size={16} color="#9A6414" />
                    <Text style={styles.inlineHintText}>
                      Adult-palm fertilizer quantities will not be applied to young palms. An informational demonstration state will be shown instead.
                    </Text>
                  </View>
                ) : null}

                {/* Variety */}
                <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Palm Variety</Text>
                <View style={styles.chipWrap}>
                  {VARIETY_OPTIONS.map((v) => {
                    const active = form.variety === v;
                    return (
                      <Pressable
                        key={v}
                        onPress={() => updateField('variety', v)}
                        style={[styles.chip, active && styles.chipActive]}
                      >
                        <Text style={[styles.chipText, active && styles.chipTextActive]}>{v}</Text>
                      </Pressable>
                    );
                  })}
                </View>

                {/* Yield Category (Adult bearing palms) */}
                {!isYoungPalm ? (
                  <>
                    <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Yield Category</Text>
                    <View style={styles.chipWrap}>
                      {YIELD_OPTIONS.map((y) => {
                        const active = form.yieldCategory === y;
                        return (
                          <Pressable
                            key={y}
                            onPress={() => updateField('yieldCategory', y)}
                            style={[styles.chip, active && styles.chipActive]}
                          >
                            <Text style={[styles.chipText, active && styles.chipTextActive]}>{y}</Text>
                          </Pressable>
                        );
                      })}
                    </View>
                  </>
                ) : null}

                {/* Total Palms */}
                <Text style={[styles.fieldLabel, { marginTop: 16 }]}>Total Number of Palms</Text>
                <View style={[styles.inputBox, errors.palmCount && styles.inputBoxError]}>
                  <TextInput
                    value={form.palmCount}
                    onChangeText={(t) => updateField('palmCount', t.replace(/[^0-9]/g, ''))}
                    keyboardType="number-pad"
                    placeholder="e.g. 60"
                    placeholderTextColor={colors.textMuted}
                    style={styles.textInput}
                  />
                  <Text style={styles.inputUnit}>palms</Text>
                </View>
                {errors.palmCount ? <Text style={styles.fieldError}>{errors.palmCount}</Text> : null}
              </NutritionInputCard>

              {/* Section B — Nut-Water Quick Test */}
              <NutritionInputCard
                icon="water-outline"
                title="Coconut Water Quick Test"
                subtitle="Enter readings from a pocket meter, if available."
                summary={waterSummary}
                badge={form.noMeter ? 'No Meter' : 'Optional'}
                expanded={openWater}
                onToggle={() => setOpenWater((v) => !v)}
              >
                <Pressable onPress={() => setGuideOpen(true)} style={styles.guideBtn}>
                  <Ionicons name="help-circle-outline" size={18} color={colors.green} />
                  <Text style={styles.guideBtnText}>How to Measure Coconut Water</Text>
                  <Ionicons name="chevron-forward" size={16} color={colors.green} />
                </Pressable>

                {/* No-meter toggle */}
                <View style={styles.switchRow}>
                  <View style={{ flex: 1, paddingRight: 12 }}>
                    <Text style={styles.switchLabel}>I don't have a testing meter</Text>
                    <Text style={styles.switchSub}>Use the satellite & weather fallback demonstration</Text>
                  </View>
                  <Switch
                    value={form.noMeter}
                    onValueChange={(val) => {
                      updateField('noMeter', val);
                      if (val) {
                        setErrors((prev) => {
                          const next = { ...prev };
                          delete next.ec;
                          delete next.tds;
                          delete next.ph;
                          delete next.nutsTested;
                          return next;
                        });
                      }
                    }}
                    trackColor={{ false: '#D5DDD6', true: colors.greenSoft }}
                    thumbColor={form.noMeter ? colors.forest : '#FFFFFF'}
                  />
                </View>

                {form.noMeter ? (
                  <View style={styles.fallbackNotice}>
                    <Ionicons name="information-circle" size={18} color="#9A6414" style={{ marginTop: 1 }} />
                    <Text style={styles.fallbackNoticeText}>
                      Without nut-water EC, TDS and pH readings, hidden nutrient lockup information is limited. This demo switches to a simulated satellite-and-weather fallback illustration (no live satellite feed is connected).
                    </Text>
                  </View>
                ) : (
                  <View style={{ marginTop: 14 }}>
                    {/* EC with unit switch */}
                    <View style={styles.fieldRowBetween}>
                      <Text style={styles.fieldLabel}>Electrical Conductivity (EC)</Text>
                      <View style={styles.unitToggle}>
                        {['mS/cm', 'µS/cm'].map((u) => {
                          const active = form.ecUnit === u;
                          return (
                            <Pressable
                              key={u}
                              onPress={() => toggleEcUnit(u)}
                              style={[styles.unitPill, active && styles.unitPillActive]}
                            >
                              <Text style={[styles.unitPillText, active && { color: '#fff' }]}>{u}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                    <View style={[styles.inputBox, errors.ec && styles.inputBoxError]}>
                      <TextInput
                        value={form.ec}
                        onChangeText={(t) => updateField('ec', t.replace(/[^0-9.]/g, ''))}
                        keyboardType="decimal-pad"
                        placeholder={form.ecUnit === 'mS/cm' ? 'e.g. 5.4' : 'e.g. 5400'}
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                      <Text style={styles.inputUnit}>{form.ecUnit}</Text>
                    </View>
                    {errors.ec ? <Text style={styles.fieldError}>{errors.ec}</Text> : null}

                    {/* TDS + pH side by side */}
                    <View style={styles.twoCol}>
                      <View style={{ flex: 1, marginRight: 8 }}>
                        <Text style={[styles.fieldLabel, { marginTop: 14 }]}>TDS</Text>
                        <View style={[styles.inputBox, errors.tds && styles.inputBoxError]}>
                          <TextInput
                            value={form.tds}
                            onChangeText={(t) => updateField('tds', t.replace(/[^0-9.]/g, ''))}
                            keyboardType="decimal-pad"
                            placeholder="e.g. 2700"
                            placeholderTextColor={colors.textMuted}
                            style={styles.textInput}
                          />
                          <Text style={styles.inputUnit}>ppm</Text>
                        </View>
                        {errors.tds ? <Text style={styles.fieldError}>{errors.tds}</Text> : null}
                      </View>

                      <View style={{ flex: 1, marginLeft: 8 }}>
                        <Text style={[styles.fieldLabel, { marginTop: 14 }]}>pH (0–14)</Text>
                        <View style={[styles.inputBox, errors.ph && styles.inputBoxError]}>
                          <TextInput
                            value={form.ph}
                            onChangeText={(t) => updateField('ph', t.replace(/[^0-9.]/g, ''))}
                            keyboardType="decimal-pad"
                            placeholder="e.g. 5.1"
                            placeholderTextColor={colors.textMuted}
                            style={styles.textInput}
                          />
                          <Text style={styles.inputUnit}>pH</Text>
                        </View>
                        {errors.ph ? <Text style={styles.fieldError}>{errors.ph}</Text> : null}
                      </View>
                    </View>

                    {/* Nuts tested */}
                    <Text style={[styles.fieldLabel, { marginTop: 14 }]}>Number of Mature Nuts Tested</Text>
                    <View style={[styles.inputBox, errors.nutsTested && styles.inputBoxError]}>
                      <TextInput
                        value={form.nutsTested}
                        onChangeText={(t) => updateField('nutsTested', t.replace(/[^0-9]/g, ''))}
                        keyboardType="number-pad"
                        placeholder="2"
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                      <Text style={styles.inputUnit}>nuts</Text>
                    </View>
                    {errors.nutsTested ? <Text style={styles.fieldError}>{errors.nutsTested}</Text> : null}
                  </View>
                )}
              </NutritionInputCard>

              {/* Section C — Available Organic Materials */}
              <NutritionInputCard
                icon="leaf-outline"
                title="Available Farm Materials"
                subtitle="Select the materials available on your farm."
                summary={materialsSummary}
                badge="Optional"
                expanded={openMaterials}
                onToggle={() => setOpenMaterials((v) => !v)}
              >
                {ORGANIC_MATERIALS.map((mat) => {
                  const selected = form.materials.includes(mat.id);
                  return (
                    <View key={mat.id} style={[styles.matRow, selected && styles.matRowActive]}>
                      <Pressable onPress={() => toggleMaterial(mat)} style={styles.matMain}>
                        <View style={[styles.checkbox, selected && styles.checkboxActive]}>
                          {selected ? <Ionicons name="checkmark" size={14} color="#fff" /> : null}
                        </View>
                        <Ionicons
                          name={mat.icon}
                          size={18}
                          color={selected ? colors.green : colors.textSecondary}
                          style={{ marginRight: 9 }}
                        />
                        <Text style={[styles.matLabel, selected && { color: colors.forest }]}>{mat.label}</Text>
                      </Pressable>
                      {selected ? (
                        <View style={styles.matQtyWrap}>
                          <TextInput
                            value={form.materialQuantities[mat.id] ?? ''}
                            onChangeText={(t) => setMaterialQty(mat.id, t.replace(/[^0-9.]/g, ''))}
                            keyboardType="decimal-pad"
                            placeholder={mat.defaultKg}
                            placeholderTextColor={colors.textMuted}
                            style={styles.matQtyInput}
                          />
                          <Text style={styles.matQtyUnit}>kg/palm</Text>
                        </View>
                      ) : null}
                    </View>
                  );
                })}

                {form.materials.length === 0 ? (
                  <Text style={styles.infoNote}>
                    No organic materials selected — the demo can still continue using an inorganic-only illustration.
                  </Text>
                ) : null}

                {/* Optional Recent Fertilizer History */}
                <Pressable onPress={() => setOpenHistory((v) => !v)} style={styles.historyToggle}>
                  <Ionicons name="time-outline" size={17} color={colors.forest} />
                  <Text style={styles.historyToggleText}>Recent Fertilizer Use (Optional)</Text>
                  <Ionicons name={openHistory ? 'chevron-up' : 'chevron-down'} size={17} color={colors.forest} />
                </Pressable>

                {openHistory ? (
                  <View style={styles.historyBox}>
                    <Text style={styles.fieldLabel}>Previously applied fertilizer</Text>
                    <View style={styles.inputBox}>
                      <TextInput
                        value={form.recentFertilizer}
                        onChangeText={(t) => updateField('recentFertilizer', t)}
                        placeholder="e.g. MOP, APM-W, Husk Ash"
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                    </View>

                    <Text style={[styles.fieldLabel, { marginTop: 12 }]}>Approx. months since last application</Text>
                    <View style={[styles.inputBox, errors.monthsSinceLast && styles.inputBoxError]}>
                      <TextInput
                        value={form.monthsSinceLast}
                        onChangeText={(t) => updateField('monthsSinceLast', t.replace(/[^0-9]/g, ''))}
                        keyboardType="number-pad"
                        placeholder="e.g. 4"
                        placeholderTextColor={colors.textMuted}
                        style={styles.textInput}
                      />
                      <Text style={styles.inputUnit}>months</Text>
                    </View>
                    {errors.monthsSinceLast ? <Text style={styles.fieldError}>{errors.monthsSinceLast}</Text> : null}

                    <View style={[styles.fieldRowBetween, { marginTop: 14 }]}>
                      <Text style={[styles.fieldLabel, { marginBottom: 0, flex: 1, paddingRight: 10 }]}>
                        Recent heavy husk-ash application?
                      </Text>
                      <View style={styles.unitToggle}>
                        {[
                          { label: 'No', val: false },
                          { label: 'Yes', val: true },
                        ].map((opt) => {
                          const active = form.recentHeavyAsh === opt.val;
                          return (
                            <Pressable
                              key={opt.label}
                              onPress={() => updateField('recentHeavyAsh', opt.val)}
                              style={[styles.unitPill, active && styles.unitPillActive]}
                            >
                              <Text style={[styles.unitPillText, active && { color: '#fff' }]}>{opt.label}</Text>
                            </Pressable>
                          );
                        })}
                      </View>
                    </View>
                  </View>
                ) : null}
              </NutritionInputCard>
            </View>

            <DemoNotice
              style={{ marginTop: 6 }}
              title="Demonstration prototype"
              message="Outputs are predefined illustrative examples for CRI research discussions. No live ML model, satellite feed or weather forecast is connected."
            />

            {/* Primary CTA */}
            <View style={{ marginTop: 22 }}>
              {errorList.length > 0 ? (
                <View style={styles.errorBanner}>
                  <Ionicons name="alert-circle" size={16} color={colors.alert} />
                  <Text style={styles.errorBannerText}>{errorList[0]}</Text>
                </View>
              ) : null}
              <PrimaryButton
                label="Analyze & Optimize Plan"
                icon="sparkles"
                onPress={handleAnalyze}
                shake={shake}
              />
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {!analyzing ? <BottomNav active="none" /> : null}

      {/* Simulated analysis overlay */}
      {analyzing ? <NutritionLoadingOverlay onDone={handleAnalysisDone} /> : null}

      {/* How to Measure Coconut Water modal */}
      <InfoModal
        visible={guideOpen}
        onClose={() => setGuideOpen(false)}
        icon="water-outline"
        badge="No Palm Climbing"
        badgeTone="success"
        title="How to Measure Coconut Water"
        message="Collect readings safely from harvested mature coconuts on the ground."
        footnote="Note: In this prototype, meter values are used only for demonstration and do not compute lab nutrient concentrations."
        actionLabel="Got it"
      >
        <View style={{ marginTop: 16 }}>
          {NUT_WATER_GUIDE_STEPS.map((st) => (
            <View key={st.step} style={styles.guideRow}>
              <View style={styles.guideNum}>
                <Text style={styles.guideNumText}>{st.step}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={styles.guideTitle}>{st.title}</Text>
                <Text style={styles.guideText}>{st.text}</Text>
              </View>
            </View>
          ))}
        </View>
      </InfoModal>

      {/* Soil type hint modal */}
      <InfoModal
        visible={!!soilInfo}
        onClose={() => setSoilInfo(null)}
        icon="layers-outline"
        badge="Soil Guide"
        badgeTone="success"
        title={soilInfo?.label || ''}
        message={soilInfo?.hint || ''}
        actionLabel="Close"
      />
    </View>
  );
}

function NutritionLoadingOverlay({ onDone }) {
  const spin = useRef(new Animated.Value(0)).current;
  const pulse = useRef(new Animated.Value(0)).current;
  const progress = useRef(new Animated.Value(0)).current;
  const [stepIdx, setStepIdx] = useState(0);
  const doneRef = useRef(onDone);
  doneRef.current = onDone;

  useEffect(() => {
    const spinLoop = Animated.loop(
      Animated.timing(spin, { toValue: 1, duration: 1400, easing: Easing.linear, useNativeDriver: true })
    );
    const pulseLoop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1, duration: 850, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 0, duration: 850, useNativeDriver: true }),
      ])
    );
    spinLoop.start();
    pulseLoop.start();
    Animated.timing(progress, {
      toValue: 1,
      duration: 2150,
      easing: Easing.inOut(Easing.quad),
      useNativeDriver: false,
    }).start();

    const t1 = setTimeout(() => setStepIdx(1), 720);
    const t2 = setTimeout(() => setStepIdx(2), 1440);
    const t3 = setTimeout(() => doneRef.current(), 2250);
    return () => {
      spinLoop.stop();
      pulseLoop.stop();
      [t1, t2, t3].forEach(clearTimeout);
    };
  }, [spin, pulse, progress]);

  return (
    <View style={styles.overlay}>
      <LinearGradient colors={['rgba(11,42,34,0.96)', 'rgba(18,61,50,0.98)']} style={StyleSheet.absoluteFill} />
      <View style={styles.orbWrap}>
        <Animated.View
          style={[
            styles.orbPulse,
            {
              opacity: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.45, 0.05] }),
              transform: [{ scale: pulse.interpolate({ inputRange: [0, 1], outputRange: [0.9, 1.45] }) }],
            },
          ]}
        />
        <Animated.View
          style={[
            styles.orbRing,
            { transform: [{ rotate: spin.interpolate({ inputRange: [0, 1], outputRange: ['0deg', '360deg'] }) }] },
          ]}
        />
        <View style={styles.orbCore}>
          <PalmLogo size={56} />
        </View>
      </View>
      <Text style={styles.overlayTitle}>Preparing nutrition demo</Text>
      <Text style={styles.overlayStep}>{LOADING_PHRASES[stepIdx]}</Text>
      <View style={styles.progressTrack}>
        <Animated.View
          style={[styles.progressFill, { width: progress.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
        />
      </View>
      <View style={styles.overlayNote}>
        <Ionicons name="information-circle-outline" size={16} color={colors.gold} />
        <Text style={styles.overlayNoteText}>
          Simulated demonstration: displaying predefined research examples rather than live ML, satellite or weather feeds.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  pad: { paddingHorizontal: 20, paddingTop: 18 },

  introCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 20,
    padding: 14,
    ...shadow.soft,
  },
  introIcon: {
    width: 40,
    height: 40,
    borderRadius: 13,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  introText: { ...type.body, color: colors.textSecondary, flex: 1, fontSize: 13.5, lineHeight: 19 },

  savedCard: {
    marginTop: 14,
    backgroundColor: colors.mint,
    borderRadius: 22,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.mintDeep,
  },
  savedTop: { flexDirection: 'row', alignItems: 'center' },
  savedIcon: {
    width: 38,
    height: 38,
    borderRadius: 13,
    backgroundColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  savedTitle: { fontFamily: fonts.bold, fontSize: 14, color: colors.forest },
  savedSub: { ...type.caption, color: colors.textSecondary, marginTop: 2, paddingRight: 6 },
  savedOpenBtn: {
    marginTop: 10,
    backgroundColor: colors.white,
    borderRadius: 14,
    paddingVertical: 10,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  savedOpenText: { fontFamily: fonts.bold, fontSize: 13, color: colors.forest },

  scenarioBox: {
    backgroundColor: colors.white,
    borderRadius: 24,
    padding: 16,
    ...shadow.soft,
    borderWidth: 1,
    borderColor: 'rgba(211,171,104,0.35)',
  },
  scenarioHead: { flexDirection: 'row', alignItems: 'center' },
  scenarioTitle: { ...type.h3, color: colors.forest, marginLeft: 7 },
  scenarioSub: { ...type.caption, color: colors.textSecondary, marginTop: 4, marginBottom: 12 },
  scenarioChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 12,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  scenarioChipActive: { backgroundColor: colors.mint, borderColor: colors.green },
  scenarioDot: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: '#C5D1C8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 11,
  },
  scenarioDotActive: { backgroundColor: colors.green, borderColor: colors.green },
  scenarioChipTitle: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  scenarioChipSub: { ...type.caption, fontSize: 11.5, color: colors.textSecondary, marginTop: 1 },
  confirmRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 4,
  },
  confirmText: { ...type.caption, fontFamily: fonts.bold, color: colors.forest, marginLeft: 7, flex: 1 },
  modifiedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.amberSoft,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 8,
    marginTop: 8,
  },
  modifiedText: { ...type.caption, color: '#7A4D0D', marginLeft: 7, flex: 1, fontSize: 11.5 },
  restoreLink: { fontFamily: fonts.bold, fontSize: 12.5, color: colors.forest, paddingLeft: 8, textDecorationLine: 'underline' },

  fieldRowBetween: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 8 },
  fieldLabel: { fontFamily: fonts.bold, fontSize: 13, color: colors.text, marginBottom: 8 },
  simLocBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
  },
  simLocText: { fontFamily: fonts.bold, fontSize: 11.5, color: colors.green, marginLeft: 4 },
  chipWrap: { flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: -4 },
  chip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 999,
    paddingHorizontal: 13,
    paddingVertical: 9,
    margin: 4,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
  },
  soilChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 999,
    margin: 4,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
  },
  soilChipMain: { paddingLeft: 13, paddingVertical: 9, paddingRight: 4 },
  soilInfoBtn: { paddingRight: 10, paddingVertical: 9, paddingLeft: 2 },
  chipActive: { backgroundColor: colors.green, borderColor: colors.green },
  chipText: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.forest, marginLeft: 4 },
  chipTextActive: { color: '#fff' },
  infoNote: { ...type.caption, color: colors.textSecondary, marginTop: 6, fontSize: 11.5 },
  inlineHint: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.amberSoft,
    borderRadius: 12,
    padding: 10,
    marginTop: 8,
  },
  inlineHintText: { ...type.caption, color: '#7A4D0D', marginLeft: 8, flex: 1, fontSize: 11.5, lineHeight: 17 },
  fieldError: { ...type.caption, color: colors.alert, fontFamily: fonts.semibold, marginTop: 6 },

  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: colors.mintDeep,
    paddingHorizontal: 14,
    height: 48,
  },
  inputBoxError: { borderColor: colors.alert, backgroundColor: '#FFF7F6' },
  textInput: { flex: 1, fontFamily: fonts.bold, fontSize: 15, color: colors.text },
  inputUnit: { fontFamily: fonts.semibold, fontSize: 12.5, color: colors.textSecondary, marginLeft: 8 },
  twoCol: { flexDirection: 'row' },

  guideBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.mint,
    borderRadius: 14,
    paddingHorizontal: 12,
    paddingVertical: 11,
    marginBottom: 14,
  },
  guideBtnText: { fontFamily: fonts.bold, fontSize: 13, color: colors.forest, flex: 1, marginLeft: 8 },

  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 16,
    padding: 12,
  },
  switchLabel: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.text },
  switchSub: { ...type.caption, color: colors.textSecondary, fontSize: 11.5, marginTop: 2 },
  fallbackNotice: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.amberSoft,
    borderRadius: 14,
    padding: 12,
    marginTop: 12,
  },
  fallbackNoticeText: { ...type.caption, color: '#7A4D0D', marginLeft: 9, flex: 1, lineHeight: 18 },

  unitToggle: {
    flexDirection: 'row',
    backgroundColor: '#E9EEE8',
    borderRadius: 999,
    padding: 3,
  },
  unitPill: { paddingHorizontal: 10, paddingVertical: 4, borderRadius: 999 },
  unitPillActive: { backgroundColor: colors.forest },
  unitPillText: { fontFamily: fonts.bold, fontSize: 11, color: colors.textSecondary },

  matRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.background,
    borderRadius: 16,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 8,
    borderWidth: 1.5,
    borderColor: 'transparent',
  },
  matRowActive: { backgroundColor: colors.mint, borderColor: colors.green },
  matMain: { flex: 1, flexDirection: 'row', alignItems: 'center', paddingVertical: 2 },
  checkbox: {
    width: 22,
    height: 22,
    borderRadius: 7,
    borderWidth: 2,
    borderColor: '#C5D1C8',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkboxActive: { backgroundColor: colors.green, borderColor: colors.green },
  matLabel: { fontFamily: fonts.semibold, fontSize: 13.5, color: colors.text, flex: 1 },
  matQtyWrap: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.white,
    borderRadius: 10,
    paddingHorizontal: 8,
    height: 34,
    borderWidth: 1,
    borderColor: colors.mintDeep,
  },
  matQtyInput: { width: 42, fontFamily: fonts.bold, fontSize: 13, color: colors.forest, textAlign: 'right', padding: 0 },
  matQtyUnit: { fontFamily: fonts.semibold, fontSize: 10.5, color: colors.textSecondary, marginLeft: 4 },

  historyToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  historyToggleText: { fontFamily: fonts.bold, fontSize: 13.5, color: colors.forest, flex: 1, marginLeft: 8 },
  historyBox: { marginTop: 12 },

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
  errorBanner: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  errorBannerText: { ...type.caption, color: colors.alert, fontFamily: fonts.semibold, marginLeft: 6, flex: 1 },

  guideRow: { flexDirection: 'row', alignItems: 'flex-start', paddingVertical: 8 },
  guideNum: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: colors.mint,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 1,
  },
  guideNumText: { fontFamily: fonts.extrabold, fontSize: 13, color: colors.green },
  guideTitle: { ...type.bodyStrong, color: colors.text },
  guideText: { ...type.caption, color: colors.textSecondary, marginTop: 2 },

  overlay: { ...StyleSheet.absoluteFillObject, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 32, zIndex: 50 },
  orbWrap: { width: 165, height: 165, alignItems: 'center', justifyContent: 'center', marginBottom: 30 },
  orbPulse: { position: 'absolute', width: 125, height: 125, borderRadius: 63, backgroundColor: colors.gold },
  orbRing: {
    position: 'absolute',
    width: 136,
    height: 136,
    borderRadius: 68,
    borderWidth: 3,
    borderColor: 'rgba(255,255,255,0.12)',
    borderTopColor: colors.gold,
    borderRightColor: colors.sage,
  },
  orbCore: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.08)', alignItems: 'center', justifyContent: 'center' },
  overlayTitle: { ...type.h2, color: '#fff' },
  overlayStep: { ...type.body, color: 'rgba(255,255,255,0.78)', marginTop: 8, minHeight: 22 },
  progressTrack: { width: '70%', height: 5, borderRadius: 3, backgroundColor: 'rgba(255,255,255,0.14)', marginTop: 20, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.gold, borderRadius: 3 },
  overlayNote: { flexDirection: 'row', alignItems: 'flex-start', marginTop: 32, backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: 16, padding: 14 },
  overlayNoteText: { ...type.caption, color: 'rgba(255,255,255,0.78)', marginLeft: 10, flex: 1 },
});
