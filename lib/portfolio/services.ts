/**
 * Service types shown as the eyebrow on Projects-page cards
 * (stored in Portfolio.results.service). Safe to import on client and server.
 */
export const PROJECT_SERVICES = [
  'Website development',
  'E-commerce website',
  'Web portal',
  'Software development',
  'School management system',
  'Hospital management system',
  'Church management system',
  'Mobile app development',
  'UI/UX design',
  'Hosting & maintenance',
] as const

/** Best guess for older entries that have no service set. */
export function guessService(p: { title?: string; tags?: string[]; icon?: string }): string {
  const hay = `${p.title ?? ''} ${(p.tags ?? []).join(' ')}`.toLowerCase()
  if (/school|learning|lms|student/.test(hay) && /system|management|lms|portal/.test(hay)) return 'School management system'
  if (/\bhospitals?\b|clinic|patient/.test(hay)) return 'Hospital management system'
  if (/church/.test(hay) && /management|platform|system/.test(hay)) return 'Church management system'
  if (/mobile|android|ios|\bapp\b/.test(hay)) return 'Mobile app development'
  if (/e-?commerce|online store|shop/.test(hay)) return 'E-commerce website'
  if (/portal/.test(hay)) return 'Web portal'
  if (/system|software|platform|erp|crm|tracking|dashboard/.test(hay)) return 'Software development'
  return 'Website development'
}
