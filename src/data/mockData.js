// ---------------------------------------------------------------------------
// CocoPulse AI — mock data
// EVERYTHING in this file is SAMPLE / DEMONSTRATION data. Nothing here comes
// from a real plantation, a trained model or a validated CRI dataset.
// ---------------------------------------------------------------------------

export const images = {
  hero: require('../../assets/images/hero-plantation.jpg'),
  aerial: require('../../assets/images/aerial-plantation.jpg'),
  closeup: require('../../assets/images/palm-closeup.jpg'),
  budRot: require('../../assets/images/sample-bud-rot.jpg'),
  wclwd: require('../../assets/images/sample-wclwd.jpg'),
  grayLeafSpot: require('../../assets/images/sample-gray-leaf-spot.jpg'),
  budRootDropping: require('../../assets/images/sample-bud-root-dropping.jpg'),
  stemBleeding: require('../../assets/images/sample-stem-bleeding.jpg'),
  leafRot: require('../../assets/images/sample-leaf-rot.jpg'),
  caterpillar: require('../../assets/images/sample-caterpillar.jpg'),
  whitefly: require('../../assets/images/sample-whitefly.jpg'),
  mite: require('../../assets/images/sample-mite.jpg'),
};

export const researchMeta = {
  title: 'An Integrated AI-Driven Decision Support System for Sustainable Coconut Farming',
  group: 'R27-DS-295',
  builtOn: 'SaruPol',
};

// --- Four research components ---------------------------------------------
export const components = [
  {
    id: 'plant-health',
    number: '01',
    title: 'Plant Health Intelligence',
    subtitle: 'Aerial Surveillance, Disease & Pest Detection',
    icon: 'scan-circle-outline',
    status: 'Demo Available',
    available: true,
    accent: '#246B50',
    tint: '#EAF3EC',
    summary:
      'Drone-based plantation surveillance, disease classification, dedicated pest identification and Bud Rot severity assessment.',
  },
  {
    id: 'nutrition',
    number: '02',
    title: 'Precision Nutrition',
    subtitle: 'Smart Fertilizer Planning & Nutrient Insights',
    icon: 'flask-outline',
    status: 'Demo Available',
    available: true,
    accent: '#B58A3E',
    tint: '#F7EEDC',
    summary:
      'Non-destructive nutrient assessment, nutrient interaction analysis, organic–inorganic fertilizer optimization and rainfall-aware application scheduling.',
    highlights: [
      'Non-destructive nutrient assessment',
      'Nutrient interaction & antagonism analysis',
      'Organic–inorganic fertilizer optimization',
      'Rainfall-aware application scheduling',
    ],
  },
  {
    id: 'seedlens',
    number: '03',
    title: 'SeedLens',
    subtitle: 'Seedling Quality & Variety Assessment',
    icon: 'leaf-outline',
    status: 'Demo Available',
    available: true,
    accent: '#3A8A68',
    tint: '#E3F1E8',
    summary:
      'Automated seedling measurements, explainable quality grading, coconut variety identification and QR-based seedling passports.',
    highlights: [
      'Automated seedling measurements',
      'Explainable quality grading',
      'Coconut variety identification with uncertainty handling',
      'QR-based seedling passports',
    ],
  },
  {
    id: 'advisor',
    number: '04',
    title: 'AI Farming Advisor',
    subtitle: 'Personalized Guidance & Expert Support',
    icon: 'chatbubble-ellipses-outline',
    status: 'Demo Available',
    available: true,
    accent: '#246B50',
    tint: '#EAF3EC',
    summary:
      'Risk-aware, adaptive retrieval-augmented guidance grounded in CRI-validated knowledge, with expert referral when risk is high.',
    highlights: [
      'Farmer-specific guidance from CRI-validated knowledge',
      'Adaptive clarification questions',
      'Context & evidence sufficiency assessment',
      'Risk-based expert referral',
    ],
  },
];

export const getComponent = (id) => components.find((c) => c.id === id);

// --- Demo plantation -------------------------------------------------------
export const demoPlantation = {
  name: 'Palmyra Demo Estate',
  block: 'Block A · 12 ha (simulated)',
  region: 'Demo Region — Coconut Triangle, Sri Lanka',
  monitoringStatus: 'Simulated monitoring active',
  hotspots: 3,
  palmsSurveyed: '≈ 1,800 palms (sample)',
  lastSurvey: 'Demonstration survey · Sample flight 14',
  surveyDate: 'Sample date — not a real survey',
  healthLabel: 'Mostly healthy appearance',
  // proportions of the sample palm grid (derived below)
};

