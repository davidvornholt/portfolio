import type { Metadata, Viewport } from 'next';
import { IBM_Plex_Mono, Sofia_Sans } from 'next/font/google';
import './globals.css';
import { themeAnchorColors } from '@portfolio/ui/theme-anchor-colors';
import type { ReactNode } from 'react';
import { siteUrl } from '@/config/site';
import { AnalyticsScript } from '@/shared/analytics/presentation/components/analytics-script';
import { Footer } from '@/shared/page/presentation/components/footer';
import { Header } from '@/shared/page/presentation/components/header';
import { HistoryScroll } from '@/shared/page/presentation/components/history-scroll';
import { JsonLd } from '@/shared/seo/presentation/components/json-ld';
import { siteGraph } from '@/shared/seo/services/structured-data';

// Sofia Sans follows the proportions of DIN 1451, the lettering of German
// standards. It sets everything but code.
const sofiaSans = Sofia_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
});

const ibmPlexMono = IBM_Plex_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
  weight: ['400', '500'],
});

// It starts with the name because Google often shows it under the title in a
// search for the name.
const siteDescription =
  'I’m David Vornholt, co-founder and CTO of ProsaBridge and founder of Atrium. AI writes most of my code, and every change has to pass the same automated checks before it goes live.';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: 'David Vornholt | Co-founder and CTO of ProsaBridge',
    template: '%s | David Vornholt',
  },
  description: siteDescription,
  keywords: [
    'Founder',
    'CTO',
    'Atrium',
    'ProsaBridge',
    'TypeScript',
    'Effect',
    'Next.js',
    'AI engineering',
    'Functional programming',
    'Web development',
  ],
  authors: [{ name: 'David Vornholt', url: siteUrl }],
  creator: 'David Vornholt',
  alternates: {
    canonical: '/',
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      'max-video-preview': -1,
      'max-image-preview': 'large',
      'max-snippet': -1,
    },
  },
  openGraph: {
    type: 'profile',
    firstName: 'David',
    lastName: 'Vornholt',
    username: 'davidvornholt',
    locale: 'en_US',
    url: siteUrl,
    siteName: 'David Vornholt',
    title: 'David Vornholt | Co-founder and CTO of ProsaBridge',
    description: siteDescription,
  },
  twitter: {
    card: 'summary_large_image',
    title: 'David Vornholt | Co-founder and CTO of ProsaBridge',
    description: siteDescription,
    creator: '@davidvornholt',
  },
};

export const viewport: Viewport = {
  themeColor: themeAnchorColors.paper100,
};

const RootLayout = ({
  children,
}: Readonly<{
  children: ReactNode;
}>): ReactNode => (
  // A link to a section of the page scrolls there smoothly. The attribute
  // tells Next.js to switch that off while it opens another page, so a new
  // page starts at its top instead of scrolling there from somewhere else.
  <html
    lang="en"
    className="motion-safe:scroll-smooth"
    data-scroll-behavior="smooth"
  >
    <head>
      <JsonLd data={siteGraph} />
    </head>
    <body
      className={`${sofiaSans.variable} ${ibmPlexMono.variable} antialiased`}
    >
      <Header />
      <main>{children}</main>
      <Footer />
      <HistoryScroll />
      <AnalyticsScript />
    </body>
  </html>
);

export default RootLayout;
