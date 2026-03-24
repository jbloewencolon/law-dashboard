/**
 * @module applicability
 *
 * Core applicability engine for the AI Ethics & Compliance Navigator.
 *
 * Given an organizational profile (derived from QuickScan answers) and the full
 * corpus of normalized law/policy records, this module runs seven sequential
 * filters to determine which laws apply, which belong on a watchlist, and which
 * can be safely excluded.
 *
 * Public API:
 *   - AI_USE_MAP           – lookup table from QuickScan Q1 answers to entity metadata
 *   - SEVERITY_THRESHOLDS  – thresholds that map result counts to severity bands
 *   - buildProfileFromScan – converts raw QuickScan state into an engine-ready profile
 *   - runApplicabilityEngine – the main entry point; returns categorized results
 *   - getTier               – groups applicable laws into display tiers
 *   - getSeverity           – determines overall severity from engine results
 */

// ---------------------------------------------------------------------------
// Constants & Lookup Tables
// ---------------------------------------------------------------------------

/**
 * AI_USE_MAP
 *
 * Maps QuickScan Q1 answers ("How does your organization use AI?") to the
 * entity types and sectors that should be checked against the law corpus.
 *
 * @type {Record<string, { entityTypes: string[], sectors: string[] }>}
 */
export const AI_USE_MAP = {
  build: {
    entityTypes: ['developer'],
    sectors: ['technology', 'software'],
  },
  deploy: {
    entityTypes: ['deployer'],
    sectors: ['technology'],
  },
  hiring: {
    entityTypes: ['employer'],
    sectors: ['employment', 'human_resources'],
  },
  government: {
    entityTypes: ['gov_agency'],
    sectors: ['government', 'public_sector'],
  },
  exploring: {
    entityTypes: [],
    sectors: [],
  },
};

/**
 * SECTOR_SYNONYMS
 *
 * Expands a canonical sector name into an array of related tags so that
 * fuzzy / near-miss matching against law `domain_tags` succeeds even when
 * the corpus uses slightly different terminology.
 *
 * @type {Record<string, string[]>}
 */
const SECTOR_SYNONYMS = {
  technology: ['technology', 'software', 'ai', 'machine_learning'],
  employment: ['employment', 'hiring', 'human_resources', 'workforce'],
  healthcare: ['healthcare', 'health', 'medical', 'clinical'],
  financial_services: ['financial_services', 'finance', 'banking', 'insurance', 'fintech'],
  education: ['education', 'edtech', 'academic', 'school'],
  government: ['government', 'public_sector', 'federal', 'state_government'],
  retail: ['retail', 'ecommerce', 'consumer'],
  transportation: ['transportation', 'autonomous_vehicles', 'logistics'],
};

/**
 * SEVERITY_THRESHOLDS
 *
 * Used by `getSeverity` to bucket the overall result set into one of four
 * severity bands (critical / high / moderate / low).
 *
 * @type {Record<string, { minApplicable: number, minPriority: number }>}
 */
export const SEVERITY_THRESHOLDS = {
  critical: { minApplicable: 10, minPriority: 3 }, // red
  high: { minApplicable: 5, minPriority: 1 }, // amber/orange
  moderate: { minApplicable: 1, minPriority: 0 }, // yellow
  low: { minApplicable: 0, minPriority: 0 }, // green
};

// ---------------------------------------------------------------------------
// Profile Builder
// ---------------------------------------------------------------------------