// --- Aerial stress grid ----------------------------------------------------
// 0 = healthy appearance, 1 = potential stress, 2 = requires inspection
// Hand-authored sample pattern; no real imagery analysis.
export const aerialGridRows = [
  '0000000000',
  '0000000100',
  '0100000110',
  '0000000120',
  '0000100110',
  '0000000100',
  '0000000000',
  '0010000000',
  '0120000000',
  '0110000000',
  '0010000000',
  '0000000000',
];

export const aerialGrid = aerialGridRows.map((row) => row.split('').map(Number));

// Sample hotspot markers (grid row / column centres). Simulated.
export const aerialHotspots = [
  { id: 'H1', row: 3.0, col: 8.3, level: 2, label: 'Hotspot 1' },
  { id: 'H2', row: 8.6, col: 1.8, level: 2, label: 'Hotspot 2' },
  { id: 'H3', row: 4.5, col: 4.5, level: 1, label: 'Hotspot 3' },
];

export const stressLegend = [
  { level: 0, label: 'Healthy appearance', color: '#7FD3A0' },
  { level: 1, label: 'Potential stress', color: '#F2B84B' },
  { level: 2, label: 'Requires inspection', color: '#EF6A57' },
];

export const aerialSummary = (() => {
  const counts = [0, 0, 0];
  aerialGrid.forEach((row) => row.forEach((v) => (counts[v] += 1)));
  const total = counts[0] + counts[1] + counts[2];
  return { counts, total };
})();

// --- Demo palm identities --------------------------------------------------
// Each grid cell is one simulated palm with a stable, unique demonstration ID.
// These are NOT GPS coordinates or real plantation records.
export const plantationBlocks = ['North Block', 'South Block', 'East Block'];

export const palmStatus = [
  {
    label: 'Healthy Appearance',
    action: 'No immediate action needed.',
    icon: 'checkmark-circle',
  },
  {
    label: 'Potential Stress',
    action: 'Monitor this palm and check for visible changes.',
    icon: 'eye',
  },
  {
    label: 'Requires Inspection',
    action: 'Inspect this palm for possible disease or pest symptoms.',
    icon: 'alert-circle',
  },
];

// North Block = rows 1-5 · South Block = lower-left · East Block = lower-right
const blockForCell = (r, c) => (r <= 4 ? 0 : c <= 4 ? 1 : 2);

export const palmRegistry = (() => {
  const counters = [0, 0, 0];
  return aerialGrid.map((row, r) =>
    row.map((level, c) => {
      const b = blockForCell(r, c);
      counters[b] += 1;
      const number = String(counters[b]).padStart(3, '0');
      return {
        block: plantationBlocks[b],
        blockIndex: b,
        number,
        id: `${plantationBlocks[b]} – Palm ${number}`,
        level,
      };
    })
  );
})();

export const getPalm = (r, c) => palmRegistry[r][c];

// --- Regional monitoring ---------------------------------------------------
// No verified regional data exists yet, so this is intentionally empty.
// Add genuine records later, e.g.:
//   { id: 'r1', region: 'Region name', note: 'Short description', status: 'Status label' }
// The Regional Monitoring section renders them automatically.
export const regionalMonitoring = [];

// --- Drone image analysis (simulated) -------------------------------------
// Zone grids are hand-authored demonstration patterns, 6 rows x 8 columns.
// 0 = healthy vegetation, 1 = potential stress, 2 = needs inspection.
const parseGrid = (rows) => rows.map((r) => r.split('').map(Number));

export const variSampleGrid = parseGrid([
  '00000100',
  '00001100',
  '00000120',
  '01000000',
  '11000000',
  '01000100',
]);

// Representative NDVI-style map values: 0 (low vigour) .. 4 (high vigour).
export const ndviSampleMap = parseGrid([
  '44443444',
  '44432344',
  '43321244',
  '44421034',
  '34422244',
  '44444434',
]);

export const ndviPalette = ['#C9483A', '#EE8C4B', '#F2D45C', '#8FCB6E', '#3E9E5E'];

export const ndviResultGrid = ndviSampleMap.map((row) =>
  row.map((v) => (v >= 3 ? 0 : v === 2 ? 1 : 2))
);

