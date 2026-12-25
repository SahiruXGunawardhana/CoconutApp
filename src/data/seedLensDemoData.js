// ---------------------------------------------------------------------------
// CocoPulse AI — Component 3: SeedLens (Seedling Quality & Variety Scanner)
// ALL measurements, grades, variety confidences, reasons and QR records in
// this file are PREDEFINED FICTIONAL DEMONSTRATION DATA pending CRI validation.
// ---------------------------------------------------------------------------

export const SEEDLENS_SCHEMA = {
  type: 'seedlens-passport',
  version: 1,
};

export const SEEDLENS_STRINGS = {
  en: {
    demoBadge: 'Demo Simulation — Pending CRI Validation',
    passportBadge: 'Demo Record — Not CRI Certified',
    qrDisclaimer: 'Demo record only — not CRI certified or cryptographically authenticated.',
    uploadNotice:
      'Image-based AI assessment is not connected in this demo. Select a sample scenario to explore how SeedLens works.',
    stationNotice:
      'Automated turntable scanning-station support is planned for a future version of SeedLens. In this prototype, please use guided phone capture or a demo scenario.',
    unknownAgeNote: 'Age is unknown. Variety assessment may be less reliable.',
    explanationNote: 'Explanation based on predefined demonstration data.',
  },
};

export const SELLER_VARIETY_OPTIONS = ['Tall', 'Dwarf', 'Hybrid', 'Not Stated'];

export const USER_ROLE_OPTIONS = ['Farmer', 'Nursery Officer'];

export const DEMO_LOCATIONS = [
  'Lunuwila (Demo)',
  'Kurunegala (Demo)',
  'Puttalam (Demo)',
  'Gampaha (Demo)',
];

export const PHOTO_SLOTS = [
  {
    id: 'front',
    title: 'Front View',
    required: true,
    tip: 'Keep the whole seedling visible.',
    viewKey: 'front',
  },
  {
    id: 'side',
    title: 'Side View',
    required: true,
    tip: 'Turn approximately 90° and capture the side.',
    viewKey: 'side',
  },
  {
    id: 'top',
    title: 'Top View',
    required: false,
    tip: 'Show the leaves from above.',
    viewKey: 'top',
  },
  {
    id: 'collar',
    title: 'Collar Close-Up',
    required: false,
    tip: 'Focus on the base just above the soil.',
    viewKey: 'collar',
  },
];

export const MEASUREMENT_INFO = {
  height: {
    label: 'Height',
    unit: 'cm',
    icon: 'resize-outline',
    explanation: 'Measured from the collar base at the top of the nut/soil up to the tip of the tallest leaf.',
  },
  collarGirth: {
    label: 'Collar Girth',
    unit: 'cm',
    icon: 'ellipse-outline',
    explanation: 'The thickness around the base of the seedling, just above the soil.',
  },
  leafCount: {
    label: 'Number of Leaves',
    unit: 'leaves',
    icon: 'leaf-outline',
    explanation: 'Total count of active green leaves emerging from the coconut seedling.',
  },
  splitLeaves: {
    label: 'Split Leaves',
    unit: 'split',
    icon: 'git-branch-outline',
    explanation: 'Number of leaves that have begun splitting into individual leaflets — an indicator of seedling maturity.',
  },
};

export const ANALYSIS_STAGES = [
  { id: 'quality', label: 'Checking photo quality' },
  { id: 'features', label: 'Identifying seedling features' },
  { id: 'traits', label: 'Measuring physical traits' },
  { id: 'grade', label: 'Evaluating seedling quality' },
  { id: 'variety', label: 'Checking coconut variety' },
  { id: 'reliability', label: 'Reviewing result reliability' },
];

