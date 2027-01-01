import { HomePage } from '../components/home-page'

export const metadata = {
  alternates: { canonical: '/', languages: { en: '/', ru: '/ru/', 'x-default': '/' } },
}

export default function Page() {
  return <HomePage locale="en" />
}
