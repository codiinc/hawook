import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// ─────────────────────────────────────────────────────────────────────────────
// AD-02 + SEO-03: WP → hawook.com redirect layer
//
// Order of operations per request:
//   1. Normalise path (lowercase, strip trailing slash, URL-decode).
//   2. Exact map lookup (locked AD-02 map + 7 high-impression legacy articles).
//   3. Family rules in order.
//   4. Fallthrough → /dashboard auth or Next.js 404.
//
// Explicit map destinations are internal /articles, /guides, /areas,
// /projects, or external https:// URLs. 301 unless marked 410 (Gone).
// Google treats 301/308 as equivalent for SEO.
// ─────────────────────────────────────────────────────────────────────────────

// ── Exact map ──────────────────────────────────────────────────────────────
// Status `gone: true` → 410. Otherwise → 301 to `to`.
type ExactRule = { to: string; gone?: boolean }

const EXACT: Record<string, ExactRule> = {
  // ── AD-02 locked map ─────────────────────────────────────────────────────
  '/the-bang-tao-land-seizure-what-you-need-to-know':
    { to: '/articles/bang-tao-land-seizure-phuket' },
  '/the-bang-tao-land-seizure-why-phukets-beach-crackdown-suddenly-feels-different':
    { to: '/articles/bang-tao-land-seizure-phuket' },
  '/property/dominion-rawai':
    { to: '/articles/dominion-rawai-editorial-review' },
  '/thailand-rent-to-own-property-explained':
    { to: '/guides/thailand-rent-to-own-property-explained-how-rto-unlocks-buyers-and-protects-developers' },
  '/thailand-rent-to-own-property-explained-how-rto-unlocks-buyers-and-protects-developers':
    { to: '/guides/thailand-rent-to-own-property-explained-how-rto-unlocks-buyers-and-protects-developers' },
  '/where-to-buy-property-in-thailand-in-2025-top-locations-compared':
    { to: '/articles/where-to-buy-phuket-area-guide-2026' },
  '/buy-property-with-crypto-in-thailand':
    { to: '/guides/buy-property-with-crypto-in-thailand-without-getting-flagged-or-taxed' },
  '/buy-property-with-crypto-in-thailand-without-getting-flagged-or-taxed':
    { to: '/guides/buy-property-with-crypto-in-thailand-without-getting-flagged-or-taxed' },
  '/best-places-to-buy-property-in-thailand-2025-edition':
    { to: '/articles/where-to-buy-phuket-area-guide-2026' },
  '/horizontal-condominiums-in-thailand':
    { to: '/articles/horizontal-condominiums-thailand-foreign-ownership' },
  '/horizontal-condominiums-in-thailand-how-foreigners-are-legally-titling-houses-under-the-condominium-act':
    { to: '/articles/horizontal-condominiums-thailand-foreign-ownership' },
  '/how-to-protect-your-phuket-property-after-the-2026-nominee-crackdown':
    { to: '/articles/thailand-nominee-crackdown-pm-police-briefing-november-2026' },

  // ── External 301s → Phuket Community (unchanged per C-iii reversal) ──────
  '/best-home-wifi-service-providers-in-thailand-2025-edition':
    { to: 'https://phuketcommunity.com/stories/home-internet-providers-phuket' },
  '/best-home-wifi-service-providers-in-phuket-in-2025':
    { to: 'https://phuketcommunity.com/stories/home-internet-providers-phuket' },
  '/best-gardening-shops-in-phuket':
    { to: 'https://phuketcommunity.com/stories/gardening-shops-phuket-plants-supplies' },

  // ── B3 / CNT-02 iii: 5 area-guide articles now live at /areas/{slug} ────
  '/articles/bang-tao-area-guide-property-buyers-2026':
    { to: '/areas/bang-tao' },
  '/articles/rawai-nai-harn-area-guide-property-buyers-2026':
    { to: '/areas/rawai-nai-harn' },
  '/articles/kamala-area-guide-property-buyers-2026':
    { to: '/areas/kamala-surin' },
  '/articles/kata-karon-area-guide-property-buyers-2026':
    { to: '/areas/kata-karon' },
  '/articles/phuket-town-area-guide-property-buyers':
    { to: '/areas/phuket-town' },

  // ── Short-slug cover: area articles pre-dated the B3 slug rename ────────
  // These were the slugs Google crawled Dec 12–18 before B3 landed. Both
  // /articles/* and /guides/* namespaces covered.
  '/articles/bang-tao-area-guide':    { to: '/areas/bang-tao' },
  '/articles/rawai-nai-harn':         { to: '/areas/rawai-nai-harn' },
  '/articles/kamala-surin':           { to: '/areas/kamala-surin' },
  '/articles/kata-karon':             { to: '/areas/kata-karon' },
  '/articles/phuket-town':            { to: '/areas/phuket-town' },
  '/guides/bang-tao-area-guide':      { to: '/areas/bang-tao' },
  '/guides/rawai-nai-harn':           { to: '/areas/rawai-nai-harn' },
  '/guides/kamala-surin':             { to: '/areas/kamala-surin' },
  '/guides/kata-karon':               { to: '/areas/kata-karon' },
  '/guides/phuket-town':              { to: '/areas/phuket-town' },

  // ── SEO-03 §1.3c: 7 high-impression unmapped legacy articles ────────────
  '/what-does-leasehold-mean-in-thailand-for-foreigners':
    { to: '/guides/leasehold-vs-freehold-thailand' },
  '/owning-land-or-villas-in-thailand':
    { to: '/guides/foreign-ownership-thailand-2026-guide' },
  '/essential-guide-to-buy-a-condo-in-thailand-as-a-foreigner':
    { to: '/guides/foreign-ownership-thailand-2026-guide' },
  '/buying-property-in-thailand-as-a-foreigner-2026':
    { to: '/guides/foreign-ownership-thailand-2026-guide' },
  '/property-in-thailand-foreign-buyer-data-2025':
    { to: '/articles/foreign-buyer-data-2026' },
  '/branded-residences-vs-unbranded-condos-is-the-premium-worth-paying':
    { to: '/articles/branded-residences-vs-unbranded-phuket-2026' },
  '/rental-yields-in-phukets-rapidly-growing-property-market':
    { to: '/articles/rental-yields-phuket-2026-what-condos-villas-actually-earn' },
}