/**
 * buildProfileFromScan
 *
 * Converts the raw QuickScan answers into a normalized profile object that the
 * applicability engine can consume directly.
 *
 * @param {Object} scan - The raw scan state from the useQuickScan hook.
 * @param {string[]} [scan.aiUse]    - Q1 selections (e.g. 'build', 'deploy', 'hiring', 'government', 'exploring').
 * @param {string[]} [scan.states]   - Q2 state codes (e.g. 'CA', 'NY').
 * @param {string[]} [scan.aiTypes]  - Q3 AI system types ('generative', 'automated_decisions', 'facial_recognition', 'analytics', 'not_sure').
 * @param {string[]} [scan.dataTypes] - Q4 sensitive data types ('biometric', 'health', 'financial', 'education', 'none').
 *
 * @returns {Object} profile
 * @returns {string[]}  profile.states            - Passed through from scan.
 * @returns {string[]}  profile.entityTypes       - Derived from aiUse via AI_USE_MAP.
 * @returns {string[]}  profile.sectors           - Derived from aiUse via AI_USE_MAP.
 * @returns {string[]}  profile.aiSystemTypes     - Passed through from scan.aiTypes.
 * @returns {string[]}  profile.dataTypes         - Passed through from scan.dataTypes.
 * @returns {'high'|'medium'|'low'} profile.riskLevel - Computed risk level.
 * @returns {boolean}   profile.isGovernment      - True when 'government' is selected.
 * @returns {boolean}   profile.isExploring       - True when 'exploring' is the *only* selection.
 * @returns {boolean}   profile.processesBiometric - True when biometric data or facial recognition is indicated.
 * @returns {boolean}   profile.processesHealth   - True when health data is indicated.
 */
export function buildProfileFromScan(scan) {
  const entityTypes = new Set();
  const sectors = new Set();

  (scan.aiUse || []).forEach((use) => {
    const mapping = AI_USE_MAP[use];
    if (mapping) {
      mapping.entityTypes.forEach((et) => entityTypes.add(et));
      mapping.sectors.forEach((s) => sectors.add(s));
    }
  });

  // Determine risk level based on AI system types and data sensitivity
  let riskLevel = 'low';
  const aiTypes = scan.aiTypes || [];
  const dataTypes = scan.dataTypes || [];

  if (aiTypes.includes('facial_recognition') || dataTypes.includes('biometric')) {
    riskLevel = 'high';
  } else if (aiTypes.includes('automated_decisions') || dataTypes.includes('health')) {
    riskLevel = 'medium';
  } else if (aiTypes.includes('generative')) {
    riskLevel = 'medium';
  }

  return {
    states: scan.states || [],
    entityTypes: [...entityTypes],
    sectors: [...sectors],
    aiSystemTypes: aiTypes,
    dataTypes,
    riskLevel,
    isGovernment: (scan.aiUse || []).includes('government'),
    isExploring: (scan.aiUse || []).includes('exploring') && (scan.aiUse || []).length === 1,
    processesBiometric: dataTypes.includes('biometric') || aiTypes.includes('facial_recognition'),
    processesHealth: dataTypes.includes('health'),
  };
}

// ---------------------------------------------------------------------------
// Core Engine
// ---------------------------------------------------------------------------

/**
 * runApplicabilityEngine
 *
 * The main entry point.  Iterates every policy in the corpus and classifies it
 * into one of five buckets:
 *
 *   1. **applicable**          – Active/enacted laws that match at least one filter.
 *   2. **watchlist**           – Pending/proposed laws that match at least one filter.
 *   3. **notApplicable**       – Laws that matched zero filters.
 *   4. **stubs**               – Stub records (incomplete data) that match geographically.
 *   5. **governmentExcluded**  – Government-only laws excluded for non-government profiles.
 *
 * Each applicable law is enriched with:
 *   - `_triggers`     {string[]}  – names of the filters that matched
 *   - `_matchCount`   {number}    – how many filters matched
 *   - `_matchReason`  {string}    – human-readable explanation
 *   - `priority`      {string}    – P0 / P1 / P2 / P3
 *
 * @param {Object}   profile  - Engine-ready profile from `buildProfileFromScan`.
 * @param {Object[]} policies - The full array of normalized law/policy records.
 *
 * @returns {Object} results
 * @returns {Object[]} results.applicable        - Sorted by priority then relevance.
 * @returns {Object[]} results.watchlist          - Pending/proposed matched laws.
 * @returns {Object[]} results.notApplicable      - Unmatched laws.
 * @returns {Object[]} results.stubs              - Geo-matching stubs.
 * @returns {Object[]} results.governmentExcluded - Government-only exclusions.
 * @returns {Object}   results.summary            - { total, critical, watchlist, obligations }.
 */
