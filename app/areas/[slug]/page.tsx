import { notFound } from 'next/navigation'
import type { Metadata } from 'next'
import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase/admin'
import MarkdownContent from '@/components/MarkdownContent'
import ProjectCard from '@/components/ProjectCard'
import { EmbeddedMap } from '@/components/EmbeddedMap'
import { ogImageUrl } from '@/lib/og'
import type { Project } from '@/lib/types'

const SITE_URL = 'https://hawook.com'

// ── B3 (CNT-02 iii) phase-1 area mapping ────────────────────────────────────
// URL slug → source article slug + display config. These 5 URLs are the
// canonical /areas routes going forward; the full area profile system
// (per hawook-area-profile-spec.md) is phase 2.
type AreaConfig = {
  articleSlug: string
  name: string
  tagline: string
  // Map centre (lat/lon) for the EmbeddedMap. Rough geocenters of each area.
  map?: { lat: number; lon: number; zoom?: number }
  // The `area` field values used in projects_public that belong here.
  projectAreas: string[]
  waText: string
}

const AREAS: Record<string, AreaConfig> = {
  'bang-tao': {
    articleSlug: 'bang-tao-area-guide-property-buyers-2026',
    name: 'Bang Tao',
    tagline: 'Western Phuket. The high-end coast.',
    map: { lat: 7.972, lon: 98.293, zoom: 13 },
    projectAreas: ['Bang Tao'],
    waText: "Hi%2C%20I'm%20exploring%20Bang%20Tao%20%E2%80%94%20could%20you%20recommend%20projects%20that%20might%20suit%20me%3F",
  },
  'rawai-nai-harn': {
    articleSlug: 'rawai-nai-harn-area-guide-property-buyers-2026',
    name: 'Rawai & Nai Harn',
    tagline: 'Southern Phuket. The quiet end.',
    map: { lat: 7.780, lon: 98.321, zoom: 13 },
    projectAreas: ['Rawai', 'Nai Harn'],
    waText: "Hi%2C%20I'm%20exploring%20Rawai%20%26%20Nai%20Harn%20%E2%80%94%20could%20you%20recommend%20projects%3F",
  },
  'kamala-surin': {
    articleSlug: 'kamala-area-guide-property-buyers-2026',
    name: 'Kamala & Surin',
    tagline: 'West-coast Phuket. Quieter resort living.',
    map: { lat: 7.956, lon: 98.282, zoom: 13 },
    projectAreas: ['Kamala', 'Surin'],
    waText: "Hi%2C%20I'm%20exploring%20Kamala%20%26%20Surin%20%E2%80%94%20could%20you%20recommend%20projects%3F",
  },
  'kata-karon': {
    articleSlug: 'kata-karon-area-guide-property-buyers-2026',
    name: 'Kata & Karon',
    tagline: 'South-west Phuket. Tourist-residential mix.',
    map: { lat: 7.820, lon: 98.298, zoom: 13 },
    projectAreas: ['Kata', 'Karon'],
    waText: "Hi%2C%20I'm%20exploring%20Kata%20%26%20Karon%20%E2%80%94%20could%20you%20recommend%20projects%3F",
  },
  'phuket-town': {
    articleSlug: 'phuket-town-area-guide-property-buyers',
    name: 'Phuket Town',
    tagline: 'Central Phuket. The real-estate value play.',
    map: { lat: 7.884, lon: 98.388, zoom: 13 },
    projectAreas: ['Phuket Town'],
    waText: "Hi%2C%20I'm%20exploring%20Phuket%20Town%20%E2%80%94%20could%20you%20recommend%20projects%3F",
  },
}

type Props = { params: Promise<{ slug: string }> }