// ── /property/{slug} aliases ───────────────────────────────────────────────
const PROPERTY_ALIASES: Record<string, string> = {
  'the-modeva':               'the-modeva-bang-tao',
  'the-title-artrio-bang-tao':'title-artrio-bang-tao',
  'the-title-adora-rawai':    'adora-rawai',
  'the-title-cielo':          'the-title-cielo-rawai',
  // Identical slugs pass through (rhea-by-sansiri, canvas-cherngtalay):
  'rhea-by-sansiri':          'rhea-by-sansiri',
  'canvas-cherngtalay':       'canvas-cherngtalay',
}

// ── /developer/{slug} exceptions (go to /projects instead of 410) ─────────
const DEVELOPER_TO_PROJECTS = new Set<string>([
  't-h-group-phuket',
  'origin-property-co-ltd',
])

// ── /area/{slug} specials ─────────────────────────────────────────────────
const AREA_SPECIALS: Record<string, string> = {
  'rawai-naiharn': 'rawai-nai-harn',
  'bangtao-surin': 'bang-tao',
}

// ── /agency spam heuristic — slugs that are clearly not real agencies ────
const AGENCY_SPAM_RE = /^(cheap|free|xxx|porn|casino|loan|viagra|crypto-|buy-)/i

// ── /blog taxonomy → /articles or /guides mapping ─────────────────────────
const BLOG_TAXONOMY_TO_GUIDES = new Set<string>([
  'investing-guides',
  'how-to-guides',
  'neighborhood-guides',
])

const BLOG_TAXONOMY_TO_ARTICLES = new Set<string>([
  'blog',
  'sea-market-insights',
  'property-news-trends',
])

// ── Junk patterns → 410 ───────────────────────────────────────────────────
const JUNK_RES: RegExp[] = [
  /^\/wp-content(\/|$)/,
  /^\/wp-admin(\/|$)/,
  /^\/wp-includes(\/|$)/,
  /^\/wp-json(\/|$)/,
  /^\/hawook\.com\/html(\/|$)/,
  /^\/xmlrpc\.php/,
  /^\/wlwmanifest\.xml/,
  // Non-Latin slug URL noted in audit
  /[\u0400-\u04FF]/,
]

type FamilyResult = { to?: string; gone?: boolean } | null