export function runApplicabilityEngine(profile, policies) {
  if (!profile || !policies || !policies.length) {
    return {
      applicable: [],
      watchlist: [],
      notApplicable: [],
      stubs: [],
      governmentExcluded: [],
      summary: { total: 0, critical: 0, watchlist: 0 },
    };
  }

  const applicable = [];
  const watchlist = [];
  const notApplicable = [];
  const stubs = [];
  const governmentExcluded = [];

  // Expand profile sectors through the synonym table for fuzzy matching
  const expandedSectors = new Set();
  profile.sectors.forEach((s) => {
    const synonyms = SECTOR_SYNONYMS[s] || [s];
    synonyms.forEach((syn) => expandedSectors.add(syn));
  });

  for (const law of policies) {
    // Skip null-status laws (suppress from all results)
    if (!law.status) continue;

    // Government-only exclusion: remove early for non-government profiles
    if (law.government_only && !profile.isGovernment) {
      governmentExcluded.push(law);
      continue;
    }

    // ---------------------------------------------------------------
    // Run the 7 sequential filters
    // ---------------------------------------------------------------
    const triggers = [];

    // Filter 1: Geographic — federal laws always match; state laws match
    //   when the user has selected that state.
    if (checkGeographic(law, profile)) {
      triggers.push('geographic');
    }

    // Filter 2: Biometric — matches when the profile indicates biometric
    //   data processing and the law is tagged for biometrics.
    if (checkBiometric(law, profile)) {
      triggers.push('biometric');
    }

    // Filter 3: Employment — matches when the profile is an employer /
    //   HR-related entity and the law covers employment.
    if (checkEmployment(law, profile)) {
      triggers.push('employment');
    }

    // Filter 4: Sector — matches when the law's tags overlap the
    //   profile's expanded sector set.
    if (checkSector(law, expandedSectors)) {
      triggers.push('sector');
    }

    // Filter 5: Entity Type — matches when a law's requirement actor
    //   roles overlap the profile's entity types.
    if (checkEntityType(law, profile)) {
      triggers.push('entity_type');
    }

    // Filter 6: AI System Type — matches when the law covers the type
    //   of AI system the organization uses (generative, ADMT, etc.).
    if (checkAISystemType(law, profile)) {
      triggers.push('ai_system_type');
    }

    // Filter 7: High-Risk / Automated Decision — matches high-risk
    //   tagged laws when the profile's risk level is medium or high.
    if (checkHighRisk(law, profile)) {
      triggers.push('high_risk');
    }

    // No triggers → not applicable
    if (triggers.length === 0) {
      notApplicable.push({ ...law, _excludeReason: 'No filter matches' });
      continue;
    }

    // Enrich the law with match metadata
    const enriched = {
      ...law,
      _triggers: triggers,
      _matchCount: triggers.length,
      _matchReason: buildMatchReason(triggers, profile),
    };

    // Stubs go to their own bucket (filtered later by geography)
    if (law.is_stub) {
      stubs.push(enriched);
      continue;
    }

    // Pending / proposed laws go to the watchlist
    const status = (law.status || '').toLowerCase();
    if (status === 'pending' || status === 'proposed') {
      watchlist.push(enriched);
      continue;
    }

    // Everything else is an active / enacted applicable law
    applicable.push(enriched);
  }

  // Assign priority labels and sort
  const tiered = applicable.map((law) => ({
    ...law,
    priority: assignPriority(law),
  }));

  tiered.sort((a, b) => {
    const priorityOrder = { P0: 0, P1: 1, P2: 2, P3: 3 };
    const pa = priorityOrder[a.priority] ?? 4;
    const pb = priorityOrder[b.priority] ?? 4;
    if (pa !== pb) return pa - pb;
    return (b.relevance_score || 0) - (a.relevance_score || 0);
  });

  const summary = {
    total: tiered.length,
    critical: tiered.filter((l) => l.priority === 'P0' || l.priority === 'P1').length,
    watchlist: watchlist.length,
    obligations: tiered.reduce((sum, l) => sum + (l.requirements?.length || 0), 0),
  };

  return {
    applicable: tiered,
    watchlist,
    notApplicable,
    stubs: stubs.filter((s) => checkGeographic(s, profile)), // Only geo-matching stubs
    governmentExcluded,
    summary,
  };
}

