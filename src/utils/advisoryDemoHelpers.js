import { ADVISORY_SCENARIOS, DEFAULT_FARM_CONTEXT, RISK_CONFIG } from '../data/advisoryDemoData';

// Session-scoped farm context remembered across Advisory screens.
let sessionFarmContext = { ...DEFAULT_FARM_CONTEXT };

export const getSessionFarmContext = () => ({ ...sessionFarmContext });

export const updateSessionFarmContext = (partial) => {
  sessionFarmContext = { ...sessionFarmContext, ...partial };
  return { ...sessionFarmContext };
};

// Matches custom typed text only when it clearly corresponds to one of the 3 demo topics.
export const matchCustomQuestion = (rawText) => {
  const text = (rawText || '').trim().toLowerCase();
  if (!text) return { type: 'empty' };

  const trunkKeywords = ['brown liquid', 'ooz', 'trunk', 'stem bleed', 'weevil', 'chewed', 'holes in trunk', 'sap'];
  if (trunkKeywords.some((k) => text.includes(k))) {
    return { type: 'scenario', scenarioId: 'trunk-damage' };
  }

  const yellowKeywords = ['yellow', 'yellowing', 'discolor', 'discolour', 'pale leaf', 'pale leaves', 'fronds turning'];
  if (yellowKeywords.some((k) => text.includes(k))) {
    return { type: 'scenario', scenarioId: 'yellow-leaves' };
  }

  const fallingKeywords = ['falling', 'dropping', 'nut fall', 'young nut', 'young coconut', 'button shed', 'nuts drop'];
  if (fallingKeywords.some((k) => text.includes(k))) {
    return { type: 'scenario', scenarioId: 'falling-nuts' };
  }

  // Detect serious agricultural topics outside the 3 supported scenarios -> offer referral demo
  const seriousKeywords = [
    'bud rot',
    'wilt',
    'wclwd',
    'dying',
    'dead',
    'rot',
    'pesticide',
    'insecticide',
    'chemical',
    'inject',
    'spray',
    'beetle',
    'caterpillar',
    'whitefly',
    'mite',
    'disease',
    'fungus',
    'pest',
  ];
  if (seriousKeywords.some((k) => text.includes(k))) {
    return { type: 'serious-unsupported', question: rawText.trim() };
  }

  return { type: 'unsupported', question: rawText.trim() };
};

