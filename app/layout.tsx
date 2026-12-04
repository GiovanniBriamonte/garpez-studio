import type { CSSProperties } from 'react';
import type { Metadata } from 'next';
import { Analytics } from '@vercel/analytics/next';
import { SpeedInsights } from '@vercel/speed-insights/next';
import localFont from 'next/font/local';
import { GeistMono } from 'geist/font/mono';
import { GeistPixelSquare } from 'geist/font/pixel/square';
import { GeistSans } from 'geist/font/sans';
import geo from '../src/tv-geometry.json';
import { SITE_DESCRIPTION, SITE_NAME, SITE_URL } from '../src/site/seo';
import Shell from './shell';
import '../styles/tokens.css';
import '../styles/components.css';
import '../styles/landing.css';
import '../styles/chat.css';
import '../styles/pages.css';
import '../styles/tv.css';
import '../styles/shell.css';
import '../styles/reveal.css';
import '../styles/load.css';
import 'lenis/dist/lenis.css';
import '../styles/cheats.css';
import '../styles/desktop-type.css';

/* Every font is self-hosted: no request to Google at build or run time. */

/* Archivo Regular: pill, bottoni, navbar, toast (Canoni) */
const archivo = localFont({
  src: '../node_modules/@fontsource/archivo/files/archivo-latin-400-normal.woff2',
  weight: '400',
  style: 'normal',
  variable: '--font-archivo',
  display: 'swap',
});

/* the television (/tv) channels. Not preloaded on every page (lighter first load on phones):
   app/shell.tsx fetches them once the page is idle, and the engine asks for them on /tv */
const fredoka = localFont({
  src: '../node_modules/@fontsource/fredoka/files/fredoka-latin-700-normal.woff2',
  weight: '700',
  variable: '--font-fredoka',
  preload: false,
  display: 'swap',
});
const serif = localFont({
  src: '../node_modules/@fontsource/instrument-serif/files/instrument-serif-latin-400-normal.woff2',
  weight: '400',
  variable: '--font-serif',
  preload: false,
  display: 'swap',
});
const doto = localFont({
  src: '../node_modules/@fontsource/doto/files/doto-latin-900-normal.woff2',
  weight: '900',
  variable: '--font-doto',
  preload: false,
  display: 'swap',
});
/* the menus of the ABOUT channel */
const chakra = localFont({
  src: [
    { path: '../node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-500-normal.woff2', weight: '500', style: 'normal' },
    { path: '../node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-500-italic.woff2', weight: '500', style: 'italic' },
    { path: '../node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-700-normal.woff2', weight: '700', style: 'normal' },
    { path: '../node_modules/@fontsource/chakra-petch/files/chakra-petch-latin-700-italic.woff2', weight: '700', style: 'italic' },
  ],
  variable: '--font-chakra',
  preload: false,
  display: 'swap',
});

/* defaults for every page; each page sets its own with pageMeta() (src/site/seo.ts) */
export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: SITE_NAME,
  description: SITE_DESCRIPTION,
  applicationName: SITE_NAME,
  icons: { icon: '/system/favicon.svg', apple: '/apple-icon.png' },
  openGraph: {
    type: 'website',
    siteName: SITE_NAME,
    locale: 'en',
    title: SITE_NAME,
    description: SITE_DESCRIPTION,
    images: [{ url: '/og/garpez.png', width: 1200, height: 630, alt: 'Garpez: two people making brands, websites and motion.' }],
  },
  twitter: { card: 'summary_large_image' },
  /* the address and numbers on the page are text, not links the phone invents */
  formatDetection: { telephone: false, address: false, email: false },
};

const tvStyle = {
  '--tv-top': geo.top,
  '--tv-bottom': geo.bottom,
  '--tv-column': geo.column,
  '--sx': `${geo.screen.x}%`,
  '--sy': `${geo.screen.y}%`,
  '--sw': `${geo.screen.w}%`,
  '--sh': `${geo.screen.h}%`,
  '--bw': `${geo.button.w}%`,
  '--bh': `${geo.button.h}%`,
  '--shade-w': `${geo.shade.w}%`,
  '--shade-h': `${geo.shade.h}%`,
} as CSSProperties;

const fonts = [
  GeistPixelSquare.variable,
  GeistSans.variable,
  GeistMono.variable,
  archivo.variable,
  fredoka.variable,
  doto.variable,
  chakra.variable,
  serif.variable,
].join(' ');

export default function RootLayout({ children }: LayoutProps<'/'>) {
  return (
    <html lang="en" className={fonts} style={tvStyle} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: "try{var d=document.documentElement,p=location.pathname;if(!matchMedia('(prefers-reduced-motion: reduce)').matches){if(p==='/'){d.classList.add('rv');setTimeout(function(){if(!d.classList.contains('rv-on'))d.classList.remove('rv')},4000)}else if(p!=='/tv'&&p.indexOf('/tv/')!==0&&(JSON.parse(localStorage.getItem('garpez-seen')||'[]')+'').split(',').indexOf(p)<0){d.classList.add('ld');setTimeout(function(){if(!d.classList.contains('ld-on'))d.classList.remove('ld')},2500)}}}catch(e){}" }} />
      </head>
      <body suppressHydrationWarning>
        <script
          dangerouslySetInnerHTML={{
            __html:
              "if(location.pathname==='/tv'||location.pathname==='/tv/')document.body.classList.add('tv-mode');",
          }}
        />
        <Shell>{children}</Shell>
        {/* Vercel Web Analytics (page views) and Speed Insights (loading times): no cookies, described on the privacy page */}
        <Analytics />
        <SpeedInsights />
      </body>
    </html>
  );
}
