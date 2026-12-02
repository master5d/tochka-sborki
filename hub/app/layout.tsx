import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { LangSuggestBanner } from '../components/lang-suggest-banner'
import { ThemeProvider, MaterialThemeProvider } from '@desops/ui-kit'
import { PAGEREVEAL_SCRIPT } from '../lib/page-motion'
import { SiteHeader } from '../components/site-header'
import './globals.css'

const medeoSans = localFont({
  src: [
    { path: './fonts/MedeoSansVariable.woff2', style: 'normal', weight: '100 900' },
    { path: './fonts/MedeoSansVariable-Italic.woff2', style: 'italic', weight: '100 900' },
  ],
  variable: '--font-medeo-sans',
  display: 'swap',
})

// Heading face: the same Medeo Sans at 900 (optical size auto picks the Display cut).
const medeoDisplay = localFont({
  src: [{ path: './fonts/MedeoSansVariable.woff2', style: 'normal', weight: '100 900' }],
  variable: '--font-display',
  display: 'swap',
})

const medeoSerif = localFont({
  src: [{ path: './fonts/MedeoSerif-Regular.woff2', style: 'normal', weight: '400' }],
  variable: '--font-serif',
  display: 'swap',
})

const medeoMono = localFont({
  src: [{ path: './fonts/MedeoMonoVariable.woff2', style: 'normal', weight: '100 900' }],
  variable: '--font-medeo-mono',
  display: 'swap',
})

export const metadata: Metadata = {
  metadataBase: new URL('https://mamaev.coach'),
  title: 'mamaev.coach — self-directed neolab',
  description: 'Независимая исследовательская лаборатория одного человека и его агентов: проекты, полевые заметки, открытая школа.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="ru"
      suppressHydrationWarning
      className={`${medeoSans.variable} ${medeoMono.variable} ${medeoDisplay.variable} ${medeoSerif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: PAGEREVEAL_SCRIPT }} />
      </head>
      <body className="bg-background text-on-background min-h-screen">
        {/* attribute ОБЯЗАН быть data-theme: токены в themes/model-kit.css живут в
            [data-theme="dark"]/[data-theme="light"]. С attribute="class" провайдер
            ставил class="dark", селекторы не совпадали, переменные не применялись —
            и лендинг рендерился чёрным по чёрному. */}
        <ThemeProvider attribute="data-theme" defaultTheme="system" enableSystem disableTransitionOnChange>
          <MaterialThemeProvider sourceColor="#00D1FF">
            <LangSuggestBanner />
            <SiteHeader />
            {children}
          </MaterialThemeProvider>
        </ThemeProvider>
      </body>
    </html>
  )
}
