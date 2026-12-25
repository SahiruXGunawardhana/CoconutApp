import AsyncStorage from '@react-native-async-storage/async-storage';
import { SEEDLENS_SCHEMA, getSeedLensScenario } from '../data/seedLensDemoData';

const SAVED_PASSPORTS_KEY = '@cocopulse_seedlens_saved_passports_v1';
let memoryPassports = [];

// Generates a locally unique demonstration Passport ID (not an official CRI registration).
export const generateDemoPassportId = () => {
  const num = String(Math.floor(100000 + Math.random() * 899999));
  return `DEMO-SL-${num}`;
};

// Formats the actual current local date cleanly (e.g. "22 Dec 2026").
export const formatCurrentDate = (date = new Date()) => {
  try {
    return date.toLocaleDateString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  } catch {
    return date.toDateString();
  }
};

// Compares seller's stated variety against simulated AI variety result.
export const compareSellerVariety = (sellerVariety, aiVariety, isUncertain) => {
  if (!sellerVariety || sellerVariety === 'Not Stated') {
    return { status: 'Not Stated', tone: 'neutral', message: 'Seller did not specify a variety.' };
  }
  if (isUncertain || !aiVariety || aiVariety === 'Not Sure') {
    return {
      status: 'Uncertain',
      tone: 'amber',
      message: 'Demo variety result is uncertain — verify nursery records.',
    };
  }
  if (sellerVariety.toLowerCase() === aiVariety.toLowerCase()) {
    return {
      status: 'Matches',
      tone: 'success',
      message: `Matches seller's stated variety (${sellerVariety}) in this demo.`,
    };
  }
  return {
    status: 'Different',
    tone: 'alert',
    message: `Seller stated ${sellerVariety}, while demo result shows ${aiVariety}. Verify nursery records before planting.`,
  };
};

// Builds the reusable SeedLens output record for results, passports and future cross-component integration.
export const buildSeedLensRecord = (scenarioId, formOverrides = {}) => {
  const scenario = getSeedLensScenario(scenarioId);
  if (!scenario) return null;

  const mergedInputs = {
    ...scenario.inputs,
    ...formOverrides,
  };
  const r = scenario.result;
  const varietyConfMap = {};
  (r.varietyConfidence || []).forEach((item) => {
    varietyConfMap[item.name] = item.pct;
  });

  const topConfidence =
    r.varietyConfidence && r.varietyConfidence.length > 0 ? r.varietyConfidence[0].pct : null;

  return {
    component: 'seedLens',
    isDemo: true,
    scenarioId: scenario.id,
    illustrationVariant: scenario.illustrationVariant,
    passportId: generateDemoPassportId(),
    scanDate: formatCurrentDate(),
    nursery: (mergedInputs.nurseryName || '').trim() || 'Demo Nursery (Not specified)',
    location: mergedInputs.location || 'Lunuwila (Demo)',
    userRole: mergedInputs.userRole || 'Farmer',
    ageMonths: mergedInputs.ageUnknown ? null : mergedInputs.ageMonths,
    ageUnknown: Boolean(mergedInputs.ageUnknown),
    varietySeller: mergedInputs.sellerVariety || 'Not Stated',
    varietyAI: r.varietyAI || null,
    varietyConfidence: varietyConfMap,
    varietyConfidenceList: r.varietyConfidence || [],
    varietyTopPct: topConfidence,
    varietyUncertain: Boolean(r.varietyUncertain),
    varietyNote: r.varietyNote || null,
    grade: r.grade || null,
    gradeReliability: r.gradeReliability || null,
    possibleCategories: r.possibleCategories || null,
    outcomeType: r.outcomeType,
    measurements: r.measurements ? { ...r.measurements } : null,
    measurementReliability: r.measurementReliability || null,
    measurementNote: r.measurementNote || null,
    reasons: r.reasons || [],
    warnings: r.warnings || [],
    explanation: r.explanation || null,
    retakeHeading: r.heading || null,
    retakeMessage: r.message || null,
    retakeTips: r.tips || [],
    healthFlag: Boolean(r.healthFlag),
    referred: r.outcomeType === 'uncertain',
    referralReason: r.referralReason || null,
    canCreatePassport: Boolean(r.canCreatePassport),
    checkedBy: 'SeedLens Demo',
  };
};

