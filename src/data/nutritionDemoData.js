// ---------------------------------------------------------------------------
// CocoPulse AI — Component 2: Precision Nutrition & Fertilizer Optimization
// ALL scenario outputs, nutrient statuses, leaching percentages, fertilizer
// quantities and LKR prices in this file are PREDEFINED ILLUSTRATIVE DEMO
// DATA pending CRI field calibration and validation.
// ---------------------------------------------------------------------------

export const LOCATION_OPTIONS = [
  { id: 'kurunegala', label: 'Kurunegala', sampleZone: 'Intermediate Zone', sampleSoil: 'Loam' },
  { id: 'puttalam-madampe', label: 'Puttalam / Madampe', sampleZone: 'Intermediate Zone', sampleSoil: 'Sandy Soil' },
  { id: 'gampaha', label: 'Gampaha', sampleZone: 'Wet Zone', sampleSoil: 'Gravelly / Lateritic Soil' },
];

export const ZONE_OPTIONS = ['Wet Zone', 'Intermediate Zone', 'Dry Zone'];

export const SOIL_OPTIONS = [
  {
    id: 'Sandy Soil',
    label: 'Sandy Soil',
    hint: 'Water drains quickly, so nutrients may be washed away more easily during rain.',
  },
  {
    id: 'Sandy Loam',
    label: 'Sandy Loam',
    hint: 'Moderately fast draining; holds more moisture than pure sand but still benefits from organic matter.',
  },
  {
    id: 'Loam',
    label: 'Loam',
    hint: 'Balanced texture that holds water and nutrients well while still draining.',
  },
  {
    id: 'Gravelly / Lateritic Soil',
    label: 'Gravelly / Lateritic Soil',
    hint: 'Often acidic with moderate drainage; organic matter and dolomite are commonly considered.',
  },
  {
    id: 'Not Sure',
    label: 'Not Sure',
    hint: 'Uses a clearly labeled sample soil assumption based on the selected district — not a soil test.',
  },
];

export const PALM_STAGE_OPTIONS = ['Adult Bearing Palm', 'Young Palm'];

export const VARIETY_OPTIONS = ['Sri Lanka Tall', 'Hybrid / Improved', 'Not Sure'];

export const YIELD_OPTIONS = [
  '50–75 nuts per palm per year',
  'More than 75 nuts per palm per year',
  'Not Sure',
];

export const ORGANIC_MATERIALS = [
  { id: 'gliricidia', label: 'Gliricidia Leaves', icon: 'leaf-outline', defaultKg: '15' },
  { id: 'cattle-manure', label: 'Cattle Manure', icon: 'nutrition-outline', defaultKg: '15' },
  { id: 'goat-manure', label: 'Goat Manure', icon: 'layers-outline', defaultKg: '15' },
  { id: 'poultry-manure', label: 'Poultry Manure', icon: 'sunny-outline', defaultKg: '10' },
  { id: 'husk-biochar', label: 'Coconut Husk Biochar', icon: 'flame-outline', defaultKg: '1.5' },
  { id: 'husk-ash', label: 'Coconut Husk Ash', icon: 'sparkles-outline', defaultKg: '2' },
];

export const NUT_WATER_GUIDE_STEPS = [
  {
    step: '1',
    icon: 'basket-outline',
    title: 'Collect harvested mature nuts',
    text: 'Select 1–2 freshly harvested mature coconuts from the ground or harvest heap. No palm climbing is required.',
  },
  {
    step: '2',
    icon: 'thermometer-outline',
    title: 'Measure with a pocket meter',
    text: 'Pour a small sample of coconut water into a clean cup and dip a suitable pocket EC / TDS / pH meter.',
  },
  {
    step: '3',
    icon: 'create-outline',
    title: 'Enter the readings',
    text: 'Type the displayed EC (mS/cm or µS/cm), TDS (ppm) and pH readings into the quick test fields.',
  },
];

