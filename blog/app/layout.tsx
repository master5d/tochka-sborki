// SHARED CHROME — mirror of hub/app/layout.tsx. Keep in sync; see docs/superpowers/specs/2026-06-02-blog-split-design.md
import type { Metadata } from 'next'
import localFont from 'next/font/local'
import { LangSuggestBanner } from '../components/lang-suggest-banner'
import { ThemeProvider } from '../components/theme-provider'
import { PAGEREVEAL_SCRIPT } from '../lib/page-motion'
import { SiteHeader } from '../components/site-header'
import { AnalyticsProvider } from '../components/analytics-provider'
import { russianOnly } from '../lib/posts'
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

// Keep the 'theme-pref' key + 'system' default in sync with lib/theme-pref.ts.
// Runs before paint so the resolved theme applies with no flash (FOUC).
const themeScript = `(function(){try{` +
  `var p=localStorage.getItem('theme-pref');` +
  `var sys=matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light';` +
  `document.documentElement.setAttribute('data-theme',(p==='light'||p==='dark')?p:sys);` +
  `}catch(e){document.documentElement.setAttribute('data-theme','dark');}})();`

export const metadata: Metadata = {
  title: 'Alexander Mamaev — Blog',
  description: 'Essays on AI, practice and agent engineering.',
  // у hub иконку подбирает Next по app/icon.svg; в блоге файла нет, а /icon.svg отдаёт hub после merge-blog
  icons: { icon: '/icon.svg' },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html
      lang="en"
      data-theme="dark"
      suppressHydrationWarning
      className={`${medeoSans.variable} ${medeoMono.variable} ${medeoDisplay.variable} ${medeoSerif.variable}`}
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script dangerouslySetInnerHTML={{ __html: PAGEREVEAL_SCRIPT }} />
      </head>
      <body>
        <ThemeProvider>
          <AnalyticsProvider />
          <LangSuggestBanner russianOnly={russianOnly()} />
          <SiteHeader russianOnly={russianOnly()} />
          {children}
        </ThemeProvider>
      </body>
    </html>
  )
}
