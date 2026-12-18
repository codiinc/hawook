import { Metadata } from 'next'
import Link from 'next/link'
import { supabaseAdmin } from '@/lib/supabase/admin'
import ArticleCard from '@/components/ArticleCard'

const DESCRIPTION = 'Independent guides to buying Phuket property: ownership structures, taxes, developer due diligence. Written for foreign buyers, no sales spin.'

export const metadata: Metadata = {
  title: 'Guides',
  description: DESCRIPTION,
  alternates: { canonical: 'https://hawook.com/guides' },
  openGraph: {
    title: 'Guides',
    description: DESCRIPTION,
    url: 'https://hawook.com/guides',
    siteName: 'Hawook',
    type: 'website',
    locale: 'en_US',
  },
  twitter: { card: 'summary_large_image', title: 'Guides' },
}

const FILTER_OPTIONS = [
  { label: 'All', value: '' },
  { label: 'Area Guides', value: 'area_guide' },
  { label: 'Buyer Guides', value: 'buyer_guide' },
]

type Props = { searchParams: Promise<{ type?: string }> }

export default async function GuidesPage({ searchParams }: Props) {
  const { type } = await searchParams
  const activeType = FILTER_OPTIONS.find(f => f.value === (type ?? '')) ? (type ?? '') : ''

  const query = supabaseAdmin
    .from('blog_articles')
    .select('slug, title, body_mdx, article_type, published_at, tags, hero_image_url')
    .eq('status', 'published')
    .order('published_at', { ascending: false })

  if (activeType) {
    query.eq('article_type', activeType)
  } else {
    query.in('article_type', ['area_guide', 'buyer_guide'])
  }

  const { data: guides } = await query

  const SITE_URL = 'https://hawook.com'
  const collectionSchema = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    name: 'Guides',
    url: `${SITE_URL}/guides`,
  }
  const breadcrumbSchema = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home',   item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Guides', item: `${SITE_URL}/guides` },
    ],
  }

  return (
    <main className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionSchema) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbSchema) }} />
      <div className="mb-8">
        <h1 className="font-serif text-3xl sm:text-4xl font-medium text-gray-900 mb-3">Guides</h1>
        <p className="text-gray-500 text-lg">Area guides and buyer guides for Phuket property.</p>
      </div>

      <div className="flex gap-2 mb-8">
        {FILTER_OPTIONS.map(filter => (
          <Link
            key={filter.value}
            href={filter.value ? `/guides?type=${filter.value}` : '/guides'}
            className={`px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${
              activeType === filter.value
                ? 'bg-teal text-white'
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
          >
            {filter.label}
          </Link>
        ))}
      </div>

      {(!guides || guides.length === 0) ? (
        <p className="text-gray-400">No guides published yet.</p>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {guides.map(guide => (
            <ArticleCard
              key={guide.slug}
              article={guide}
              href={`/guides/${guide.slug}`}
              showTypeBadge={!activeType}
            />
          ))}
        </div>
      )}
    </main>
  )
}
