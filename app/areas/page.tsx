import type { Metadata } from 'next'
import Image from 'next/image'
import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase/admin'

const SITE_URL = 'https://hawook.com'

export const metadata: Metadata = {
  title: 'Phuket Property Areas',
  description: "Hawook's curated coverage of the five Phuket areas where international freehold activity is concentrated — Rawai & Nai Harn, Bang Tao, Kamala & Surin, Kata & Karon, and Phuket Town.",
  alternates: { canonical: `${SITE_URL}/areas` },
  openGraph: {
    title: 'Phuket Property Areas',
    description: "Hawook's curated coverage of Phuket's five main areas for foreign buyers.",
    url: `${SITE_URL}/areas`,
  },
}

type AreaCard = {
  slug: string
  name: string
  tagline: string
  summary: string
  bestFor: string
  heroImage: string | null
  projectAreas: string[]
}

const AREA_CARDS: AreaCard[] = [
  {
    slug: 'rawai-nai-harn',
    name: 'Rawai & Nai Harn',
    tagline: 'Southern Phuket. The quiet end.',
    summary: "Phuket's southernmost neighbourhoods — quieter, more residential, more authentic Thai character. Beaches at Nai Harn and Yanui are among the most beautiful and least crowded on the island. Entry-level condos from approximately 3M THB; villas commonly 7M–30M THB.",
    bestFor: 'Long-term residents wanting calm, families with school-age children, buyers prioritising beach access without tourist density.',
    heroImage: 'https://res.cloudinary.com/dq5a1hiut/image/upload/v1782223609/hawook/areas/rawai-nai-harn-hero.jpg',
    projectAreas: ['Rawai', 'Nai Harn'],
  },
  {
    slug: 'bang-tao',
    name: 'Bang Tao',
    tagline: 'Western Phuket. The high-end coast.',
    summary: "Phuket's premium resort and beachfront residence area. International-buyer epicentre. Five-star hotel brand concentration. Strongest short-stay rental market on the island. Entry-level condos from approximately 5–7M THB; branded villas commonly 30M–100M+ THB.",
    bestFor: 'Investors prioritising rental yield, families with school-age children, buyers wanting walkable beach + resort lifestyle, buyers with budgets over 10M THB.',
    heroImage: 'https://res.cloudinary.com/dq5a1hiut/image/upload/v1782223601/hawook/areas/bang-tao-hero.jpg',
    projectAreas: ['Bang Tao'],
  },
  {
    slug: 'kamala-surin',
    name: 'Kamala & Surin',
    tagline: 'West-coast Phuket. Quieter resort living.',
    summary: 'Two adjacent west-coast beach areas — Kamala is residential and family-oriented, Surin has a more upscale resort feel with premium villa inventory. Both sit between Patong and Bang Tao, with easier beach access than either.',
    bestFor: 'Buyers wanting west-coast beach proximity without Bang Tao density, residents prioritising a quieter community feel.',
    heroImage: null,
    projectAreas: ['Kamala', 'Surin'],
  },
  {
    slug: 'kata-karon',
    name: 'Kata & Karon',
    tagline: 'South-west Phuket. Tourist-residential mix.',
    summary: "Two popular west-coast beaches south of Patong. Tourist-heavy in high season with a more established residential community year-round. Strong short-stay yields, more mid-market inventory than Bang Tao.",
    bestFor: 'Mid-budget investors prioritising short-stay yield, buyers wanting west-coast beaches without Bang Tao pricing.',
    heroImage: null,
    projectAreas: ['Kata', 'Karon'],
  },
  {
    slug: 'phuket-town',
    name: 'Phuket Town',
    tagline: 'Central Phuket. The real-estate value play.',
    summary: 'Phuket\'s administrative centre and historic Old Town. Not a beach area — chosen by residents who want urban amenities, better value per sqm, and easy access to both east and west coasts. The island\'s best food scene.',
    bestFor: 'Year-round residents, buyers wanting value over beach proximity, buyers prioritising cultural amenities and food.',
    heroImage: null,
    projectAreas: ['Phuket Town'],
  },
]

const waHref = 'https://wa.me/66805100129?text=Hi%2C%20I\'m%20trying%20to%20figure%20out%20which%20Phuket%20area%20suits%20me%20best%20%E2%80%94%20could%20you%20help%3F'

const areaBtn: React.CSSProperties = {
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontFamily: 'var(--font-sans)',
  fontSize: 'var(--text-sm)',
  fontWeight: 'var(--fw-semibold)',
  color: 'var(--text-on-inverse)',
  background: 'var(--action-primary)',
  padding: '10px 20px',
  borderRadius: 'var(--radius-md)',
  textDecoration: 'none',
  whiteSpace: 'nowrap' as const,
}