// Evaluates current progress & deterministic outcome for any answer path.
// Never counts "I don't know" as verified knowledge and never blindly copies
// preset scores onto alternative answers.
export const evaluateScenarioProgress = (scenario, answers) => {
  const answeredCount = answers.length;
  const isUnknown = (val) => val === "I don't know";

  // Check if all answers so far match the exact preset demonstration path
  const matchesPreset = answers.every(
    (ans, idx) => scenario.questions[idx] && ans.value === scenario.questions[idx].presetAnswer
  );

  // Count verified known details (initial reported symptom + non-"I don't know" answers)
  const knownAnswers = answers.filter((a) => !isUnknown(a.value));
  const knownCount = scenario.initialKnown + knownAnswers.length;

  // Calculate illustrative score progression
  let score = scenario.initialScore;
  answers.forEach((ans, idx) => {
    const q = scenario.questions[idx];
    if (q && !isUnknown(ans.value)) {
      score += q.knownDelta;
    }
  });
  score = Math.min(score, 84);

  const isComplete = answeredCount >= scenario.questions.length;

  // Early high-caution stop: in Yellow Leaves, if farmer says "Young leaves near the bud"
  const budSymptomSelected =
    scenario.id === 'yellow-leaves' &&
    answers.some((a) => a.questionId === 'which-leaves' && a.value === 'Young leaves near the bud');

  if (!isComplete && !budSymptomSelected) {
    return {
      status: 'clarify',
      knownCount,
      totalDetails: scenario.totalDetails,
      score,
      riskLevel: scenario.riskLevel,
      threshold: scenario.threshold,
    };
  }

  // --- Final decision branches ---

  // Branch A: Exact preset path -> exact documented demo scores and outcomes
  if (isComplete && matchesPreset) {
    return {
      status: scenario.presetOutcome.decision, // 'answer' or 'refer'
      knownCount,
      totalDetails: scenario.totalDetails,
      score: scenario.presetOutcome.finalScore,
      riskLevel: scenario.riskLevel,
      threshold: scenario.threshold,
      outcome: scenario.presetOutcome,
      usedPresetPath: true,
    };
  }

  // Branch B: Yellow Leaves — "Young leaves near the bud" (elevated crown concern -> refer)
  if (budSymptomSelected) {
    return {
      status: 'refer',
      knownCount,
      totalDetails: scenario.totalDetails,
      score: 48,
      riskLevel: 'high',
      threshold: RISK_CONFIG.high.threshold,
      usedPresetPath: false,
      outcome: {
        decision: 'refer',
        finalScore: 48,
        heading: 'Crown Inspection Recommended',
        body: 'Yellowing in young leaves near the bud can sometimes be linked to serious crown or bud problems rather than a routine lower-leaf nutrient issue. Professional field confirmation is recommended.',
        cautionSteps: [
          'Check whether the central spear leaf looks weakened or discoloured.',
          'Avoid applying unverified chemical treatments before confirmation.',
          'Consult an agricultural officer for an on-site palm inspection.',
        ],
        concernsConsidered: 'Possible crown or bud-related condition requiring specialist check',
        referralReason:
          'Young leaves near the bud were reported, raising potential risk beyond this scenario\'s routine nutrient example.',
      },
    };
  }

  // Branch C: Trunk Damage — alternative answers (ALWAYS refer for safety!)
  if (scenario.id === 'trunk-damage') {
    const hasLongCracks = answers.some((a) => a.value === 'Long cracks');
    const conservativeScore = Math.min(score, 74);
    return {
      status: 'refer',
      knownCount,
      totalDetails: scenario.totalDetails,
      score: conservativeScore,
      riskLevel: 'high',
      threshold: scenario.threshold,
      usedPresetPath: false,
      outcome: {
        decision: 'refer',
        finalScore: conservativeScore,
        heading: 'Professional Inspection Recommended',
        body: hasLongCracks
          ? 'Brown liquid oozing from long trunk cracks can indicate stem bleeding or internal trunk damage. An agricultural officer should inspect the palm to confirm the cause.'
          : 'Trunk oozing is treated as a high-risk symptom in this demo. Because key details remain uncertain, professional field confirmation is recommended.',
        cautionSteps: [
          'Mark the affected palm and observe whether the ooze spreads.',
          'Avoid unverified chemical treatments or cutting deeply into the trunk.',
          'Consult a Coconut Development Officer for field inspection.',
        ],
        concernsConsidered: hasLongCracks
          ? 'Possible stem bleeding or internal trunk issue (unconfirmed)'
          : 'Unconfirmed trunk damage requiring specialist evaluation',
        referralReason: `High-risk trunk symptoms (${conservativeScore}% illustrative score vs. ${scenario.threshold}% threshold) require expert assessment.`,
      },
    };
  }

  // Branch D: Yellow Leaves — alternative non-preset answers (transparent conservative branch)
  if (scenario.id === 'yellow-leaves') {
    const unknownCount = answers.filter((a) => isUnknown(a.value)).length;
    const conservativeScore = unknownCount > 0 ? Math.min(score, 56) : Math.min(score, 60);
    return {
      status: 'refer',
      knownCount,
      totalDetails: scenario.totalDetails,
      score: conservativeScore,
      riskLevel: scenario.riskLevel,
      threshold: scenario.threshold,
      usedPresetPath: false,
      outcome: {
        decision: 'refer',
        finalScore: conservativeScore,
        heading: 'Expert Confirmation Recommended',
        body:
          unknownCount > 0
            ? 'Some key details were marked "I don\'t know", so this demo cannot narrow down the cause of leaf yellowing reliably. An agricultural officer should inspect the palm.'
            : 'Your selected observations differ from this prototype\'s preset potassium-deficiency example. Rather than guessing without verified CRI checklists, this demo recommends consulting an agricultural officer.',
        cautionSteps: [
          'Note which part of the crown is affected and any leaf markings.',
          'Keep a record of recent fertilizer and rainfall history.',
          'Consult a Coconut Development Officer for field confirmation.',
        ],
        concernsConsidered: 'Multiple possible causes of yellowing leaves (nutrient, soil or disease stress — unconfirmed)',
        referralReason:
          unknownCount > 0
            ? `Important details remain unknown (${conservativeScore}% demo score vs. ${scenario.threshold}% threshold).`
            : `Alternative observation path outside the single scripted answer preset (${conservativeScore}% demo score vs. ${scenario.threshold}% threshold).`,
      },
    };
  }

  // Branch E: Falling Young Nuts — alternative answers (conservative demo referral)
  const conservativeScore = Math.min(score, 52);
  return {
    status: 'refer',
    knownCount,
    totalDetails: scenario.totalDetails,
    score: conservativeScore,
    riskLevel: scenario.riskLevel,
    threshold: scenario.threshold,
    usedPresetPath: false,
    outcome: {
      decision: 'refer',
      finalScore: conservativeScore,
      heading: 'More Information Is Needed',
      body: 'Several factors can cause young coconut fall (including mites, pests, moisture stress or nutrition). Because verified CRI diagnostic evidence is not yet connected in this demo, an agricultural officer should inspect the fallen nuts.',
      cautionSteps: [
        'Collect a few fallen young nuts so an officer can examine them.',
        'Check whether nearby palms show similar nut drop.',
        'Follow verified CRI guidance before taking any treatment step.',
      ],
      concernsConsidered: 'Possible mite, pest, moisture or nutrient-related young nut fall (unconfirmed)',
      referralReason: `Illustrative demo score (${conservativeScore}% vs. ${scenario.threshold}% threshold) and pending CRI verification — field inspection advised.`,
    },
  };
};