// Encodes a compact, versioned JSON payload for genuinely scannable cross-device QR codes.
export const encodePassportQrPayload = (record) => {
  const positiveReasons = (record.reasons || [])
    .filter((x) => x.impact === 'positive')
    .map((x) => x.label)
    .slice(0, 2);
  const negativeReasons = (record.reasons || [])
    .filter((x) => x.impact === 'negative')
    .map((x) => x.label)
    .slice(0, 2);

  const payload = {
    t: SEEDLENS_SCHEMA.type,
    v: SEEDLENS_SCHEMA.version,
    demo: true,
    id: record.passportId,
    dt: record.scanDate,
    nur: record.nursery.slice(0, 48),
    age: record.ageUnknown ? null : record.ageMonths,
    var: record.varietyAI,
    vp: record.varietyTopPct,
    svar: record.varietySeller,
    gr: record.grade,
    rel: record.gradeReliability,
    m: record.measurements
      ? {
          h: record.measurements.height,
          g: record.measurements.collarGirth,
          l: record.measurements.leafCount,
          s: record.measurements.splitLeaves,
        }
      : null,
    pos: positiveReasons,
    neg: negativeReasons,
    note: 'Demo record - Not CRI certified',
  };

  return JSON.stringify(payload);
};

// Validates and decodes a scanned QR string into a read-only passport record.
export const decodePassportQrPayload = (rawData) => {
  if (!rawData || typeof rawData !== 'string') {
    return { ok: false, error: 'Empty or unreadable QR code.' };
  }

  let parsed;
  try {
    parsed = JSON.parse(rawData);
  } catch {
    return {
      ok: false,
      error: 'This QR code is not a SeedLens seedling passport.',
    };
  }

  if (!parsed || typeof parsed !== 'object' || parsed.t !== SEEDLENS_SCHEMA.type) {
    return {
      ok: false,
      error: 'Unrecognized QR code. Please scan a SeedLens demonstration passport QR.',
    };
  }

  if (parsed.v !== SEEDLENS_SCHEMA.version) {
    return {
      ok: false,
      error: `Unsupported SeedLens passport version (v${parsed.v ?? '?'}).`,
    };
  }

  if (!parsed.id || !parsed.gr || !parsed.var) {
    return {
      ok: false,
      error: 'This SeedLens QR code is missing required passport fields.',
    };
  }

  const reasons = [
    ...(Array.isArray(parsed.pos) ? parsed.pos.map((label) => ({ label, impact: 'positive', strength: 0.75 })) : []),
    ...(Array.isArray(parsed.neg) ? parsed.neg.map((label) => ({ label, impact: 'negative', strength: 0.65 })) : []),
  ];

  const warnings = [];
  if (parsed.age === null || parsed.age === undefined) {
    warnings.push({
      id: 'age-unknown',
      title: 'Age Unknown',
      text: 'Age was recorded as Unknown — variety confidence may be lower.',
    });
  }

  const record = {
    component: 'seedLens',
    isDemo: true,
    scannedFromQr: true,
    illustrationVariant: parsed.gr === 'A' ? 'gradeA' : parsed.gr === 'B' ? 'gradeB' : 'uncertain',
    passportId: String(parsed.id),
    scanDate: String(parsed.dt || 'Not recorded'),
    nursery: String(parsed.nur || 'Demo Nursery'),
    ageMonths: parsed.age === null || parsed.age === undefined ? null : Number(parsed.age),
    ageUnknown: parsed.age === null || parsed.age === undefined,
    varietySeller: String(parsed.svar || 'Not Stated'),
    varietyAI: String(parsed.var),
    varietyTopPct: typeof parsed.vp === 'number' ? parsed.vp : null,
    varietyUncertain: parsed.var === 'Not Sure',
    grade: String(parsed.gr),
    gradeReliability: String(parsed.rel || 'Demo'),
    measurements: parsed.m
      ? {
          height: parsed.m.h,
          collarGirth: parsed.m.g,
          leafCount: parsed.m.l,
          splitLeaves: parsed.m.s,
        }
      : null,
    reasons,
    warnings,
    checkedBy: 'SeedLens Demo',
    canCreatePassport: true,
  };

  return { ok: true, record };
};