export default async function AreasPage() {
  // Per-area project counts (parallel)
  const counts = await Promise.all(
    AREA_CARDS.map(async (a) => {
      const { count } = await supabaseAdmin
        .from('projects_public')
        .select('*', { count: 'exact', head: true })
        .in('area', a.projectAreas)
        .eq('page_status', 'published')
      return { slug: a.slug, count: count ?? 0 }
    })
  )
  const countBySlug = Object.fromEntries(counts.map((c) => [c.slug, c.count]))

  // ── B2 Part 2: CollectionPage + BreadcrumbList schema ────────────────────
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Phuket Property Areas',
    url: `${SITE_URL}/areas`,
    mainEntity: {
      '@type': 'ItemList',
      itemListElement: AREA_CARDS.map((a, i) => ({
        '@type': 'ListItem',
        position: i + 1,
        url: `${SITE_URL}/areas/${a.slug}`,
        name: a.name,
      })),
    },
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',  item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Areas', item: `${SITE_URL}/areas` },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div style={{ maxWidth: 'var(--container)', margin: '0 auto', padding: 'var(--space-9) var(--gutter)' }}>

        {/* Intro */}
        <div style={{ maxWidth: 'var(--container-narrow)', marginBottom: 'var(--space-10)' }}>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 4vw, var(--text-display-3))',
            fontWeight: 'var(--fw-medium)',
            color: 'var(--text-brand)',
            lineHeight: 'var(--lh-title)',
            letterSpacing: 'var(--tracking-display)',
            margin: '0 0 var(--space-6)',
          }}>
            Where to look in Phuket
          </h1>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body)', color: 'var(--text-primary)', lineHeight: 'var(--lh-editorial)', margin: '0 0 var(--space-5)' }}>
            Phuket is a big island. Buyers who arrive expecting one &ldquo;Phuket&rdquo; market quickly discover there are really several — each with its own character, buyer profile, pricing logic, and lifestyle implications.
          </p>
          <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-body)', color: 'var(--text-primary)', lineHeight: 'var(--lh-editorial)', margin: 0 }}>
            We cover the five areas below in depth. Each has a distinct profile. Most buyers find that one is clearly the right fit and the others aren&rsquo;t — sometimes for budget, sometimes for lifestyle, sometimes for rental strategy. The wrong area is one of the most common buyer mistakes in Phuket. If you&rsquo;re not sure which suits you, we&rsquo;d rather have a 10-minute conversation than have you spend three weeks researching the wrong inventory.
          </p>
        </div>

        {/* Area cards */}
        <div className="grid grid-cols-1 lg:grid-cols-2" style={{ gap: 'var(--space-8)', marginBottom: 'var(--space-10)' }}>
          {AREA_CARDS.map((a) => (
            <div key={a.slug} style={{ border: '1px solid var(--rule)', borderRadius: 'var(--radius-sm)', overflow: 'hidden', display: 'flex', flexDirection: 'column', background: 'var(--bg-surface)', boxShadow: 'var(--shadow-lift)' }}>
              {a.heroImage && (
                <div style={{ position: 'relative', height: 224, overflow: 'hidden' }}>
                  <Image src={a.heroImage} alt={`${a.name}, Phuket`} fill className="object-cover" sizes="(min-width: 1024px) 50vw, 100vw" />
                </div>
              )}
              <div style={{ padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', flex: 1 }}>
                <h2 style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-display-4)', fontWeight: 'var(--fw-medium)', color: 'var(--text-brand)', margin: '0 0 4px' }}>
                  {a.name}
                </h2>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)', fontStyle: 'italic', margin: '0 0 var(--space-6)' }}>
                  {a.tagline}
                </p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-primary)', lineHeight: 'var(--lh-editorial)', flex: 1, margin: 0 }}>
                  {a.summary}
                </p>
                <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-secondary)', lineHeight: 'var(--lh-editorial)', margin: 'var(--space-6) 0' }}>
                  <strong style={{ fontWeight: 'var(--fw-semibold)', color: 'var(--text-primary)' }}>Best for:</strong>{' '}
                  {a.bestFor}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 'var(--space-4)' }}>
                  {countBySlug[a.slug] > 0 && (
                    <span style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-xs)', color: 'var(--text-tertiary)' }}>
                      {countBySlug[a.slug]} project{countBySlug[a.slug] === 1 ? '' : 's'} we cover
                    </span>
                  )}
                  <Link href={`/areas/${a.slug}`} style={{ ...areaBtn, marginLeft: 'auto' }}>
                    See {a.name}
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Bottom CTA */}
        <div style={{ background: 'var(--bg-inverse)', borderRadius: 'var(--radius-sm)', padding: 'var(--space-8)', display: 'flex', flexDirection: 'column', gap: 'var(--space-6)', alignItems: 'flex-start' }} className="sm:flex-row sm:items-center">
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-title)', fontWeight: 'var(--fw-medium)', color: 'var(--text-on-inverse)', margin: '0 0 var(--space-3)' }}>
              Not sure which area fits you?
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-on-inverse-muted)', lineHeight: 'var(--lh-editorial)', margin: 0 }}>
              Tell us about your situation and we&rsquo;ll help you narrow it down — budget, lifestyle priorities, rental goals, school needs. Takes 10 minutes.
            </p>
          </div>
          <Link href={waHref} target="_blank" rel="noopener noreferrer" style={{ ...areaBtn, flexShrink: 0, background: 'var(--bg-surface)', color: 'var(--text-brand)' }}>
            WhatsApp us
          </Link>
        </div>
      </div>
    </>
  )
}