// ---------------------------------------------------------------------------
// Filter Functions (7 filters)
// ---------------------------------------------------------------------------

/**
 * Filter 1 — Geographic match.
 *
 * Federal-level laws always match.  State/local laws match only when the
 * profile includes the law's `stateCode`.
 *
 * @param {Object} law
 * @param {Object} profile
 * @returns {boolean}
 */
function checkGeographic(law, profile) {
  if (!law.jurisdiction_name) return false;
  const jName = law.jurisdiction_name.toLowerCase();

  // Federal laws apply to everyone
  if (law.level === 'federal' || jName.includes('federal') || jName.includes('united states')) {
    return true;
  }

  // State / local match
  if (law.stateCode && profile.states.includes(law.stateCode)) {
    return true;
  }

  return false;
}

/**
 * Filter 2 — Biometric data match.
 *
 * Triggers when the profile indicates biometric processing AND the law is
 * tagged with biometric-related keywords.
 *
 * @param {Object} law
 * @param {Object} profile
 * @returns {boolean}
 */
function checkBiometric(law, profile) {
  if (!profile.processesBiometric) return false;
  const tags = getAllTags(law);
  return tags.some((t) => ['biometrics', 'biometric_processing', 'facial_recognition'].includes(t));
}

/**
 * Filter 3 — Employment / hiring match.
 *
 * Triggers when the profile is an employer or in an HR-adjacent sector AND
 * the law is tagged for employment.
 *
 * @param {Object} law
 * @param {Object} profile
 * @returns {boolean}
 */
function checkEmployment(law, profile) {
  const isEmployer =
    profile.entityTypes.includes('employer') ||
    profile.sectors.some((s) => ['employment', 'human_resources'].includes(s));
  if (!isEmployer) return false;
  const tags = getAllTags(law);
  return tags.includes('employment');
}

/**
 * Filter 4 — Sector match.
 *
 * Triggers when any of the law's tags appear in the expanded sector set
 * (which includes synonyms).
 *
 * @param {Object} law
 * @param {Set<string>} expandedSectors
 * @returns {boolean}
 */
function checkSector(law, expandedSectors) {
  if (expandedSectors.size === 0) return false;
  const tags = getAllTags(law);
  return tags.some((t) => expandedSectors.has(t));
}

/**
 * Filter 5 — Entity type match.
 *
 * Checks whether any of the law's requirement `actor_role` values overlap
 * with the profile's entity types.
 *
 * @param {Object} law
 * @param {Object} profile
 * @returns {boolean}
 */
function checkEntityType(law, profile) {
  if (profile.entityTypes.length === 0) return false;
  const actorTags = (law.requirements || []).map((r) => r.actor_role).filter(Boolean);
  if (actorTags.length === 0) return false;
  return profile.entityTypes.some((et) => actorTags.includes(et));
}

/**
 * Filter 6 — AI system type match.
 *
 * Checks the law's scope codes and tags against the profile's declared AI
 * system types (generative, automated decisions, facial recognition, analytics).
 *
 * @param {Object} law
 * @param {Object} profile
 * @returns {boolean}
 */
