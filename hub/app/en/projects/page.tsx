import type { Metadata } from 'next'
import { ProjectsIndex } from '@/components/neolab/projects-index'
import { getNeolab } from '@/lib/neolab'

const t = getNeolab('en').projectsPage
export const metadata: Metadata = {
  title: t.title,
  description: t.description,
  alternates: { canonical: '/en/projects/', languages: { ru: '/projects/' } },
}

export default function Page() {
  return <ProjectsIndex locale="en" />
}
