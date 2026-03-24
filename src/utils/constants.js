export const STATES = [
  { code: 'AL', name: 'Alabama' }, { code: 'AK', name: 'Alaska' },
  { code: 'AZ', name: 'Arizona' }, { code: 'AR', name: 'Arkansas' },
  { code: 'CA', name: 'California' }, { code: 'CO', name: 'Colorado' },
  { code: 'CT', name: 'Connecticut' }, { code: 'DE', name: 'Delaware' },
  { code: 'DC', name: 'District of Columbia' },
  { code: 'FL', name: 'Florida' }, { code: 'GA', name: 'Georgia' },
  { code: 'HI', name: 'Hawaii' }, { code: 'ID', name: 'Idaho' },
  { code: 'IL', name: 'Illinois' }, { code: 'IN', name: 'Indiana' },
  { code: 'IA', name: 'Iowa' }, { code: 'KS', name: 'Kansas' },
  { code: 'KY', name: 'Kentucky' }, { code: 'LA', name: 'Louisiana' },
  { code: 'ME', name: 'Maine' }, { code: 'MD', name: 'Maryland' },
  { code: 'MA', name: 'Massachusetts' }, { code: 'MI', name: 'Michigan' },
  { code: 'MN', name: 'Minnesota' }, { code: 'MS', name: 'Mississippi' },
  { code: 'MO', name: 'Missouri' }, { code: 'MT', name: 'Montana' },
  { code: 'NE', name: 'Nebraska' }, { code: 'NV', name: 'Nevada' },
  { code: 'NH', name: 'New Hampshire' }, { code: 'NJ', name: 'New Jersey' },
  { code: 'NM', name: 'New Mexico' }, { code: 'NY', name: 'New York' },
  { code: 'NC', name: 'North Carolina' }, { code: 'ND', name: 'North Dakota' },
  { code: 'OH', name: 'Ohio' }, { code: 'OK', name: 'Oklahoma' },
  { code: 'OR', name: 'Oregon' }, { code: 'PA', name: 'Pennsylvania' },
  { code: 'RI', name: 'Rhode Island' }, { code: 'SC', name: 'South Carolina' },
  { code: 'SD', name: 'South Dakota' }, { code: 'TN', name: 'Tennessee' },
  { code: 'TX', name: 'Texas' }, { code: 'UT', name: 'Utah' },
  { code: 'VT', name: 'Vermont' }, { code: 'VA', name: 'Virginia' },
  { code: 'WA', name: 'Washington' }, { code: 'WV', name: 'West Virginia' },
  { code: 'WI', name: 'Wisconsin' }, { code: 'WY', name: 'Wyoming' },
];

export const TOP_10_STATES = ['CA', 'NY', 'IL', 'CO', 'TX', 'FL', 'WA', 'MA', 'VA', 'CT'];

export const AI_USE_OPTIONS = [
  { id: 'build', label: 'Build AI Systems', description: 'We develop AI models, tools, or platforms', icon: 'Wrench' },
  { id: 'deploy', label: 'Deploy AI Systems', description: 'We integrate and deploy AI in our products or services', icon: 'Rocket' },
  { id: 'hiring', label: 'Hiring / HR', description: 'We use AI in recruitment, hiring, or workforce management', icon: 'Users', alert: 'Hiring AI is actively regulated in NYC, CO, IL, and other jurisdictions' },
  { id: 'government', label: 'Government Use', description: 'We are a government agency or contractor using AI', icon: 'Building2' },
  { id: 'exploring', label: 'Exploring / Planning', description: 'We are evaluating AI adoption or planning implementation', icon: 'Compass' },
];

export const AI_TYPE_OPTIONS = [
  { id: 'generative', label: 'Generative AI / LLMs', description: 'ChatGPT-like systems, content generation, language models', icon: 'Sparkles' },
  { id: 'automated_decisions', label: 'Automated Decisions', description: 'Systems that make or assist consequential decisions about people', icon: 'GitBranch' },
  { id: 'facial_recognition', label: 'Facial Recognition', description: 'Biometric identification, face detection, or face matching', icon: 'ScanFace' },
  { id: 'analytics', label: 'Analytics / Profiling', description: 'Data analysis, pattern recognition, consumer profiling', icon: 'BarChart3' },
  { id: 'not_sure', label: 'Not Sure', description: "We're still figuring out our AI stack", icon: 'HelpCircle' },
];

export const DATA_TYPE_OPTIONS = [
  { id: 'biometric', label: 'Biometric Data', description: 'Fingerprints, face geometry, voice patterns, gait', icon: 'Fingerprint' },
  { id: 'health', label: 'Health Data', description: 'Medical records, health metrics, clinical data', icon: 'Heart' },
  { id: 'financial', label: 'Financial Data', description: 'Credit scores, banking, insurance, lending data', icon: 'DollarSign' },
  { id: 'education', label: 'Education Data', description: 'Student records, academic performance, learning data', icon: 'GraduationCap' },
  { id: 'none', label: 'None / Not Sure', description: "We don't process sensitive data or aren't sure yet", icon: 'ShieldQuestion' },
];

export const PRIORITY_CONFIG = {
  P0: { label: 'Critical', color: 'red', bgClass: 'bg-red-100 text-red-800', borderClass: 'border-red-300' },
  P1: { label: 'High', color: 'orange', bgClass: 'bg-orange-100 text-orange-800', borderClass: 'border-orange-300' },
  P2: { label: 'Medium', color: 'yellow', bgClass: 'bg-yellow-100 text-yellow-800', borderClass: 'border-yellow-300' },
  P3: { label: 'Watch', color: 'gray', bgClass: 'bg-gray-100 text-gray-700', borderClass: 'border-gray-300' },
};

export const TIER_CONFIG = {
  priority: { label: 'Top Priorities', color: 'red', icon: 'AlertTriangle', description: 'Laws with 3+ trigger matches — immediate attention recommended' },
  also: { label: 'Also Applicable', color: 'amber', icon: 'AlertCircle', description: 'Laws with 2 trigger matches — should be on your compliance radar' },
  monitoring: { label: 'Worth Monitoring', color: 'gray', icon: 'Eye', description: 'Laws with 1 trigger match — lower priority but relevant' },
};

export const SEVERITY_CONFIG = {
  critical: { bg: 'bg-red-50', border: 'border-red-200', text: 'text-red-800', badge: 'bg-red-600 text-white', icon: 'ShieldAlert' },
  high: { bg: 'bg-amber-50', border: 'border-amber-200', text: 'text-amber-800', badge: 'bg-amber-600 text-white', icon: 'ShieldAlert' },
  moderate: { bg: 'bg-yellow-50', border: 'border-yellow-200', text: 'text-yellow-800', badge: 'bg-yellow-600 text-white', icon: 'Shield' },
  low: { bg: 'bg-green-50', border: 'border-green-200', text: 'text-green-800', badge: 'bg-green-600 text-white', icon: 'ShieldCheck' },
};

export const BOOKING_URL = 'https://calendly.com/aialtlab/compliance-consultation';
export const SITE_URL = 'https://aialtlab.org';
