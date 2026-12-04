/**
 * Which kinds of organisation to search for, per service McAforo sells.
 * Matching is by keywords in the service slug/title so new services still get
 * sensible suggestions; the admin can always type a custom business type.
 */

const GENERAL_SME = [
  'restaurants',
  'hotels',
  'guest houses',
  'pharmacies',
  'law firms',
  'real estate agencies',
  'car dealers',
  'beauty salons',
  'supermarkets',
  'logistics companies',
  'construction companies',
  'travel agencies',
]

const RULES: { match: RegExp; types: string[] }[] = [
  {
    match: /school|education|edu|academy|campus/i,
    types: ['private schools', 'international schools', 'senior high schools', 'basic schools', 'colleges', 'training institutes'],
  },
  {
    match: /hospital|clinic|health|medical|pharma/i,
    types: ['private hospitals', 'clinics', 'maternity homes', 'diagnostic laboratories', 'dental clinics', 'eye clinics'],
  },
  { match: /church|ministry|faith/i, types: ['churches', 'ministries'] },
  {
    match: /farm|agri|agro/i,
    types: ['farmer cooperatives', 'agribusinesses', 'poultry farms', 'agro-processing companies', 'cocoa buying companies'],
  },
  {
    match: /security|cyber|managed-it|it support|analytics|data/i,
    types: ['banks', 'microfinance companies', 'insurance companies', 'private hospitals', 'logistics companies', 'NGOs'],
  },
  {
    match: /web|site|design|brand|seo|ecommerce|e-commerce|digital|marketing/i,
    types: GENERAL_SME,
  },
  {
    match: /software|custom|app|system|erp|automation/i,
    types: ['manufacturing companies', 'logistics companies', 'microfinance companies', 'NGOs', 'hotels', 'supermarkets'],
  },
]

export function suggestBusinessTypes(service: { slug: string; title?: string }): string[] {
  const hay = `${service.slug} ${service.title ?? ''}`
  // First matching rule wins: rules are ordered most specific first.
  return RULES.find((r) => r.match.test(hay))?.types ?? GENERAL_SME
}
