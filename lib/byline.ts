// A11 overlay: map fictional author slugs → institutional beat labels.
// B4 will do the data-layer rename; this is the belt-and-braces render guard.
const BEAT_OVERRIDES: Record<string, string> = {
  'alina-voronina':   'Hawook Legal & Regulatory',
  'marcus-chen':      'Hawook Markets & Data',
  'nam-suphachanya':  'Hawook Local Intelligence',
  'tomas-rivera':     'Hawook Investor Strategy',
  'hawook-legal-regulatory':  'Hawook Legal & Regulatory',
  'hawook-markets-data':      'Hawook Markets & Data',
  'hawook-local-intelligence':'Hawook Local Intelligence',
  'hawook-investor-strategy': 'Hawook Investor Strategy',
  'hawook-editorial':         'Hawook Editorial',
}

export interface ResolvedByline {
  label: string
  showByPrefix: boolean
}

export function resolveByline(
  slug: string | null | undefined,
  dbName: string | null | undefined
): ResolvedByline | null {
  if (slug && slug in BEAT_OVERRIDES) {
    return { label: BEAT_OVERRIDES[slug], showByPrefix: false }
  }
  if (dbName) {
    return { label: dbName, showByPrefix: true }
  }
  return null
}
