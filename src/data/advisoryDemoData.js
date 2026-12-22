// ---------------------------------------------------------------------------
// CocoPulse AI — Component 4: Risk-Aware Adaptive RAG Agricultural Advisory
// ALL conversations, sufficiency scores, risk thresholds and referral records
// in this file are PREDEFINED SIMULATED DEMONSTRATION DATA.
// Verified CRI documents and checklists have not yet been connected.
// ---------------------------------------------------------------------------

// Structured by locale so Sinhala ('si') and Tamil ('ta') translations can be
// added cleanly in a future version without rewriting screens.
export const ADVISORY_LANGUAGES = [
  { id: 'en', label: 'English', nativeLabel: 'English', available: true },
  { id: 'si', label: 'Sinhala', nativeLabel: 'සිංහල', available: false },
  { id: 'ta', label: 'Tamil', nativeLabel: 'தமிழ்', available: false },
];

export const ADVISORY_STRINGS = {
  en: {
    assistantName: 'CocoGuide',
    assistantSubtitle: 'Your Coconut Farming Assistant',
    demoSafetyBanner: 'Demo — Advice is simulated',
    sourcePendingTitle: 'Source Verification Pending',
    sourcePendingShort: 'Verified CRI source documents have not yet been connected to this demonstration.',
    sourcePendingModal:
      'Official CRI documents and verified advisory references will be integrated after consultation and validation.',
    scoreExplanation:
      'Demo score showing how the proposed system could evaluate available information. The research concept combines weighted farmer details (70%) and CRI evidence relevance (30%), with illustrative thresholds: Low Risk 55%, Medium Risk 65%, High Risk 85%. These demo numbers are simulated, not calibrated probabilities.',
    unsupportedMessage:
      'This demo currently supports three example topics. For other agricultural questions, the full advisory system will be developed later.',
    languageComingSoon:
      'Sinhala and Tamil advisory conversations are planned for a future version of CocoPulse AI. This initial prototype supports English demonstration scenarios only.',
  },
};

export const ADVISORY_DISTRICTS = [
  { district: 'Kurunegala', zone: 'Intermediate' },
  { district: 'Puttalam', zone: 'Intermediate' },
  { district: 'Gampaha', zone: 'Wet' },
  { district: 'Hambantota', zone: 'Dry' },
];

export const ADVISORY_PALM_AGES = [
  'Not specified',
  'Below 15 years',
  '15–30 years',
  'Above 30 years',
];

export const DEFAULT_FARM_CONTEXT = {
  district: 'Kurunegala',
  zone: 'Intermediate',
  season: 'Maha — demonstration context',
  palmAge: 'Not specified',
};

export const RISK_CONFIG = {
  low: {
    label: 'Low Risk',
    threshold: 55,
    tone: 'success',
    color: '#246B50',
    bg: '#EAF3EC',
    border: '#B8DEC4',
  },
  medium: {
    label: 'Medium Risk',
    threshold: 65,
    tone: 'amber',
    color: '#9A6414',
    bg: '#FCF1DE',
    border: '#F0D39A',
  },
  high: {
    label: 'High Risk',
    threshold: 85,
    tone: 'alert',
    color: '#A53528',
    bg: '#FCEAE7',
    border: '#F1BDB5',
  },
};