export const APPLICATION_GUIDANCE_ITEMS = [
  {
    id: 'placement',
    icon: 'radio-button-on-outline',
    title: 'Placement around the palm',
    text: 'Cited CRI Advisory Circular A5 notes broadcasting inorganic fertilizers within the manure circle (around 1.8 m / 6 ft from the trunk) and mixing lightly into the soil. Confirm exact practices with a local officer.',
  },
  {
    id: 'moisture',
    icon: 'water-outline',
    title: 'Soil moisture considerations',
    text: 'Apply fertilizers when soil is gently moist—avoiding both heavy downpours (washout risk) and prolonged dry spells (reduced uptake and Urea loss).',
  },
  {
    id: 'splits',
    icon: 'calendar-outline',
    title: 'Split applications on sandy soils',
    text: 'On fast-draining sandy soils or heavy-rainfall areas, dividing annual amounts into smaller split applications is commonly discussed to reduce nutrient leaching.',
  },
  {
    id: 'organic',
    icon: 'leaf-outline',
    title: 'Organic manure preparation',
    text: 'Cited CRI Advisory Circular A6 notes seasoning poultry manure outdoors for 2–3 months before use, incorporating organic manures into the soil and mulching.',
  },
];

export const UREA_DOLOMITE_WARNING = {
  title: 'Storage Warning',
  headline: 'Do not mix and store Urea and Dolomite together.',
  detail:
    'Referenced in the project specification from CRI advisory circulars. Confirm safe handling and application practices with a qualified agricultural officer before field use.',
};

export const SUBSIDY_INFO = {
  title: 'Subsidy Information',
  summary:
    'The project specification references the 2026 Kapru Saviya subsidy program for eligible smallholdings (< 5 acres), citing reference caps of up to LKR 700 per mature palm for fertilizer/mulching and LKR 200 per palm for Dolomite.',
  disclaimer:
    'Subsidy eligibility, rates and current availability are NOT automatically deducted from the estimated costs above and must be verified with the relevant Sri Lankan authorities (CCB / CRI).',
};

