import { HomePage } from '../components/home-page'

// The floor: the lab home under the cover (covers.ts). The cover brings its own title.
export const metadata = {
  title: 'mamaev.coach — self-directed neolab',
  description: 'An independent research lab of one person and their agents: projects, field notes, an open school.',
  alternates: { canonical: '/', languages: { en: '/', ru: '/ru/', 'x-default': '/' } },
}

export default function Page() {
  return <HomePage locale="en" />
}
