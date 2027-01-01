import { HomePage } from '../../components/home-page'

export const metadata = {
  title: 'Александр Мамаев',
  description: 'Беспилотные автомобили, коучинг, открытая школа, голос, AI-агенты и полки собранного: всё, чем я занимаюсь, на одной карте.',
  alternates: { canonical: '/ru/', languages: { en: '/', ru: '/ru/', 'x-default': '/' } },
}

export default function Page() {
  return <HomePage locale="ru" />
}