function checkAISystemType(law, profile) {
  const aiTypes = profile.aiSystemTypes || [];
  if (aiTypes.length === 0) return false;

  const scopeCodes = law.scope_codes || [];
  const tags = getAllTags(law);

  // Generative AI check
  if (aiTypes.includes('generative')) {
    if (
      scopeCodes.includes('G') ||
      scopeCodes.includes('F') ||
      tags.includes('generative_ai') ||
      tags.includes('deepfakes')
    ) {
      return true;
    }
  }

  // Automated decisions check
  if (aiTypes.includes('automated_decisions')) {
    if (scopeCodes.includes('D') || tags.includes('automated_decisions')) {
      return true;
    }
  }

  // Facial recognition check
  if (aiTypes.includes('facial_recognition')) {
    if (tags.includes('facial_recognition') || tags.includes('biometrics')) {
      return true;
    }
  }

  // Analytics check
  if (aiTypes.includes('analytics')) {
    if (
      scopeCodes.includes('A') ||
      tags.includes('data_privacy') ||
      tags.includes('consumer_protection')
    ) {
      return true;
    }
  }

  return false;
}

/**
 * Filter 7 — High-risk / automated decision match.
 *
 * Triggers when the profile's risk level is medium or high AND the law
 * contains high-risk-related tags.
 *
 * @param {Object} law
 * @param {Object} profile
 * @returns {boolean}
 */
function checkHighRisk(law, profile) {
  if (profile.riskLevel !== 'high' && profile.riskLevel !== 'medium') return false;
  const tags = getAllTags(law);
  return tags.some((t) =>
    ['automated_decisions', 'child_safety', 'consumer_protection', 'safety_testing', 'high_risk'].includes(t),
  );
}

// ---------------------------------------------------------------------------
// Internal Helpers
// ---------------------------------------------------------------------------

/**
 * getAllTags
 *
 * Extracts a flat array of lowercase, underscore-delimited tag strings from a
 * law record.  Prefers `entityTagMeta` (the normalized join from
 * `entity_tag_mappings`) and falls back to `domain_tags`.
 *
 * @param {Object} law
 * @returns {string[]}
 */
function getAllTags(law) {
  const etmTags = (law.entityTagMeta || []).map((m) => m.tag_key).filter(Boolean);
  if (etmTags.length > 0) return etmTags;
  return (law.domain_tags || []).map((t) => t.toLowerCase().replace(/\s+/g, '_'));
}

/**
 * buildMatchReason
 *
 * Produces a human-readable, mid-dot-separated explanation string from the
 * list of triggered filter names.
 *
 * @param {string[]} triggers
 * @param {Object}   profile
 * @returns {string}
 */
function buildMatchReason(triggers, profile) {
  const reasons = [];

  if (triggers.includes('geographic')) {
    reasons.push(
      `Applies in ${
        profile.states.length > 3
          ? profile.states.length + ' selected states'
          : profile.states.join(', ') || 'your jurisdiction'
      }`,
    );
  }
  if (triggers.includes('biometric')) {
    reasons.push('Covers biometric data processing');
  }
  if (triggers.includes('employment')) {
    reasons.push('Regulates AI in hiring/employment');
  }
  if (triggers.includes('sector')) {
    reasons.push('Relevant to your industry sector');
  }
  if (triggers.includes('entity_type')) {
    reasons.push(`Obligations for ${profile.entityTypes.join(', ')}`);
  }
  if (triggers.includes('ai_system_type')) {
    reasons.push('Covers your AI system type');
  }
  if (triggers.includes('high_risk')) {
    reasons.push('Applies to high-risk AI applications');
  }

  return reasons.join(' \u00b7 ');
}

