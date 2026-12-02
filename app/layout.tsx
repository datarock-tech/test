import type { Metadata, Viewport } from 'next';
import localFont from 'next/font/local';
import './globals.css';
import { IsoDefs } from '@/components/IsoArt';
import { TransitionProvider } from '@/components/transition';
import SmoothScroll from '@/components/SmoothScroll';
import PageMotion from '@/components/PageMotion';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { site } from '@/lib/site';

// Self-hosted, preloaded fonts with size-matched fallbacks (prevents layout shift when they load).
const plex = localFont({
  src: [
    { path: './fonts/ibm-plex-sans-latin-400-normal.woff2', weight: '400', style: 'normal' },
    { path: './fonts/ibm-plex-sans-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/ibm-plex-sans-latin-600-normal.woff2', weight: '600', style: 'normal' }
  ],
  variable: '--font-plex',
  display: 'swap',
  fallback: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif']
});
const schibsted = localFont({
  src: [
    { path: './fonts/schibsted-grotesk-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: './fonts/schibsted-grotesk-latin-600-normal.woff2', weight: '600', style: 'normal' },
    { path: './fonts/schibsted-grotesk-latin-700-normal.woff2', weight: '700', style: 'normal' }
  ],
  variable: '--font-schibsted',
  display: 'swap',
  fallback: ['system-ui', '-apple-system', 'Segoe UI', 'Roboto', 'Arial', 'sans-serif']
});

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: 'DataRock Technologies | Enterprise Software, Web & Mobile Apps in Kochi', template: '%s | DataRock Technologies' },
  description: site.description,
  applicationName: site.name,
  alternates: { canonical: '/' },
  referrer: 'strict-origin-when-cross-origin',
  openGraph: {
    type: 'website',
    siteName: site.name,
    locale: 'en_IN',
    title: 'DataRock Technologies | Software built to run for years',
    description: 'Enterprise software, web and mobile apps, and cloud solutions, designed, built and maintained in Kochi, Kerala.',
    images: [{ url: '/og-image.png', width: 1200, height: 630, alt: 'DataRock: Smart solutions for a digital world' }]
  },
  twitter: { card: 'summary_large_image', site: '@datarock_tech' },
  // Google Search Console ownership (same token as the previous site)
  verification: { google: '3_sH1C4J7hep0OAfX2v0Y2tCOVnhIaMmE3twrOQ5tR4' }
};

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: '#1C1C20'
};

const orgSchema = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  name: site.legalName,
  url: site.url,
  logo: `${site.url}/brand/logo-transparent.png`,
  slogan: site.tagline,
  email: site.email,
  telephone: site.phoneHref.replace('tel:', ''),
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.locality,
    addressRegion: site.address.region,
    postalCode: site.address.postalCode,
    addressCountry: site.address.country
  },
  sameAs: site.social.map(s => s.href)
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IN" data-cx="logo" className={`${plex.variable} ${schibsted.variable}`} suppressHydrationWarning>
      <head>
        {/* Before first paint: skip the loader on return visits; the site manages its own scroll positions */}
        <script dangerouslySetInnerHTML={{ __html: "try{if(sessionStorage.getItem('dr-intro'))document.documentElement.classList.add('seen')}catch(e){}if('scrollRestoration' in history)history.scrollRestoration='manual';" }} />
      </head>
      <body>
        <a className="skip" href="#main">Skip to content</a>
        <IsoDefs />
        <TransitionProvider>
          <SmoothScroll />
          <Header />
          <main id="main">{children}</main>
          <Footer />
          <PageMotion />
        </TransitionProvider>
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgSchema) }} />
      </body>
    </html>
  );
}