// Local persistence for saved demonstration passports.
export const savePassportLocally = async (record) => {
  const entry = { ...record, savedAt: new Date().toISOString() };
  memoryPassports = [entry, ...memoryPassports.filter((p) => p.passportId !== entry.passportId)].slice(0, 10);
  try {
    await AsyncStorage.setItem(SAVED_PASSPORTS_KEY, JSON.stringify(memoryPassports));
    return { ok: true, persisted: true };
  } catch {
    return { ok: true, persisted: false };
  }
};

export const loadSavedPassports = async () => {
  try {
    const raw = await AsyncStorage.getItem(SAVED_PASSPORTS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        memoryPassports = parsed;
        return parsed;
      }
    }
  } catch {
    // Fall back to in-memory list
  }
  return memoryPassports;
};

// Builds plain-text share content for Seedling Passport or Officer Referral.
export const buildShareablePassportText = (record) => {
  const m = record.measurements;
  const measLine = m
    ? `Height: ${m.height} cm | Collar Girth: ${m.collarGirth} cm | Leaves: ${m.leafCount} (${m.splitLeaves} split)`
    : 'Measurements: Not available';
  const reasonsLine =
    record.reasons && record.reasons.length > 0
      ? record.reasons.map((r) => `- ${r.impact === 'positive' ? '+' : '−'} ${r.label}`).join('\n')
      : '- None recorded';

  return [
    'CocoPulse AI — SeedLens Seedling Passport (DEMO)',
    'Status: Demo Record — Not CRI Certified',
    '',
    `Passport ID: ${record.passportId}`,
    `Date Scanned: ${record.scanDate}`,
    `Nursery / Seller: ${record.nursery}`,
    `Age: ${record.ageUnknown ? 'Unknown' : `${record.ageMonths} months`}`,
    `Quality Grade: ${record.grade === 'NotSure' ? 'Not Sure' : `Grade ${record.grade}`} (Reliability: ${record.gradeReliability})`,
    `Demo Variety: ${record.varietyAI}${record.varietyTopPct ? ` (${record.varietyTopPct}%)` : ''}`,
    `Seller Stated Variety: ${record.varietySeller}`,
    measLine,
    '',
    'Key Factors (Demo):',
    reasonsLine,
    '',
    `Checked by: ${record.checkedBy || 'SeedLens Demo'}`,
    'Notice: Simulated research prototype output pending CRI validation.',
  ].join('\n');
};

export const buildShareableSeedlingReferralText = (record) => [
  'CocoPulse AI — SeedLens Officer Referral Summary (DEMO)',
  'Notice: Demo Referral — Not Automatically Submitted',
  '',
  `Seedling ID: ${record.passportId}`,
  `Date: ${record.scanDate}`,
  `Nursery / Seller: ${record.nursery}`,
  `Age: ${record.ageUnknown ? 'Unknown' : `${record.ageMonths} months`}`,
  `Seller Stated Variety: ${record.varietySeller}`,
  `Demo Assessment: ${record.grade === 'NotSure' ? 'Not Sure' : `Grade ${record.grade}`}${record.possibleCategories ? ` (Possible: ${record.possibleCategories})` : ''}`,
  `Measurement Reliability: ${record.measurementReliability || 'Low'}`,
  `Reason for Referral: ${record.referralReason || 'Professional verification recommended.'}`,
  '',
  'Generated by CocoPulse AI SeedLens prototype for manual sharing with an authorized agricultural officer.',
].join('\n');