export function generateStaticParams() {
  return Object.keys(AREAS).map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const area = AREAS[slug]
  if (!area) return {}

  const { data } = await supabaseAdmin
    .from('blog_articles')
    .select('title, seo_title, seo_description, body_mdx, hero_image_url')
    .eq('slug', area.articleSlug)
    .eq('status', 'published')
    .single()

  const title = (data?.seo_title ?? data?.title ?? `${area.name} Property Guide`)
    .replace(/\s*\|\s*Hawook\s*$/i, '')
  const description = data?.seo_description
    ?? (data?.body_mdx ?? '').replace(/[#*\[\]]/g, '').slice(0, 155)
  const image = ogImageUrl(data?.hero_image_url ?? null)
  const url = `${SITE_URL}/areas/${slug}`

  return {
    title,
    description,
    alternates: { canonical: url },
    openGraph: {
      title,
      description,
      url,
      siteName: 'Hawook',
      type: 'article',
      images: image ? [{ url: image, width: 1200, height: 630 }] : undefined,
      locale: 'en_US',
    },
    twitter: {
      card: 'summary_large_image',
      title,
      description,
      images: image ? [image] : undefined,
    },
  }
}

export default async function AreaDetailPage({ params }: Props) {
  const { slug } = await params
  const area = AREAS[slug]
  if (!area) notFound()

  const [articleRes, projectsRes] = await Promise.all([
    supabaseAdmin
      .from('blog_articles')
      .select('title, body_mdx, last_updated, hero_image_url')
      .eq('slug', area.articleSlug)
      .eq('status', 'published')
      .single(),
    supabaseAdmin
      .from('projects_public')
      .select('id, project_name, slug, area, price_min, price_max, construction_status, cover_image_url, hawook_intro, hawook_badge, status, foreign_quota_available, rental_program_available, unit_types')
      .in('area', area.projectAreas)
      .eq('page_status', 'published'),
  ])

  const article = articleRes.data
  const projectList = (projectsRes.data ?? []) as Project[]

  // ── B2 Part 2: Place + BreadcrumbList schema ─────────────────────────────
  const placeSchema = {
    '@context': 'https://schema.org',
    '@type': 'Place',
    name: area.name,
    url: `${SITE_URL}/areas/${slug}`,
    address: {
      '@type': 'PostalAddress',
      addressRegion: 'Phuket',
      addressCountry: 'TH',
    },
    ...(article?.hero_image_url ? { image: article.hero_image_url } : {}),
    ...(area.map ? {
      geo: {
        '@type': 'GeoCoordinates',
        latitude: area.map.lat,
        longitude: area.map.lon,
      },
    } : {}),
  }

  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',  item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Areas', item: `${SITE_URL}/areas` },
      { '@type': 'ListItem', position: 3, name: area.name, item: `${SITE_URL}/areas/${slug}` },
    ],
  }

  const waHref = `https://wa.me/66805100129?text=${area.waText}`

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(placeSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />

      <div style={{ maxWidth: 'var(--container)', margin: '0 auto', padding: 'var(--space-9) var(--gutter)' }}>
        <div style={{ maxWidth: 'var(--container-narrow)' }}>
          <h1 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(2rem, 4vw, var(--text-display-3))',
            fontWeight: 'var(--fw-medium)',
            color: 'var(--text-brand)',
            lineHeight: 'var(--lh-title)',
            letterSpacing: 'var(--tracking-display)',
            margin: '0 0 var(--space-3)',
          }}>
            {area.name}
          </h1>
          <p style={{
            fontFamily: 'var(--font-sans)',
            fontSize: 'var(--text-sm)',
            color: 'var(--text-tertiary)',
            fontStyle: 'italic',
            margin: '0 0 var(--space-8)',
          }}>
            {area.tagline}
          </p>

          {article?.body_mdx ? (
            <MarkdownContent content={article.body_mdx} />
          ) : (
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>
              Editorial coverage of {area.name} is in progress — check back soon.
            </p>
          )}
        </div>

        {area.map && (
          <div style={{ marginTop: 'var(--space-10)', maxWidth: 'var(--container-narrow)' }}>
            <h2 style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'var(--text-display-4)',
              fontWeight: 'var(--fw-medium)',
              color: 'var(--text-brand)',
              margin: '0 0 var(--space-5)',
            }}>
              Where is {area.name}?
            </h2>
            <EmbeddedMap
              lat={area.map.lat}
              lon={area.map.lon}
              zoom={area.map.zoom ?? 13}
              height={340}
              label={`${area.name} area map`}
            />
          </div>
        )}

        <div style={{ marginTop: 'var(--space-10)' }}>
          <h2 style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'var(--text-display-4)',
            fontWeight: 'var(--fw-medium)',
            color: 'var(--text-brand)',
            margin: '0 0 var(--space-7)',
          }}>
            Our {area.name} coverage
          </h2>
          {projectList.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3" style={{ gap: 'var(--space-6)' }}>
              {projectList.map((p) => <ProjectCard key={p.id} project={p} />)}
            </div>
          ) : (
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-tertiary)' }}>
              No published projects in this area yet — check back soon.
            </p>
          )}
        </div>

        <div style={{
          marginTop: 'var(--space-10)',
          background: 'var(--bg-inverse)',
          borderRadius: 'var(--radius-sm)',
          padding: 'var(--space-8)',
          display: 'flex',
          flexDirection: 'column',
          gap: 'var(--space-6)',
          alignItems: 'flex-start',
        }} className="sm:flex-row sm:items-center">
          <div style={{ flex: 1 }}>
            <p style={{ fontFamily: 'var(--font-display)', fontSize: 'var(--text-title)', fontWeight: 'var(--fw-medium)', color: 'var(--text-on-inverse)', margin: '0 0 var(--space-3)' }}>
              Talk to us about {area.name}
            </p>
            <p style={{ fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', color: 'var(--text-on-inverse-muted)', lineHeight: 'var(--lh-editorial)', margin: 0 }}>
              Not sure which projects suit your criteria? We cover every active development in this area and can point you in the right direction in minutes.
            </p>
          </div>
          <Link
            href={waHref}
            target="_blank"
            rel="noopener noreferrer"
            style={{ flexShrink: 0, display: 'inline-flex', alignItems: 'center', fontFamily: 'var(--font-sans)', fontSize: 'var(--text-sm)', fontWeight: 'var(--fw-semibold)', color: 'var(--text-brand)', background: 'var(--bg-surface)', padding: '10px 20px', borderRadius: 'var(--radius-md)', textDecoration: 'none', whiteSpace: 'nowrap' }}
          >
            WhatsApp us
          </Link>
        </div>
      </div>
    </>
  )
}