// ---------------------------------------------------------------------------
// Three Predefined Demonstration Scenarios (independent & deterministic)
// ---------------------------------------------------------------------------
export const ADVISORY_SCENARIOS = [
  {
    id: 'yellow-leaves',
    refCode: 'DEMO-REF-001',
    cardTitle: 'Yellow Coconut Leaves',
    cardTag: 'Clarify → Sample Answer',
    icon: 'leaf-outline',
    accent: '#C48A25',
    tint: '#FCF1DE',
    initialQuestion: 'My coconut leaves are turning yellow.',
    riskLevel: 'medium',
    threshold: 65,
    totalDetails: 4,
    initialKnown: 1,
    initialScore: 22,
    introReply:
      'I can help look into why your coconut leaves are yellowing. Let me ask up to three quick questions to gather important details.',
    questions: [
      {
        id: 'which-leaves',
        detailLabel: 'Affected leaves',
        text: 'Which leaves are yellow?',
        options: ['Whole crown', 'Lower or older leaves', 'Young leaves near the bud', "I don't know"],
        presetAnswer: 'Lower or older leaves',
        knownDelta: 22,
      },
      {
        id: 'leaf-pattern',
        detailLabel: 'Visible leaf pattern',
        text: 'What do you notice on the leaves?',
        options: ['Even yellowing', 'Rust-coloured spots', 'Green band along the midrib', "I don't know"],
        presetAnswer: 'Rust-coloured spots',
        knownDelta: 18,
      },
      {
        id: 'fertilizer-regular',
        detailLabel: 'Regular fertilizer use',
        text: 'Do you apply fertilizer regularly?',
        options: ['Yes', 'No, I stopped', "I don't know"],
        presetAnswer: 'Yes',
        knownDelta: 16,
      },
    ],
    presetOutcome: {
      decision: 'answer',
      finalScore: 78,
      heading: 'Possible Nutrient-Related Problem',
      body: 'Based on this demonstration scenario, a nutrient imbalance, including possible potassium deficiency, may be considered. Similar leaf symptoms can have other causes, so the condition cannot be confirmed from these answers alone.',
      nextSteps: [
        'Record which leaves are affected.',
        'Check recent fertilizer history.',
        'Arrange professional assessment or leaf analysis if symptoms continue.',
        'Follow verified CRI guidance before making treatment decisions.',
      ],
      concernsConsidered: 'Possible nutrient imbalance (such as potassium deficiency) or other leaf stress',
      referralReason: 'Optional officer verification recommended if yellowing continues or spreads.',
    },
  },
  {
    id: 'trunk-damage',
    refCode: 'DEMO-REF-002',
    cardTitle: 'Trunk Damage',
    cardTag: 'High Risk → Referral',
    icon: 'warning-outline',
    accent: '#C94B3E',
    tint: '#FCEAE7',
    initialQuestion: 'There is brown liquid coming from my coconut trunk.',
    riskLevel: 'high',
    threshold: 85,
    totalDetails: 3,
    initialKnown: 1,
    initialScore: 32,
    introReply:
      'Brown liquid on a coconut trunk needs careful attention. Let me ask two quick questions to understand the situation better.',
    questions: [
      {
        id: 'trunk-look',
        detailLabel: 'Trunk condition',
        text: 'What does the trunk look like?',
        options: ['Small holes with chewed fibres', 'Long cracks', "I don't know"],
        presetAnswer: 'Small holes with chewed fibres',
        knownDelta: 32,
      },
      {
        id: 'palm-age',
        detailLabel: 'Palm age',
        text: 'How old is the coconut palm?',
        options: ['Below 15 years', 'Above 15 years', "I don't know"],
        presetAnswer: 'Below 15 years',
        knownDelta: 18,
      },
    ],
    presetOutcome: {
      decision: 'refer',
      finalScore: 82,
      heading: 'Professional Inspection Recommended',
      body: 'The reported symptoms could indicate serious trunk damage or pest activity. Red Palm Weevil is one possible concern, but the cause requires expert confirmation.',
      cautionSteps: [
        'Mark the affected palm clearly so it can be inspected promptly.',
        'Avoid cutting deeply into the trunk before an officer checks it.',
        'Check nearby palms for similar holes, fibres or oozing marks.',
        'Consult a Coconut Development Officer for confirmed assessment.',
      ],
      concernsConsidered: 'Possible serious trunk damage or pest activity (such as Red Palm Weevil)',
      referralReason:
        'High-risk trunk symptoms (82% demo score vs. 85% high-risk threshold) require professional confirmation before any specialist treatment.',
    },
  },
  {
    id: 'falling-nuts',
    refCode: 'DEMO-REF-003',
    cardTitle: 'Falling Young Nuts',
    cardTag: 'Low Info → Referral',
    icon: 'help-circle-outline',
    accent: '#246B50',
    tint: '#EAF3EC',
    initialQuestion: 'My young coconuts are falling.',
    riskLevel: 'low',
    riskNote: 'Illustrative scoring category for this demo — not a general scientific classification of nut fall.',
    threshold: 55,
    totalDetails: 4,
    initialKnown: 1,
    initialScore: 25,
    introReply:
      'Young nut fall can happen for several different reasons. Let me ask three short questions—tap "I don\'t know" if you are not sure.',
    questions: [
      {
        id: 'nut-age',
        detailLabel: 'Age of falling nuts',
        text: 'How old are the falling nuts?',
        options: ['1–3 months', '3–7 months', "I don't know"],
        presetAnswer: "I don't know",
        knownDelta: 18,
      },
      {
        id: 'nut-marks',
        detailLabel: 'Marks on nuts',
        text: 'Do you notice any marks on the nuts?',
        options: ['Triangular patches near the cap', 'Holes', 'No visible marks', "I don't know"],
        presetAnswer: "I don't know",
        knownDelta: 17,
      },
      {
        id: 'recent-drought',
        detailLabel: 'Recent drought',
        text: 'Was there a recent drought?',
        options: ['Yes', 'No', "I don't know"],
        presetAnswer: 'No',
        knownDelta: 15,
      },
    ],
    presetOutcome: {
      decision: 'refer',
      finalScore: 40,
      heading: 'More Information Is Needed',
      body: 'The available information is not enough to identify the cause of young nut fall reliably. An agricultural officer should inspect the affected palms and fallen nuts.',
      cautionSteps: [
        'Keep a few freshly fallen young nuts to show the agricultural officer.',
        'Note whether neighbouring palms are also dropping young nuts.',
        'Record recent rainfall, watering and fertilizer history.',
      ],
      concernsConsidered: 'Multiple possible causes (such as mites, pests, nutrient stress or pollination issues) — unconfirmed',
      referralReason:
        'Information remains insufficient after 3 questions (40% demo score vs. 55% low-risk threshold). Field inspection is needed.',
    },
  },
];

export const getAdvisoryScenario = (id) =>
  ADVISORY_SCENARIOS.find((s) => s.id === id) || null;