export const zoneColors = ['#7FD3A0', '#F2B84B', '#EF6A57'];

export const summarizeGrid = (grid) => {
  const counts = [0, 0, 0];
  grid.forEach((row) => row.forEach((v) => (counts[v] += 1)));
  return { counts, total: counts[0] + counts[1] + counts[2] };
};

export const droneAnalyses = [
  {
    id: 'vari',
    tabTitle: 'RGB Drone',
    tabSub: 'VARI',
    icon: 'camera-outline',
    title: 'RGB Drone Analysis (VARI)',
    description: 'Assess visible vegetation conditions using standard color drone images.',
    inputLabel: 'Standard color (RGB) drone image',
    inputNote: 'Any normal color photo can be previewed here.',
    headline: 'Mostly healthy vegetation, with a few areas to watch.',
    resultGrid: variSampleGrid,
    resultImage: 'aerial',
  },
  {
    id: 'ndvi',
    tabTitle: 'Multispectral',
    tabSub: 'NDVI',
    icon: 'sunny-outline',
    title: 'Multispectral Drone Analysis (NDVI)',
    description: 'Explore vegetation health using multispectral drone imagery.',
    inputLabel: 'NDVI map or multispectral image',
    inputNote:
      'NDVI needs near-infrared and red-band data, so it cannot be calculated from an ordinary color photo. Upload an existing NDVI map or multispectral image to preview it, or use the sample map.',
    headline: 'Most vegetation looks vigorous, with some areas needing a closer look.',
    resultGrid: ndviResultGrid,
    resultImage: 'aerial',
  },
];

export const analysisResultLabels = [
  { level: 0, label: 'Healthy Vegetation', icon: 'leaf' },
  { level: 1, label: 'Potential Stress Areas', icon: 'eye' },
  { level: 2, label: 'Areas Needing Inspection', icon: 'alert-circle' },
];

// --- Diagnostic modes ------------------------------------------------------
export const assessmentModes = [
  { id: 'disease', label: 'Disease Detection', icon: 'medkit-outline' },
  { id: 'pest', label: 'Pest Infestation', icon: 'bug-outline' },
];