// ---------------------------------------------------------------------------
// Three Predefined Demo Scenarios (independent, illustrative only)
// ---------------------------------------------------------------------------
export const NUTRITION_SCENARIOS = [
  {
    id: 'scenario1',
    chipLabel: 'Nutrient Lockup & Heavy Rain',
    shortLabel: 'Scenario 1',
    subtitle: 'Kurunegala · Loam · Full Meter',
    inputs: {
      location: 'Kurunegala',
      zone: 'Intermediate Zone',
      soilType: 'Loam',
      palmStage: 'Adult Bearing Palm',
      variety: 'Sri Lanka Tall',
      yieldCategory: '50–75 nuts per palm per year',
      palmCount: '60',
      noMeter: false,
      ec: '5.4',
      ecUnit: 'mS/cm',
      tds: '2700',
      ph: '5.1',
      nutsTested: '2',
      materials: ['gliricidia', 'husk-ash'],
      materialQuantities: { gliricidia: '15', 'husk-ash': '2' },
      recentFertilizer: 'Heavy MOP & Coconut Husk Ash',
      monthsSinceLast: '4',
      recentHeavyAsh: true,
    },
    results: {
      inputCompleteness: {
        mode: 'full',
        badge: 'Full Input Demo',
        confidenceLabel: 'High (Demo Category)',
        note: 'Demo confidence category — not a validated model score.',
      },
      weatherStatus: {
        tone: 'red',
        title: 'Sample: Heavy Rain Expected',
        planTitle: 'Sample: Wait for Heavy Rain to Pass',
        summary: 'Demo conditions suggest delaying fertilizer application.',
        windowNote: 'Illustrative scenario window: wait ~5 days until heavy rain passes',
        why: 'In this fictional scenario, heavy rain over several days could wash newly applied nutrients below the root zone before palms absorb them. Delaying application until moisture settles helps reduce loss.',
        days: [
          { label: 'D1', state: 'red' },
          { label: 'D2', state: 'red' },
          { label: 'D3', state: 'red' },
          { label: 'D4', state: 'red' },
          { label: 'D5', state: 'green' },
          { label: 'D6', state: 'green' },
          { label: 'D7', state: 'green' },
        ],
      },
      nutrientStatus: [
        {
          symbol: 'N',
          name: 'Nitrogen',
          status: 'Optimal',
          tone: 'optimal',
          fill: 0.74,
          info: 'Supports healthy green fronds and canopy growth. Sample level appears balanced.',
        },
        {
          symbol: 'P',
          name: 'Phosphorus',
          status: 'Low',
          tone: 'low',
          fill: 0.28,
          info: 'Supports root strength and flowering. Sample level is low, possibly slowed by low magnesium.',
        },
        {
          symbol: 'K',
          name: 'Potassium',
          status: 'Excess',
          tone: 'excess',
          fill: 0.94,
          info: 'Supports nut filling, but excess potassium from heavy MOP or husk ash can interfere with magnesium uptake.',
        },
        {
          symbol: 'Mg',
          name: 'Magnesium',
          status: 'Low',
          tone: 'low',
          fill: 0.24,
          info: 'Important for healthy leaf function. Excess potassium can restrict magnesium absorption.',
        },
        {
          symbol: 'B',
          name: 'Boron',
          status: 'Optimal',
          tone: 'optimal',
          fill: 0.72,
          info: 'Supports young nut retention and normal fruit development.',
        },
      ],
      antagonismRisk: {
        level: 'high',
        label: 'High Risk',
        gaugeValue: 0.86,
        headline: 'Potential Nutrient Imbalance',
        message: 'Sample results suggest that excess potassium may interfere with magnesium nutrition.',
        chain: ['Excess Potassium (K)', 'Can block Magnesium (Mg)', 'May slow Phosphorus (P)'],
        education:
          'When potassium builds up from heavy MOP or coconut husk ash, roots can struggle to absorb magnesium. In turn, low magnesium can affect phosphorus movement inside the palm.',
        hiddenHunger: true,
        hiddenHungerNote:
          'The proposed research aims to detect sub-clinical nutrient problems before visible leaf yellowing appears. This capability is not yet validated.',
      },
      leachingSummary: {
        retainedPct: 76,
        lossPct: 24,
        hasComparison: true,
        baselineRetainedPct: 59,
        baselineLossPct: 41,
        explanation:
          'Illustrative scenario values: combining Gliricidia organic matter with adjusted doses is modeled to lose less nutrient (24%) than a bare standard chemical example (41%) under heavy rain.',
      },
      fertilizerPlan: {
        periodHeading: 'Example Annual Quantities (per palm / year)',
        inorganicPeriod: 'Annual total',
        inorganic: [
          { name: 'Urea', amount: 650, unit: 'g', period: 'Annual total', note: 'Sample nitrogen input' },
          { name: 'ERP', amount: 900, unit: 'g', period: 'Annual total', note: 'Sample phosphorus input' },
          { name: 'MOP', amount: 950, unit: 'g', period: 'Annual total', note: 'Lowered vs. baseline due to excess K' },
          { name: 'Dolomite', amount: 1350, unit: 'g', period: 'Annual total', note: 'Included to support magnesium' },
        ],
        organic: [
          { name: 'Gliricidia Leaves', amount: 15, unit: 'kg', period: 'Annual example', note: 'Organic nitrogen & soil cover' },
          { name: 'Coconut Husk Ash', amount: 0, unit: 'kg', period: 'Held back this cycle', note: 'Set to 0 kg in demo due to excess K' },
        ],
        whyMix:
          'The sample plan reduces potassium-heavy inputs (lowering MOP and holding back coconut husk ash at 0 kg) while emphasizing Dolomite to illustrate how the future optimizer may account for K–Mg nutrient interaction risk.',
        splitNote:
          'Demo timing: delay application until the fictional heavy rain window passes. Confirm actual split schedules with an agricultural officer.',
      },
      estimatedCosts: {
        standardPerPalm: 890,
        optimizedPerPalm: 640,
        periodLabel: 'Annual demo example',
      },
    },
  },
  {
    id: 'scenario2',
    chipLabel: 'Sandy Soil & Balanced Nutrition',
    shortLabel: 'Scenario 2',
    subtitle: 'Puttalam / Madampe · Sandy · Split Dose',
    inputs: {
      location: 'Puttalam / Madampe',
      zone: 'Intermediate Zone',
      soilType: 'Sandy Soil',
      palmStage: 'Adult Bearing Palm',
      variety: 'Sri Lanka Tall',
      yieldCategory: '50–75 nuts per palm per year',
      palmCount: '40',
      noMeter: false,
      ec: '3.8',
      ecUnit: 'mS/cm',
      tds: '1900',
      ph: '5.3',
      nutsTested: '2',
      materials: ['cattle-manure', 'husk-biochar'],
      materialQuantities: { 'cattle-manure': '15', 'husk-biochar': '1.5' },
      recentFertilizer: 'Standard Palm Mix',
      monthsSinceLast: '6',
      recentHeavyAsh: false,
    },
    results: {
      inputCompleteness: {
        mode: 'full',
        badge: 'Full Input Demo',
        confidenceLabel: 'High (Demo Category)',
        note: 'Demo confidence category — not a validated model score.',
      },
      weatherStatus: {
        tone: 'green',
        title: 'Sample: Suitable Moisture Window',
        planTitle: 'Sample: Suitable Moisture Window',
        summary: 'Demo conditions indicate a potentially suitable application period.',
        windowNote: 'Illustrative scenario window: light showers and moist soil over next 5 days',
        why: 'In this fictional scenario, light showers keep sandy soil moist without heavy runoff, helping nutrients dissolve steadily into the root zone while reducing Urea loss.',
        days: [
          { label: 'D1', state: 'green' },
          { label: 'D2', state: 'green' },
          { label: 'D3', state: 'green' },
          { label: 'D4', state: 'green' },
          { label: 'D5', state: 'green' },
          { label: 'D6', state: 'amber' },
          { label: 'D7', state: 'amber' },
        ],
      },
      nutrientStatus: [
        {
          symbol: 'N',
          name: 'Nitrogen',
          status: 'Low',
          tone: 'low',
          fill: 0.3,
          info: 'Nitrogen washes out easily in fast-draining sandy soils. Sample level is low.',
        },
        {
          symbol: 'P',
          name: 'Phosphorus',
          status: 'Optimal',
          tone: 'optimal',
          fill: 0.74,
          info: 'Supports healthy root growth and steady flowering.',
        },
        {
          symbol: 'K',
          name: 'Potassium',
          status: 'Optimal',
          tone: 'optimal',
          fill: 0.72,
          info: 'Supports good nut size and kernel development.',
        },
        {
          symbol: 'Mg',
          name: 'Magnesium',
          status: 'Optimal',
          tone: 'optimal',
          fill: 0.7,
          info: 'Important for healthy leaf function.',
        },
        {
          symbol: 'B',
          name: 'Boron',
          status: 'Optimal',
          tone: 'optimal',
          fill: 0.72,
          info: 'Supports button retention and normal nut formation.',
        },
      ],
      antagonismRisk: {
        level: 'low',
        label: 'Low Risk',
        gaugeValue: 0.2,
        headline: 'Balanced Nutrient Ratio',
        message: 'Sample results suggest a low risk of potassium–magnesium lockup.',
        chain: ['Balanced K', 'Normal Mg uptake', 'Steady P movement'],
        education:
          'When potassium and magnesium stay balanced, coconut roots can absorb nutrients without one mineral blocking another.',
        hiddenHunger: false,
      },
      leachingSummary: {
        retainedPct: 81,
        lossPct: 19,
        hasComparison: false,
        explanation:
          'Illustrative sandy-soil estimate: sandy soils drain quickly, so pairing cattle manure and coconut husk biochar with quarterly split applications is modeled to help retain more nutrients (81% retained / 19% loss).',
      },
      fertilizerPlan: {
        periodHeading: 'Inorganic: Per Quarterly Split · Organic: Per Palm',
        inorganicPeriod: 'Per quarterly split',
        inorganic: [
          { name: 'Urea', amount: 180, unit: 'g', period: 'Per quarterly split', note: 'Split dose suited to sandy soil' },
          { name: 'ERP', amount: 200, unit: 'g', period: 'Per quarterly split', note: 'Sample quarterly phosphorus split' },
          { name: 'MOP', amount: 350, unit: 'g', period: 'Per quarterly split', note: 'Sample quarterly potassium split' },
          { name: 'Dolomite', amount: 250, unit: 'g', period: 'Per quarterly split', note: 'Sample quarterly magnesium split' },
        ],
        organic: [
          {
            name: 'Cattle Manure',
            amount: 15,
            unit: 'kg',
            period: 'Per palm (separate timing)',
            note: 'Not assumed to be quarterly; confirm schedule with expert',
          },
          {
            name: 'Coconut Husk Biochar',
            amount: 1.5,
            unit: 'kg',
            period: 'Per palm (separate timing)',
            note: 'Not assumed to be quarterly; helps moisture & retention',
          },
        ],
        whyMix:
          'The sample plan demonstrates how organic materials (cattle manure and coconut husk biochar) and smaller quarterly inorganic split applications could be considered on fast-draining sandy soils.',
        splitNote:
          'Inorganic fertilizer quantities are shown per quarterly split. Organic material quantities are listed per palm separately because their application timing is not specified as quarterly.',
      },
      estimatedCosts: {
        standardPerPalm: 890,
        optimizedPerPalm: 710,
        periodLabel: 'Illustrative demo comparison',
      },
    },
  },
  {
    id: 'scenario3',
    chipLabel: 'No Nut-Water Meter',
    shortLabel: 'Scenario 3',
    subtitle: 'Gampaha · Lateritic · Limited Input',
    inputs: {
      location: 'Gampaha',
      zone: 'Wet Zone',
      soilType: 'Gravelly / Lateritic Soil',
      palmStage: 'Adult Bearing Palm',
      variety: 'Hybrid / Improved',
      yieldCategory: 'More than 75 nuts per palm per year',
      palmCount: '25',
      noMeter: true,
      ec: '',
      ecUnit: 'mS/cm',
      tds: '',
      ph: '',
      nutsTested: '2',
      materials: ['goat-manure'],
      materialQuantities: { 'goat-manure': '15' },
      recentFertilizer: '',
      monthsSinceLast: '',
      recentHeavyAsh: false,
    },
    results: {
      inputCompleteness: {
        mode: 'limited',
        badge: 'Limited Input Demo — No Meter',
        confidenceLabel: 'Medium (Demo Fallback Category)',
        note: 'Demo confidence category — not a validated model score.',
        banner:
          'Nut-water measurements were not provided. This demonstration uses a limited-input example and does not represent a verified nutrient diagnosis.',
      },
      weatherStatus: {
        tone: 'amber',
        title: 'Sample: Dry Soil Conditions',
        planTitle: 'Sample: Dry Soil — Wait for Moisture',
        summary: 'Demo conditions suggest waiting until soil moisture improves.',
        windowNote: 'Illustrative scenario window: dry spell — hold chemical fertilizer until rain onset',
        why: 'In this fictional dry-spell scenario, dry soil limits root nutrient uptake and increases nitrogen evaporation from Urea. Holding application until moisture improves helps avoid waste.',
        days: [
          { label: 'D1', state: 'amber' },
          { label: 'D2', state: 'amber' },
          { label: 'D3', state: 'amber' },
          { label: 'D4', state: 'amber' },
          { label: 'D5', state: 'amber' },
          { label: 'D6', state: 'amber' },
          { label: 'D7', state: 'amber' },
        ],
      },
      nutrientStatus: [
        {
          symbol: 'N',
          name: 'Nitrogen',
          status: 'Low to Moderate',
          tone: 'low',
          fill: 0.42,
          info: 'Estimated from limited-input scenario. Supports green canopy growth.',
        },
        {
          symbol: 'P',
          name: 'Phosphorus',
          status: 'Estimated Optimal',
          tone: 'optimal',
          fill: 0.68,
          info: 'Supports root health and flowering. Estimated without nut-water readings.',
        },
        {
          symbol: 'K',
          name: 'Potassium',
          status: 'Uncertain',
          tone: 'uncertain',
          fill: 0.5,
          info: 'Uncertain without nut-water EC/TDS measurements. Field or meter check recommended.',
        },
        {
          symbol: 'Mg',
          name: 'Magnesium',
          status: 'Estimated Low',
          tone: 'low',
          fill: 0.34,
          info: 'Important for healthy leaf function. Estimated without direct meter data.',
        },
        {
          symbol: 'B',
          name: 'Boron',
          status: 'Uncertain',
          tone: 'uncertain',
          fill: 0.5,
          info: 'Supports nut development. Cannot be estimated reliably without extra data.',
        },
      ],
      antagonismRisk: {
        level: 'moderate',
        label: 'Low to Moderate Risk',
        gaugeValue: 0.45,
        headline: 'Limited Lockup Information',
        message: 'Nut-water readings were skipped, so K–Mg lockup risk has wider uncertainty.',
        chain: ['No Meter Readings', 'Fallback Demo Mode', 'Verify Before Major Spend'],
        education:
          'Without coconut water EC/TDS readings, hidden potassium–magnesium lockup is harder to spot early. Testing with a meter or consulting an agricultural officer provides stronger guidance.',
        hiddenHunger: false,
      },
      leachingSummary: {
        retainedPct: 86,
        lossPct: 14,
        hasComparison: false,
        explanation:
          'Illustrative dry-soil estimate: washout loss is lower during dry weather (14%), but dry soil slows root absorption and raises Urea volatilization risk.',
      },
      fertilizerPlan: {
        periodHeading: 'Conservative Illustrative Example (per palm)',
        inorganicPeriod: 'Illustrative example',
        inorganic: [
          { name: 'Urea', amount: 1000, unit: 'g', period: 'Illustrative example', note: 'Conservative hybrid palm example' },
          { name: 'ERP', amount: 1150, unit: 'g', period: 'Illustrative example', note: 'Conservative phosphorus example' },
          { name: 'MOP', amount: 2100, unit: 'g', period: 'Illustrative example', note: 'Conservative potassium example' },
          { name: 'Dolomite', amount: 1400, unit: 'g', period: 'Illustrative example', note: 'Conservative magnesium example' },
        ],
        organic: [
          { name: 'Goat Manure', amount: 15, unit: 'kg', period: 'Illustrative example', note: 'Selected farm organic material' },
        ],
        whyMix:
          'The example uses a conservative demonstration approach because nut-water readings are unavailable, illustrating how goat manure and higher-yielding palm needs might be framed pending field verification.',
        splitNote:
          'Demo timing: dry soil conditions in this scenario suggest waiting for moisture improvement and consulting an officer before a large fertilizer purchase.',
      },
      estimatedCosts: {
        standardPerPalm: 1330,
        optimizedPerPalm: 1090,
        periodLabel: 'Illustrative demo comparison',
      },
    },
  },
];

export const getNutritionScenario = (id) => NUTRITION_SCENARIOS.find((s) => s.id === id) || null;