/**
 * assignPriority
 *
 * Determines a priority label (P0 through P3) for an applicable law based on
 * the number of matching filters and the law's relevance score.
 *
 * - **P0 (Critical)** — 3+ triggers with relevance >= 7.
 * - **P1 (High)**     — 3+ triggers, or 2+ triggers with relevance >= 6.
 * - **P2 (Medium)**   — exactly 2 triggers.
 * - **P3 (Watch)**    — 1 trigger.
 *
 * @param {Object} law - An enriched law record (must have `_matchCount`).
 * @returns {'P0'|'P1'|'P2'|'P3'}
 */
function assignPriority(law) {
  const matchCount = law._matchCount || 0;
  const relevance = law.relevance_score || 0;

  // P0: Critical — 3+ triggers with high relevance
  if (matchCount >= 3 && relevance >= 7) return 'P0';

  // P1: High — 3+ triggers, or 2+ triggers with relevance >= 6
  if (matchCount >= 3 || (matchCount >= 2 && relevance >= 6)) return 'P1';

  // P2: Medium — exactly 2 triggers
  if (matchCount === 2) return 'P2';

  // P3: Watch — 1 trigger
  return 'P3';
}

// ---------------------------------------------------------------------------
// Public Utility Functions
// ---------------------------------------------------------------------------

/**
 * getTier
 *
 * Groups the `applicable` array (already sorted by priority) into three
 * display tiers for the results dashboard:
 *
 *   - **priority**   — P0 and P1 ("Top Priorities")
 *   - **also**       — P2 ("Also Applicable")
 *   - **monitoring** — P3 ("Worth Monitoring")
 *
 * @param {Object[]} applicable - The sorted applicable array from engine results.
 * @returns {{ priority: Object[], also: Object[], monitoring: Object[] }}
 */
export function getTier(applicable) {
  const priority = []; // Top Priorities: P0, P1
  const also = []; // Also Applicable: P2
  const monitoring = []; // Worth Monitoring: P3

  for (const law of applicable) {
    switch (law.priority) {
      case 'P0':
      case 'P1':
        priority.push(law);
        break;
      case 'P2':
        also.push(law);
        break;
      case 'P3':
      default:
        monitoring.push(law);
        break;
    }
  }

  return { priority, also, monitoring };
}

/**
 * getSeverity
 *
 * Determines the overall severity level from engine results by comparing the
 * count of applicable laws and high-priority laws against the threshold table.
 *
 * @param {Object} results - The full results object from `runApplicabilityEngine`.
 * @returns {{ level: string, color: string, label: string, description: string }}
 */
export function getSeverity(results) {
  const applicableCount = results.applicable?.length || 0;
  const priorityCount =
    results.applicable?.filter((l) => l.priority === 'P0' || l.priority === 'P1').length || 0;

  if (
    priorityCount >= SEVERITY_THRESHOLDS.critical.minPriority &&
    applicableCount >= SEVERITY_THRESHOLDS.critical.minApplicable
  ) {
    return {
      level: 'critical',
      color: 'red',
      label: 'Critical Exposure',
      description: `${applicableCount} applicable laws identified, ${priorityCount} are high priority`,
    };
  }

  if (
    priorityCount >= SEVERITY_THRESHOLDS.high.minPriority &&
    applicableCount >= SEVERITY_THRESHOLDS.high.minApplicable
  ) {
    return {
      level: 'high',
      color: 'amber',
      label: 'Significant Exposure',
      description: `${applicableCount} applicable laws identified with priority obligations`,
    };
  }

  if (applicableCount >= SEVERITY_THRESHOLDS.moderate.minApplicable) {
    return {
      level: 'moderate',
      color: 'yellow',
      label: 'Moderate Exposure',
      description: `${applicableCount} applicable law${applicableCount !== 1 ? 's' : ''} identified`,
    };
  }

  return {
    level: 'low',
    color: 'green',
    label: 'Low Exposure',
    description: 'No immediate regulatory obligations identified',
  };
}