// --- Sample cases ----------------------------------------------------------
export const sampleCases = [
  {
    id: 'bud-rot',
    mode: 'disease',
    name: 'Bud Rot',
    shortName: 'Bud Rot',
    category: 'Disease Assessment',
    image: images.budRot,
    statusLevel: 'inspect',
    statusLabel: 'Requires field inspection',
    description:
      'Sample case illustrating a palm crown where the youngest central spear leaf appears discoloured and weakened.',
    hasSeverity: true,
    indicators: [
      'Youngest spear leaf looks pale, yellow or brownish',
      'Central crown tissue appears to be softening or collapsing',
      'Outer fronds may still look green at first',
      'Crown may give off an unusual odour when examined closely',
    ],
    relatedSymptoms: ['Crown or bud symptoms'],
  },
  {
    id: 'wclwd',
    mode: 'disease',
    name: 'Weligama Coconut Leaf Wilt Disease (WCLWD)',
    shortName: 'WCLWD',
    category: 'Disease Assessment',
    image: images.wclwd,
    statusLevel: 'inspect',
    statusLabel: 'Requires field inspection',
    description:
      'Sample case illustrating drooping and yellowing fronds in the middle crown, as discussed for WCLWD in the proposed research.',
    hasSeverity: false,
    indicators: [
      'Fronds look flaccid and bend downward',
      'Leaflets may yellow and then dry from the tips',
      'Symptoms are often visible in the middle to lower crown',
      'Neighbouring palms may show a similar pattern',
    ],
    relatedSymptoms: ['Visible leaf discoloration', 'Drooping fronds'],
  },
  {
    id: 'gray-leaf-spot',
    mode: 'disease',
    name: 'Gray Leaf Spot',
    shortName: 'Gray Leaf Spot',
    category: 'Disease Assessment',
    image: images.grayLeafSpot,
    statusLevel: 'attention',
    statusLabel: 'Monitoring recommended',
    description:
      'Sample case illustrating greyish-white leaf spots with dark brown borders on coconut leaflets.',
    hasSeverity: false,
    indicators: [
      'Small oval or irregular spots with greyish-white centres',
      'Dark reddish-brown margins, sometimes with a faint yellow halo',
      'Spots may join together into dry, scorched-looking patches',
      'Often appears first on older, lower coconut fronds',
    ],
    guidance: [
      { icon: 'search-outline', text: 'Check older and neighbouring fronds to see how widespread the leaf spots are.' },
      { icon: 'create-outline', text: 'Note plantation drainage, humidity and any recent changes in palm vigour.' },
      { icon: 'people-outline', text: 'Consult a qualified agricultural officer to confirm the condition.' },
      { icon: 'shield-checkmark-outline', text: 'Follow verified CRI guidance for any management or care decisions.' },
    ],
    relatedSymptoms: ['Visible leaf discoloration'],
  },
  {
    id: 'bud-root-dropping',
    mode: 'disease',
    name: 'Bud Root Dropping',
    shortName: 'Bud Root Dropping',
    category: 'Disease Assessment',
    image: images.budRootDropping,
    statusLevel: 'inspect',
    statusLabel: 'Requires field inspection',
    description:
      'Sample case illustrating crown and basal distress with drooping lower fronds and premature dropping of young nuts.',
    hasSeverity: false,
    indicators: [
      'Lower and outer fronds yellow, dry out and droop downward',
      'Crown and bud area look weakened with reduced new growth',
      'Immature nuts or buttons drop prematurely around the palm base',
      'Base of the palm and surrounding soil may show signs of stress or poor drainage',
    ],
    guidance: [
      { icon: 'search-outline', text: 'Inspect the crown, fallen young nuts and the base of the palm carefully.' },
      { icon: 'create-outline', text: 'Record how many palms show similar drooping or nut shedding and check soil drainage.' },
      { icon: 'people-outline', text: 'Consult a qualified agricultural officer promptly for field confirmation.' },
      { icon: 'shield-checkmark-outline', text: 'Follow verified CRI guidance before taking any treatment or sanitation steps.' },
    ],
    relatedSymptoms: ['Crown or bud symptoms', 'Drooping fronds', 'Premature nut fall'],
  },
  {
    id: 'stem-bleeding',
    mode: 'disease',
    name: 'Stem Bleeding',
    shortName: 'Stem Bleeding',
    category: 'Disease Assessment',
    image: images.stemBleeding,
    statusLevel: 'inspect',
    statusLabel: 'Requires field inspection',
    description:
      'Sample case illustrating dark reddish-brown liquid oozing from bark cracks along a coconut palm trunk.',
    hasSeverity: false,
    indicators: [
      'Dark reddish-brown or rust-coloured liquid oozing from trunk cracks',
      'Vertical dark brown to black dried streaks running down the bark',
      'Cracks or softened patches often appear on the lower to middle trunk',
      'Nearby bark may look discoloured or sunken when examined closely',
    ],
    guidance: [
      { icon: 'search-outline', text: 'Inspect the full height of the trunk for oozing cracks and dark vertical stains.' },
      { icon: 'create-outline', text: 'Record the height and spread of the marks and monitor whether they expand over time.' },
      { icon: 'people-outline', text: 'Consult a qualified agricultural officer to assess internal stem condition.' },
      { icon: 'shield-checkmark-outline', text: 'Follow verified CRI guidance for safe wound care and management.' },
    ],
    relatedSymptoms: ['Trunk cracks or oozing'],
  },
  {
    id: 'leaf-rot',
    mode: 'disease',
    name: 'Leaf Rot',
    shortName: 'Leaf Rot',
    category: 'Disease Assessment',
    image: images.leafRot,
    statusLevel: 'inspect',
    statusLabel: 'Requires field inspection',
    description:
      'Sample case illustrating blackened, rotting and frayed leaflet tips on young emerging coconut fronds.',
    hasSeverity: false,
    indicators: [
      'Dark brown to black rotting on the tips of emerging young leaflets',
      'Newly unfurling central fronds appear ragged, frayed or tattered',
      'Affected tender leaflets dry out and break off near the ends',
      'Outer mature fronds may still appear mostly green',
    ],
    guidance: [
      { icon: 'search-outline', text: 'Inspect the central spear leaf and young inner fronds for spreading dark rot.' },
      { icon: 'create-outline', text: 'Record visible leaf symptoms and note whether wet weather preceded them.' },
      { icon: 'people-outline', text: 'Consult a qualified agricultural officer for accurate field confirmation.' },
      { icon: 'shield-checkmark-outline', text: 'Follow verified CRI guidance for appropriate care decisions.' },
    ],
    relatedSymptoms: ['Visible leaf discoloration', 'Crown or bud symptoms'],
  },
  {
    id: 'caterpillar',
    mode: 'pest',
    name: 'Coconut Caterpillar Infestation',
    shortName: 'Caterpillar',
    category: 'Pest Infestation',
    image: images.caterpillar,
    statusLevel: 'attention',
    statusLabel: 'Monitoring recommended',
    description:
      'Sample case illustrating scraped, dried leaflet patches associated with caterpillar feeding on the underside of fronds.',
    hasSeverity: false,
    indicators: [
      'Dry, brownish patches on leaflets',
      'Silk-and-debris galleries on the underside of leaflets',
      'Small caterpillars visible within the galleries',
      'Older fronds often affected first',
    ],
    relatedSymptoms: ['Unusual pest activity', 'Visible leaf discoloration'],
  },
  {
    id: 'whitefly',
    mode: 'pest',
    name: 'Coconut Whitefly Infestation',
    shortName: 'Whitefly',
    category: 'Pest Infestation',
    image: images.whitefly,
    statusLevel: 'attention',
    statusLabel: 'Monitoring recommended',
    description:
      'Sample case illustrating white, waxy spiral patterns and blackened leaflet surfaces linked to whitefly colonies.',
    hasSeverity: false,
    indicators: [
      'White, waxy spiral patterns on the underside of leaflets',
      'Sticky residue on the upper leaflet surface',
      'Dark, sooty-looking film covering leaves',
      'Small white insects rising when fronds are disturbed',
    ],
    relatedSymptoms: ['Unusual pest activity', 'Sticky or sooty leaves'],
  },
  {
    id: 'mite',
    mode: 'pest',
    name: 'Coconut Mite Infestation',
    shortName: 'Mite',
    category: 'Pest Infestation',
    image: images.mite,
    statusLevel: 'attention',
    statusLabel: 'Monitoring recommended',
    description:
      'Sample case illustrating pale triangular patches near the nut calyx, a pattern often associated with mite feeding on young nuts.',
    hasSeverity: false,
    indicators: [
      'Pale triangular patches beside the nut calyx',
      'Patches may turn brown and develop lengthwise cracks',
      'Nuts can look distorted or smaller than expected',
      'Young nuts in a bunch are usually affected first',
    ],
    relatedSymptoms: ['Unusual pest activity', 'Nut surface changes'],
  },
];

