const STATE_NAME_TO_CODE = {
  'alabama': 'AL', 'alaska': 'AK', 'arizona': 'AZ', 'arkansas': 'AR',
  'california': 'CA', 'colorado': 'CO', 'connecticut': 'CT', 'delaware': 'DE',
  'district of columbia': 'DC', 'florida': 'FL', 'georgia': 'GA', 'hawaii': 'HI',
  'idaho': 'ID', 'illinois': 'IL', 'indiana': 'IN', 'iowa': 'IA',
  'kansas': 'KS', 'kentucky': 'KY', 'louisiana': 'LA', 'maine': 'ME',
  'maryland': 'MD', 'massachusetts': 'MA', 'michigan': 'MI', 'minnesota': 'MN',
  'mississippi': 'MS', 'missouri': 'MO', 'montana': 'MT', 'nebraska': 'NE',
  'nevada': 'NV', 'new hampshire': 'NH', 'new jersey': 'NJ', 'new mexico': 'NM',
  'new york': 'NY', 'north carolina': 'NC', 'north dakota': 'ND', 'ohio': 'OH',
  'oklahoma': 'OK', 'oregon': 'OR', 'pennsylvania': 'PA', 'rhode island': 'RI',
  'south carolina': 'SC', 'south dakota': 'SD', 'tennessee': 'TN', 'texas': 'TX',
  'utah': 'UT', 'vermont': 'VT', 'virginia': 'VA', 'washington': 'WA',
  'west virginia': 'WV', 'wisconsin': 'WI', 'wyoming': 'WY',
};

// City-to-state mapping for local jurisdictions
const CITY_STATE_MAP = {
  'new york city': 'NY',
  'los angeles': 'CA',
  'chicago': 'IL',
  'san francisco': 'CA',
  'baltimore': 'MD',
};

function deriveStateCode(jurisdictionName) {
  if (!jurisdictionName) return null;
  const lower = jurisdictionName.toLowerCase().trim();

  // Federal level
  if (lower.includes('federal') || lower.includes('united states')) return null;

  // Check city map first
  for (const [city, code] of Object.entries(CITY_STATE_MAP)) {
    if (lower.includes(city)) return code;
  }

  // Check state names
  for (const [name, code] of Object.entries(STATE_NAME_TO_CODE)) {
    if (lower.includes(name)) return code;
  }

  return null;
}

export function normalizePolicies(laws) {
  if (!laws || !Array.isArray(laws)) return [];

  return laws.map((law) => ({
    ...law,
    stateCode: law.stateCode || deriveStateCode(law.jurisdiction_name),
    domain_tags: (law.domain_tags || []).map((t) =>
      t.toLowerCase().replace(/\s+/g, '_')
    ),
    entityTagMeta: law.entityTagMeta || [],
  }));
}