// Formats current device local date/time cleanly (no fabricated historical dates).
export const formatLocalTimestamp = (date = new Date()) => {
  try {
    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return date.toDateString();
  }
};

// Builds a clean plain-text summary for Android's native Share sheet.
export const buildShareableReferralText = (referral) => {
  const answersBlock =
    referral.collectedAnswers && referral.collectedAnswers.length > 0
      ? referral.collectedAnswers.map((a) => `- ${a.label}: ${a.value}`).join('\n')
      : '- No clarification answers recorded';

  return [
    'CocoPulse AI — Expert Referral Summary (DEMO)',
    `Reference: ${referral.referenceId} (Demo only — not submitted)`,
    `Date/Time: ${referral.timestamp}`,
    '',
    `Farmer Question: "${referral.question}"`,
    '',
    'Farm Context (Demo):',
    `- District: ${referral.farmContext.district}`,
    `- Agro-Ecological Zone: ${referral.farmContext.zone}`,
    `- Season: ${referral.farmContext.season}`,
    `- Palm Age: ${referral.farmContext.palmAge}`,
    '',
    'Information Collected:',
    answersBlock,
    '',
    'Assessment Summary (Simulated):',
    `- Risk Category: ${referral.riskLabel}`,
    `- Illustrative Sufficiency Score: ${referral.score}% (Threshold: ${referral.threshold}%)`,
    `- Possible Concerns Considered: ${referral.concernsConsidered}`,
    `- Reason for Referral: ${referral.referralReason}`,
    '',
    'Notice: Generated by CocoPulse AI research prototype for demonstration only. Not an official CRI/CDO record or confirmed diagnosis.',
  ].join('\n');
};

// Creates a referral object for a serious custom question asked outside the 3 demo scenarios.
export const buildCustomReferral = (question, farmContext) => ({
  referenceId: 'DEMO-REF-CUSTOM',
  timestamp: formatLocalTimestamp(),
  question,
  farmContext,
  collectedAnswers: [{ label: 'Reported topic', value: 'Custom question outside demo presets' }],
  riskLevel: 'high',
  riskLabel: 'High Risk',
  score: 20,
  threshold: RISK_CONFIG.high.threshold,
  concernsConsidered: 'Unverified topic outside the prototype\'s 3 demonstration scenarios',
  referralReason:
    'This prototype does not run a live AI model and cannot safely advise on unscripted serious symptoms. Please consult an agricultural officer.',
  headline: 'Expert Assistance Recommended',
  subtitle: 'This question is outside the prototype\'s demonstration scenarios and requires professional assessment.',
});

export const getScenarioList = () => ADVISORY_SCENARIOS;