export const getCase = (id) => sampleCases.find((c) => c.id === id);
export const casesForMode = (mode) => sampleCases.filter((c) => c.mode === mode);

// --- Supplementary symptoms (optional farmer observations) -----------------
export const symptomOptions = [
  { id: 'leaf-discoloration', label: 'Visible leaf discoloration', icon: 'color-palette-outline' },
  { id: 'crown-bud', label: 'Crown or bud symptoms', icon: 'flower-outline' },
  { id: 'pest-activity', label: 'Unusual pest activity', icon: 'bug-outline' },
  { id: 'drooping', label: 'Drooping fronds', icon: 'trending-down-outline' },
  { id: 'nut-fall', label: 'Premature nut fall', icon: 'ellipse-outline' },
  { id: 'trunk-oozing', label: 'Trunk cracks or oozing', icon: 'water-outline' },
];

// --- Bud Rot severity (simulated example; Bud Rot ONLY) --------------------
export const budRotSeverity = {
  title: 'Indicative Severity — Bud Rot',
  stages: ['Early', 'Moderate', 'Advanced'],
  activeIndex: 0,
  activeLabel: 'Early stage (indicative)',
  explanation:
    'The proposed research aims to provide severity-aware assessment for Bud Rot. This result is a simulated example only. Real severity classification requires a validated model and expert-labelled ground truth.',
};

// --- Generic next steps (non-prescriptive) --------------------------------
export const nextSteps = [
  { icon: 'search-outline', text: 'Inspect the affected palm carefully.' },
  { icon: 'create-outline', text: 'Record visible symptoms and plantation conditions.' },
  { icon: 'people-outline', text: 'Consult a qualified agricultural officer for confirmation.' },
  { icon: 'shield-checkmark-outline', text: 'Follow verified CRI guidance for treatment decisions.' },
];

export const demoDisclaimers = {
  global: 'Prototype for demonstration. All data shown is simulated sample data.',
  analysis:
    'Demo assessment: results are predefined sample outcomes. No AI model analyses your photo.',
};
