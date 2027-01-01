import { HomePage } from '../../components/home-page'

export const metadata = {
  title: 'mamaev.coach — self-directed neolab',
  description: 'Независимая исследовательская лаборатория одного человека и его агентов: проекты, полевые заметки, открытая школа.',
  alternates: { canonical: '/ru/', languages: { en: '/', ru: '/ru/', 'x-default': '/' } },
}

export default function Page() {
  return <HomePage locale="ru" />
}