function matchFamily(path: string): FamilyResult {
  // Junk
  for (const re of JUNK_RES) {
    if (re.test(path)) return { gone: true }
  }

  // /property/{slug}
  const property = path.match(/^\/property\/([^/]+)$/)
  if (property) {
    const slug = property[1]
    const aliased = PROPERTY_ALIASES[slug]
    if (aliased) return { to: `/projects/${aliased}` }
    // No match — safer default to /projects hub (impressions threshold
    // is not knowable at edge; audit's ≥100 threshold → /projects is safe).
    return { to: '/projects' }
  }

  // /developer/{slug}
  const developer = path.match(/^\/developer\/([^/]+)$/)
  if (developer) {
    const slug = developer[1]
    if (DEVELOPER_TO_PROJECTS.has(slug)) return { to: '/projects' }
    return { gone: true }
  }

  // /agency/{slug}
  const agency = path.match(/^\/agency\/([^/]+)$/)
  if (agency) {
    const slug = agency[1]
    if (AGENCY_SPAM_RE.test(slug)) return { gone: true }
    return { to: '/about' }
  }

  // /author/* — entirely 410
  if (/^\/author(\/|$)/.test(path)) return { gone: true }

  // /feature/* — 410
  if (/^\/feature(\/|$)/.test(path)) return { gone: true }

  // Paginated /page/N — 410
  if (/^\/page\/\d+(\/|$)/.test(path)) return { gone: true }

  // /status/*, /label/*, /sale(/*)?, /properties-in-*, /city/* → /projects
  if (
    /^\/status(\/|$)/.test(path) ||
    /^\/label(\/|$)/.test(path) ||
    /^\/sale(\/|$)/.test(path) ||
    /^\/properties-in-/.test(path) ||
    /^\/city(\/|$)/.test(path)
  ) {
    return { to: '/projects' }
  }

  // /area/{slug} → /areas (with specials)
  const area = path.match(/^\/area\/([^/]+)$/)
  if (area) {
    const slug = area[1]
    const special = AREA_SPECIALS[slug]
    if (special) return { to: `/areas/${special}` }
    return { to: '/areas' }
  }
  if (path === '/area') return { to: '/areas' }

  // /blog and blog taxonomies
  const blogTax = path.match(/^\/([^/]+)(?:\/page\/\d+)?$/)
  if (blogTax) {
    const first = blogTax[1]
    if (BLOG_TAXONOMY_TO_GUIDES.has(first)) return { to: '/guides' }
    if (BLOG_TAXONOMY_TO_ARTICLES.has(first)) return { to: '/articles' }
  }
  if (/^\/blog\/page\/\d+(\/|$)/.test(path)) return { to: '/articles' }

  return null
}

// ── Normalise ──────────────────────────────────────────────────────────────
function normalise(pathname: string): string {
  let p = pathname
  try { p = decodeURIComponent(p) } catch { /* keep raw */ }
  p = p.toLowerCase()
  if (p.length > 1 && p.endsWith('/')) p = p.replace(/\/+$/, '')
  return p
}

// ── Response builders ──────────────────────────────────────────────────────
function gone(): NextResponse {
  return new NextResponse(null, { status: 410 })
}

function redirect(to: string, request: NextRequest): NextResponse {
  const isExternal = to.startsWith('https://') || to.startsWith('http://')
  const url = isExternal ? to : new URL(to, request.url).toString()
  return NextResponse.redirect(url, 301)
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const norm = normalise(pathname)

  // Skip assets/API/next internals quickly (matcher already excludes most, this
  // belt-and-braces guards against anything that slips through).
  if (
    norm.startsWith('/api') ||
    norm.startsWith('/_next') ||
    norm.startsWith('/dashboard')
  ) {
    // /dashboard falls through to the Supabase auth block below.
    if (!norm.startsWith('/dashboard')) {
      return NextResponse.next({ request })
    }
  } else {
    // ── Exact map ──────────────────────────────────────────────────────────
    const exact = EXACT[norm]
    if (exact) {
      if (exact.gone) return gone()
      return redirect(exact.to, request)
    }

    // ── Family rules ───────────────────────────────────────────────────────
    const fam = matchFamily(norm)
    if (fam) {
      if (fam.gone) return gone()
      if (fam.to) return redirect(fam.to, request)
    }

    // ── Legacy-shape log (2 weeks per brief) ──────────────────────────────
    // Any path that still LOOKS like it came from WP but didn't match. Cheap
    // heuristic: a top-level slug with hyphens, no trailing extension, that
    // reached here. Grep-friendly single line.
    if (
      /^\/[a-z0-9-]+$/.test(norm) &&
      norm !== '/' &&
      !/\.[a-z]{2,4}$/.test(norm)
    ) {
      // eslint-disable-next-line no-console
      console.log(`[legacy-miss] path=${norm}`)
    }
  }

  // ── Supabase auth: /dashboard only ───────────────────────────────────────
  if (pathname.startsWith('/dashboard')) {
    let supabaseResponse = NextResponse.next({ request })

    const supabase = createServerClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
      {
        cookies: {
          getAll() {
            return request.cookies.getAll()
          },
          setAll(cookiesToSet) {
            cookiesToSet.forEach(({ name, value }) =>
              request.cookies.set(name, value)
            )
            supabaseResponse = NextResponse.next({ request })
            cookiesToSet.forEach(({ name, value, options }) =>
              supabaseResponse.cookies.set(name, value, options)
            )
          },
        },
      }
    )

    const { data: { user } } = await supabase.auth.getUser()

    if (!user) {
      const url = request.nextUrl.clone()
      url.pathname = '/login'
      return NextResponse.redirect(url)
    }

    return supabaseResponse
  }

  return NextResponse.next({ request })
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon\\.ico|sitemap\\.xml|robots\\.txt|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)',
  ],
}
