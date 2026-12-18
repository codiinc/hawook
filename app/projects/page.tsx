import { createClient } from '@/lib/supabase/server'
import ProjectsClient from './ProjectsClient'
import type { Project } from '@/lib/types'

export const metadata = {
  title: 'Projects',
  description: 'Curated off-plan Phuket developments reviewed on price, location, developer, legal structure, and yield. Honest verdicts for foreign buyers.',
  alternates: { canonical: 'https://hawook.com/projects' },
  openGraph: { url: 'https://hawook.com/projects' },
}

export default async function ProjectsPage() {
  const supabase = await createClient()
  const { data: projects } = await supabase
    .from('projects_public')
    .select('id, project_name, slug, area, price_min, price_max, construction_status, cover_image_url, hawook_intro, hawook_badge, status, foreign_quota_available, rental_program_available, unit_types')
    .eq('page_status', 'published')
    .order('created_at', { ascending: false })

  return <ProjectsClient projects={(projects ?? []) as Project[]} />
}
