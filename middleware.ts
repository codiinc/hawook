import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'

// ─────────────────────────────────────────────────────────────────────────────
// AD-02: WP → app.hawook.com redirect layer — locked 11-URL map
// Scope locked 2026-12-11. All internal destinations verified 200 same day.
// Unmapped WP paths fall through to Next.js 404 — accepted trade-off.
// ─────────────────────────────────────────────────────────────────────────────

const REDIRECTS: Record<string, string> = {
  // ── Internal 301s ─────────────────────────────────────────────────────────
  '/the-bang-tao-land-seizure-what-you-need-to-know':
    '/articles/bang-tao-land-seizure-phuket',
  '/the-bang-tao-land-seizure-why-phukets-beach-crackdown-suddenly-feels-different':
    '/articles/bang-tao-land-seizure-phuket',
  '/property/dominion-rawai':
    '/articles/dominion-rawai-editorial-review',
  '/thailand-rent-to-own-property-explained':
    '/guides/thailand-rent-to-own-property-explained-how-rto-unlocks-buyers-and-protects-developers',
  '/thailand-rent-to-own-property-explained-how-rto-unlocks-buyers-and-protects-developers':
    '/guides/thailand-rent-to-own-property-explained-how-rto-unlocks-buyers-and-protects-developers',
  '/where-to-buy-property-in-thailand-in-2025-top-locations-compared':
    '/articles/where-to-buy-phuket-area-guide-2026',
  '/buy-property-with-crypto-in-thailand':
    '/guides/buy-property-with-crypto-in-thailand-without-getting-flagged-or-taxed',
  '/buy-property-with-crypto-in-thailand-without-getting-flagged-or-taxed':
    '/guides/buy-property-with-crypto-in-thailand-without-getting-flagged-or-taxed',
  '/best-places-to-buy-property-in-thailand-2025-edition':
    '/articles/where-to-buy-phuket-area-guide-2026',
  '/horizontal-condominiums-in-thailand':
    '/articles/horizontal-condominiums-thailand-foreign-ownership',
  '/horizontal-condominiums-in-thailand-how-foreigners-are-legally-titling-houses-under-the-condominium-act':
    '/articles/horizontal-condominiums-thailand-foreign-ownership',
  '/how-to-protect-your-phuket-property-after-the-2026-nominee-crackdown':
    '/articles/thailand-nominee-crackdown-pm-police-briefing-november-2026',

  // ── External 301s → Phuket Community ─────────────────────────────────────
  '/best-home-wifi-service-providers-in-thailand-2025-edition':
    'https://phuketcommunity.com/stories/home-internet-providers-phuket',
  '/best-home-wifi-service-providers-in-phuket-in-2025':
    'https://phuketcommunity.com/stories/home-internet-providers-phuket',
  '/best-gardening-shops-in-phuket':
    'https://phuketcommunity.com/stories/gardening-shops-phuket-plants-supplies',
}

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  // ── AD-02: WP redirects ───────────────────────────────────────────────────
  const dest = REDIRECTS[pathname] ?? REDIRECTS[pathname.replace(/\/$/, '')]
  if (dest) {
    const isExternal = dest.startsWith('https://') || dest.startsWith('http://')
    const redirectUrl = isExternal ? dest : new URL(dest, request.url).toString()
    return NextResponse.redirect(redirectUrl, 301)
  }

  // ── Supabase auth: /dashboard only ───────────────────────────────────────
  // Scoped so env vars aren't required during static prerendering at build time.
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
