import type { MetadataRoute } from 'next'
import { supabaseAdmin } from '@/lib/supabase/admin'

const SITE = 'https://hawook.com'

// Daily ISR cadence — rebuilt once a day, otherwise served from cache.
export const revalidate = 86400

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date()

  const [projectsRes, articlesRes, areasRes] = await Promise.all([
    supabaseAdmin
      .from('projects_public')
      .select('slug, last_updated')
      .eq('page_status', 'published')
      .not('slug', 'is', null),
    supabaseAdmin
      .from('blog_articles')
      .select('slug, article_type, last_updated')
      .eq('status', 'published')
      .not('slug', 'is', null),
    supabaseAdmin
      .from('areas')
      .select('slug, last_updated')
      .eq('page_status', 'published')
      .not('slug', 'is', null),
  ])

  const GUIDE_TYPES = new Set(['area_guide', 'buyer_guide'])

  const articleUrls = (articlesRes.data ?? []).map((a) => {
    const isGuide = GUIDE_TYPES.has(a.article_type as string)
    return {
      url: `${SITE}/${isGuide ? 'guides' : 'articles'}/${a.slug}`,
      lastModified: a.last_updated ? new Date(a.last_updated) : now,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    }
  })

  const projectUrls = (projectsRes.data ?? []).map((p) => ({
    url: `${SITE}/projects/${p.slug}`,
    lastModified: p.last_updated ? new Date(p.last_updated) : now,
    changeFrequency: 'weekly' as const,
    priority: 0.8,
  }))

  const areaUrls = (areasRes.data ?? []).map((a) => ({
    url: `${SITE}/areas/${a.slug}`,
    lastModified: a.last_updated ? new Date(a.last_updated) : now,
    changeFrequency: 'monthly' as const,
    priority: 0.7,
  }))

  const staticRoutes: MetadataRoute.Sitemap = [
    { url: SITE, lastModified: now, changeFrequency: 'daily', priority: 1 },
    { url: `${SITE}/projects`, lastModified: now, changeFrequency: 'daily', priority: 0.9 },
    { url: `${SITE}/articles`, lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE}/guides`,   lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE}/areas`,    lastModified: now, changeFrequency: 'daily', priority: 0.8 },
    { url: `${SITE}/about`,    lastModified: now, changeFrequency: 'monthly', priority: 0.7 },
    { url: `${SITE}/privacy`,  lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
    { url: `${SITE}/terms`,    lastModified: now, changeFrequency: 'yearly', priority: 0.3 },
  ]

  return [...staticRoutes, ...projectUrls, ...articleUrls, ...areaUrls]
}