export const GRADE_THEMES = {
  A: {
    code: 'Grade A',
    status: 'Good to Plant — Demo',
    shortStatus: 'Good to Plant',
    bg: '#E8F5EC',
    border: '#B8DEC4',
    accent: '#1E6B4B',
    badgeBg: '#246B50',
    icon: 'checkmark-circle',
  },
  B: {
    code: 'Grade B',
    status: 'Acceptable — Demo',
    shortStatus: 'Acceptable',
    bg: '#FDF4E3',
    border: '#F0D39A',
    accent: '#9A6414',
    badgeBg: '#D99326',
    icon: 'alert-circle',
  },
  Reject: {
    code: 'Reject',
    status: 'Not Recommended — Demo',
    shortStatus: 'Not Recommended',
    bg: '#FCECE9',
    border: '#F1BDB5',
    accent: '#A53528',
    badgeBg: '#C94B3E',
    icon: 'close-circle',
  },
  NotSure: {
    code: 'Assessment Uncertain',
    status: 'Not Sure — Verification Needed',
    shortStatus: 'Not Sure',
    bg: '#F2F4F1',
    border: '#D4DDD6',
    accent: '#566761',
    badgeBg: '#6B7D76',
    icon: 'help-circle',
  },
};

// ---------------------------------------------------------------------------
// Four Predefined Demonstration Scenarios (exact specification values)
// ---------------------------------------------------------------------------
export const SEEDLENS_SCENARIOS = [
  {
    id: 'scenario1',
    cardTitle: 'Grade A — Healthy Seedling',
    cardSubtitle: 'Good quality Hybrid seedling.',
    tag: 'Grade A · High',
    accent: '#246B50',
    tint: '#EAF3EC',
    icon: 'checkmark-circle-outline',
    illustrationVariant: 'gradeA',
    inputs: {
      ageUnknown: false,
      ageMonths: 9,
      sellerVariety: 'Hybrid',
      nurseryName: 'Demo Nursery, Lunuwila',
      userRole: 'Farmer',
      location: 'Lunuwila (Demo)',
      scaleCardConfirmed: true,
      sampleSlots: ['front', 'side', 'top', 'collar'],
    },
    analysisStopsAt: null,
    result: {
      outcomeType: 'graded',
      grade: 'A',
      gradeReliability: 'High',
      possibleCategories: null,
      measurements: {
        height: 64,
        collarGirth: 10.2,
        leafCount: 6,
        splitLeaves: 2,
      },
      measurementReliability: 'High (Demo)',
      varietyAI: 'Hybrid',
      varietyUncertain: false,
      varietyConfidence: [
        { name: 'Hybrid', pct: 82 },
        { name: 'Tall', pct: 13 },
        { name: 'Dwarf', pct: 5 },
      ],
      reasons: [
        { label: 'Thick collar girth', impact: 'positive', strength: 0.88 },
        { label: 'Good leaf count', impact: 'positive', strength: 0.78 },
        { label: 'Healthy seedling height & leaf splitting', impact: 'positive', strength: 0.7 },
      ],
      warnings: [],
      healthFlag: false,
      canCreatePassport: true,
      referralReason: null,
    },
  },
  {
    id: 'scenario2',
    cardTitle: 'Grade B — Age Unknown',
    cardSubtitle: 'Acceptable Tall seedling.',
    tag: 'Grade B · Medium',
    accent: '#C48A25',
    tint: '#FCF1DE',
    icon: 'time-outline',
    illustrationVariant: 'gradeB',
    inputs: {
      ageUnknown: true,
      ageMonths: null,
      sellerVariety: 'Tall',
      nurseryName: 'Demo Nursery, Kurunegala',
      userRole: 'Farmer',
      location: 'Kurunegala (Demo)',
      scaleCardConfirmed: true,
      sampleSlots: ['front', 'side'],
    },
    analysisStopsAt: null,
    result: {
      outcomeType: 'graded',
      grade: 'B',
      gradeReliability: 'Medium',
      possibleCategories: null,
      measurements: {
        height: 55,
        collarGirth: 7.4,
        leafCount: 4,
        splitLeaves: 0,
      },
      measurementReliability: 'Medium (Demo)',
      varietyAI: 'Tall',
      varietyUncertain: false,
      varietyConfidence: [
        { name: 'Tall', pct: 71 },
        { name: 'Hybrid', pct: 24 },
        { name: 'Dwarf', pct: 5 },
      ],
      reasons: [
        { label: 'Collar girth is relatively thin', impact: 'negative', strength: 0.65 },
        { label: 'Height is acceptable', impact: 'positive', strength: 0.58 },
      ],
      warnings: [
        {
          id: 'age-unknown',
          title: 'Age Unknown — Confidence May Be Lower',
          text: 'Variety identification may be less reliable without seedling age information.',
        },
      ],
      healthFlag: false,
      canCreatePassport: true,
      referralReason: null,
    },
  },
  {
    id: 'scenario3',
    cardTitle: 'Uncertain Assessment',
    cardSubtitle: 'Professional verification recommended.',
    tag: 'Not Sure · Refer',
    accent: '#5B7C99',
    tint: '#E8EFF5',
    icon: 'help-circle-outline',
    illustrationVariant: 'uncertain',
    inputs: {
      ageUnknown: false,
      ageMonths: 6,
      sellerVariety: 'Hybrid',
      nurseryName: 'Demo Nursery, Puttalam',
      userRole: 'Nursery Officer',
      location: 'Puttalam (Demo)',
      scaleCardConfirmed: true,
      sampleSlots: ['front', 'side', 'collar'],
    },
    analysisStopsAt: null,
    result: {
      outcomeType: 'uncertain',
      grade: 'NotSure',
      gradeReliability: 'Low',
      possibleCategories: 'Grade B or Reject',
      explanation: 'The available information is not reliable enough to grade this seedling confidently.',
      // Collar image obstructed by soil — do NOT invent missing physical measurements!
      measurements: null,
      measurementReliability: 'Collar Girth: Low Reliability',
      measurementNote: 'Collar region is partly obstructed by soil in this sample, so reliable physical measurements are not issued.',
      varietyAI: 'Not Sure',
      varietyUncertain: true,
      // Dwarf confidence was not specified in the source document — do NOT invent it!
      varietyConfidence: [
        { name: 'Hybrid', pct: 48 },
        { name: 'Tall', pct: 45 },
      ],
      varietyNote: 'Not Sure — Variety Needs Verification (Hybrid and Tall scores are too close; Dwarf score not specified in this demo case).',
      reasons: [
        { label: 'Collar image partly obstructed by soil', impact: 'negative', strength: 0.82 },
        { label: 'Ambiguous variety prediction (Hybrid 48% vs. Tall 45%)', impact: 'negative', strength: 0.74 },
      ],
      warnings: [
        {
          id: 'uncertain',
          title: 'Professional Verification Recommended',
          text: 'Collar girth measurement reliability is low and variety scores are close. Retake a clearer collar photo or consult an agricultural officer.',
        },
      ],
      healthFlag: false,
      canCreatePassport: false,
      referralReason:
        'Unclear collar image partly obstructed by soil (Collar Girth: Low Reliability) and ambiguous variety prediction (Hybrid 48% vs. Tall 45%). Possible categories: Grade B or Reject.',
    },
  },
  {
    id: 'scenario4',
    cardTitle: 'Photo Retake Required',
    cardSubtitle: 'Image quality needs improvement.',
    tag: 'Quality Check',
    accent: '#C94B3E',
    tint: '#FCEAE7',
    icon: 'camera-reverse-outline',
    illustrationVariant: 'retake',
    inputs: {
      ageUnknown: false,
      ageMonths: 8,
      sellerVariety: 'Not Stated',
      nurseryName: 'Demo Nursery, Lunuwila',
      userRole: 'Farmer',
      location: 'Lunuwila (Demo)',
      scaleCardConfirmed: false,
      sampleSlots: ['front', 'side'],
    },
    analysisStopsAt: 'quality',
    result: {
      outcomeType: 'retake',
      heading: 'Photo Quality Insufficient',
      message: 'Photo not clear enough. Please retake with the scale card next to the seedling.',
      tips: [
        'Hold the phone steady in good natural daylight so leaves and collar are sharp.',
        'Place the printed reference scale card upright beside the polybag.',
        'Keep the full coconut seedling from polybag base to top leaf tip inside the frame.',
      ],
      canCreatePassport: false,
    },
  },
];

export const getSeedLensScenario = (id) =>
  SEEDLENS_SCENARIOS.find((s) => s.id === id) || null;
