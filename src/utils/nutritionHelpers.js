import AsyncStorage from '@react-native-async-storage/async-storage';
import { getNutritionScenario, LOCATION_OPTIONS } from '../data/nutritionDemoData';

const SAVED_PLAN_KEY = '@cocopulse_nutrition_saved_demo_plan_v1';
let memoryFallbackPlan = null;

export const EMPTY_NUTRITION_FORM = {
  location: '',
  zone: '',
  soilType: '',
  palmStage: 'Adult Bearing Palm',
  variety: 'Sri Lanka Tall',
  yieldCategory: '50–75 nuts per palm per year',
  palmCount: '40',
  noMeter: false,
  ec: '',
  ecUnit: 'mS/cm',
  tds: '',
  ph: '',
  nutsTested: '2',
  materials: [],
  materialQuantities: {},
  recentFertilizer: '',
  monthsSinceLast: '',
  recentHeavyAsh: false,
};

export const cloneScenarioInputs = (scenario) => ({
  ...scenario.inputs,
  materials: [...scenario.inputs.materials],
  materialQuantities: { ...(scenario.inputs.materialQuantities || {}) },
});

// Converts EC string between mS/cm and uS/cm cleanly.
export const convertEcValue = (valueStr, fromUnit, toUnit) => {
  if (!valueStr || fromUnit === toUnit) return valueStr;
  const num = Number(valueStr);
  if (Number.isNaN(num)) return valueStr;
  if (fromUnit === 'mS/cm' && toUnit === 'µS/cm') {
    return String(Math.round(num * 1000));
  }
  if (fromUnit === 'µS/cm' && toUnit === 'mS/cm') {
    return String(Number((num / 1000).toFixed(2)));
  }
  return valueStr;
};

// Checks whether the user modified key agronomic fields away from the chosen preset.
// Changing palmCount alone is allowed because plot scaling is straightforward arithmetic.
export const isFormModifiedFromScenario = (form, scenarioId) => {
  const scenario = getNutritionScenario(scenarioId);
  if (!scenario) return true;
  const base = scenario.inputs;

  const sameStrings =
    form.location === base.location &&
    form.zone === base.zone &&
    form.soilType === base.soilType &&
    form.palmStage === base.palmStage &&
    form.variety === base.variety &&
    (form.palmStage === 'Young Palm' || form.yieldCategory === base.yieldCategory) &&
    form.noMeter === base.noMeter;

  if (!sameStrings) return true;

  if (!form.noMeter) {
    const formEcMs =
      form.ecUnit === 'µS/cm' ? Number(form.ec) / 1000 : Number(form.ec);
    const baseEcMs = Number(base.ec);
    if (Math.abs(formEcMs - baseEcMs) > 0.05) return true;
    if (Number(form.tds) !== Number(base.tds)) return true;
    if (Math.abs(Number(form.ph) - Number(base.ph)) > 0.05) return true;
  }

  const a = [...(form.materials || [])].sort().join(',');
  const b = [...(base.materials || [])].sort().join(',');
  if (a !== b) return true;

  return false;
};

// Validates mandatory form fields and numeric ranges.
export const validateNutritionForm = (form) => {
  const errors = {};

  if (!form.location) {
    errors.location = 'Please select a plantation location.';
  }
  if (!form.zone) {
    errors.zone = 'Please select an agro-ecological zone.';
  }
  if (!form.soilType) {
    errors.soilType = 'Please select a soil type (or choose Not Sure).';
  }
  if (!form.palmStage) {
    errors.palmStage = 'Please select the palm stage.';
  }

  const count = Number(form.palmCount);
  if (!form.palmCount || !Number.isFinite(count) || count <= 0 || !Number.isInteger(count)) {
    errors.palmCount = 'Enter a whole number of palms (1 or more).';
  } else if (count > 50000) {
    errors.palmCount = 'Enter a realistic palm count (up to 50,000).';
  }

  if (!form.noMeter) {
    const hasAnyMeter = Boolean(form.ec || form.tds || form.ph);
    if (hasAnyMeter) {
      if (form.ec !== '') {
        const ecNum = Number(form.ec);
        if (!Number.isFinite(ecNum) || ecNum <= 0) {
          errors.ec = 'EC must be a positive number.';
        } else if (form.ecUnit === 'mS/cm' && ecNum > 30) {
          errors.ec = 'EC in mS/cm looks unusually high (expected 0.1–30).';
        } else if (form.ecUnit === 'µS/cm' && ecNum > 30000) {
          errors.ec = 'EC in µS/cm looks unusually high (expected 100–30,000).';
        }
      }
      if (form.tds !== '') {
        const tdsNum = Number(form.tds);
        if (!Number.isFinite(tdsNum) || tdsNum <= 0) {
          errors.tds = 'TDS must be a positive number.';
        } else if (tdsNum > 20000) {
          errors.tds = 'TDS in ppm looks unusually high.';
        }
      }
      if (form.ph !== '') {
        const phNum = Number(form.ph);
        if (!Number.isFinite(phNum) || phNum < 0 || phNum > 14) {
          errors.ph = 'pH must be between 0 and 14.';
        }
      }
    }

    if (form.nutsTested !== '') {
      const nuts = Number(form.nutsTested);
      if (!Number.isFinite(nuts) || nuts < 1 || !Number.isInteger(nuts)) {
        errors.nutsTested = 'Enter at least 1 mature nut.';
      }
    }
  }

  if (form.monthsSinceLast !== '') {
    const m = Number(form.monthsSinceLast);
    if (!Number.isFinite(m) || m < 0 || m > 120) {
      errors.monthsSinceLast = 'Enter a valid number of months (0–120).';
    }
  }

  return errors;
};

