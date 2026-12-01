import type { Metadata } from 'next'
import { ProjectsIndex } from '@/components/neolab/projects-index'
import { getNeolab } from '@/lib/neolab'

const t = getNeolab('ru').projectsPage
export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: '/projects/', languages: { en: '/en/projects/' } },
}

export default function Page() {
  return <ProjectsIndex locale="ru" />
}