// Formats a fertilizer amount cleanly for Per Palm vs Entire Plantation views.
export const formatQuantity = (amount, unit, palmCount, isEntirePlot) => {
  if (amount === 0) {
    return { primary: `0 ${unit}`, bags: null };
  }
  if (!isEntirePlot) {
    if (unit === 'g' && amount >= 1000) {
      return { primary: `${(amount / 1000).toFixed(2).replace(/\.00$/, '')} kg`, sub: `${amount.toLocaleString()} g`, bags: null };
    }
    return { primary: `${amount.toLocaleString()} ${unit}`, sub: null, bags: null };
  }

  const totalRaw = amount * palmCount;
  const totalKg = unit === 'g' ? totalRaw / 1000 : totalRaw;
  const roundedKg = totalKg >= 10 ? Math.round(totalKg * 10) / 10 : Math.round(totalKg * 100) / 100;
  const bags = totalKg >= 12.5 ? Math.round((totalKg / 50) * 10) / 10 : null;
  return {
    primary: `${roundedKg.toLocaleString()} kg`,
    sub: unit === 'g' ? `${amount.toLocaleString()} g × ${palmCount}` : `${amount} kg × ${palmCount}`,
    bags: bags !== null ? `≈ ${bags} × 50 kg bag${bags === 1 ? '' : 's'}` : null,
  };
};

export const formatLkr = (amount) => `LKR ${Math.round(amount).toLocaleString()}`;

export const getSampleSoilForLocation = (locationLabel) => {
  const found = LOCATION_OPTIONS.find((l) => l.label === locationLabel);
  return found ? found.sampleSoil : 'Loam';
};

// Structured payload ready for future cross-component integration (Component 4 Advisory, etc.).
export const buildNutritionPayload = (form, scenarioId) => {
  const scenario = getNutritionScenario(scenarioId);
  const palmCount = Math.max(1, parseInt(form.palmCount, 10) || 1);
  const isYoungPalm = form.palmStage === 'Young Palm';
  const modified = scenario ? isFormModifiedFromScenario(form, scenarioId) : true;
  const isCustomOnly = !scenario;
  const isInorganicOnly = !form.materials || form.materials.length === 0;
  const soilAssumed = form.soilType === 'Not Sure' ? getSampleSoilForLocation(form.location) : null;

  const baseResults = scenario ? scenario.results : null;

  return {
    component: 'precisionNutrition',
    isDemo: true,
    scenarioId: scenario ? scenario.id : null,
    scenarioLabel: scenario ? scenario.chipLabel : 'Custom Input (Informational Demo)',
    isYoungPalm,
    isModifiedFromPreset: Boolean(scenario && modified),
    isCustomOnly,
    isInorganicOnly,
    soilAssumed,
    savedAt: null,
    farmProfile: {
      location: form.location,
      zone: form.zone,
      soilType: form.soilType,
      soilAssumed,
      palmStage: form.palmStage,
      variety: form.variety,
      yieldCategory: isYoungPalm ? 'Not applicable (Young Palm)' : form.yieldCategory,
      palmCount,
      noMeter: form.noMeter,
      ec: form.noMeter ? null : form.ec,
      ecUnit: form.ecUnit,
      tds: form.noMeter ? null : form.tds,
      ph: form.noMeter ? null : form.ph,
      nutsTested: form.noMeter ? null : form.nutsTested,
      materials: [...(form.materials || [])],
      recentFertilizer: form.recentFertilizer || null,
      monthsSinceLast: form.monthsSinceLast || null,
      recentHeavyAsh: Boolean(form.recentHeavyAsh),
    },
    nutrientStatus: baseResults ? baseResults.nutrientStatus : null,
    antagonismRisk: baseResults ? baseResults.antagonismRisk : null,
    weatherStatus: baseResults ? baseResults.weatherStatus : null,
    leachingSummary: baseResults ? baseResults.leachingSummary : null,
    fertilizerPlan: baseResults ? baseResults.fertilizerPlan : null,
    estimatedCosts: baseResults ? baseResults.estimatedCosts : null,
    inputCompleteness: baseResults
      ? baseResults.inputCompleteness
      : {
          mode: form.noMeter ? 'limited' : 'custom',
          badge: form.noMeter ? 'Limited Input Demo — No Meter' : 'Custom Input — Informational Only',
          confidenceLabel: 'Not Calculated',
          note: 'No live AI model is connected in this prototype.',
        },
  };
};

// Local demo persistence using AsyncStorage with safe in-memory fallback.
export const saveDemoPlanLocally = async (payload) => {
  const toSave = { ...payload, isDemo: true, savedAt: new Date().toISOString() };
  memoryFallbackPlan = toSave;
  try {
    await AsyncStorage.setItem(SAVED_PLAN_KEY, JSON.stringify(toSave));
    return { ok: true, persisted: true, plan: toSave };
  } catch {
    return { ok: true, persisted: false, plan: toSave };
  }
};

export const loadSavedDemoPlan = async () => {
  try {
    const raw = await AsyncStorage.getItem(SAVED_PLAN_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      memoryFallbackPlan = parsed;
      return parsed;
    }
  } catch {
    // Fall back to current session memory
  }
  return memoryFallbackPlan;
};

export const clearSavedDemoPlan = async () => {
  memoryFallbackPlan = null;
  try {
    await AsyncStorage.removeItem(SAVED_PLAN_KEY);
  } catch {
    // Ignore storage errors
  }
};
